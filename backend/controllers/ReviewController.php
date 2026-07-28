<?php
/**
 * ReviewController - Production-Ready Amazon/Apple Style Rating & Live Review Engine
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class ReviewController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    /**
     * GET /reviews/{productId}
     * Retrieves filtered, sorted, paginated reviews for a product
     */
    public function getProductReviews(string $productId, array $params = []): void {
        $productId = (int)$productId;
        $star = isset($params['star']) ? (int)$params['star'] : null;
        $photosOnly = !empty($params['photos_only']) && $params['photos_only'] !== 'false';
        $verifiedOnly = !empty($params['verified_only']) && $params['verified_only'] !== 'false';
        $recommendedOnly = !empty($params['recommended_only']) && $params['recommended_only'] !== 'false';
        $search = trim($params['search'] ?? '');
        $sort = strtolower($params['sort'] ?? 'newest');
        $userId = $params['current_user_id'] ?? null;

        $where = ["r.product_id = ?", "r.status = 'approved'"];
        $bindings = [$productId];

        if ($star >= 1 && $star <= 5) {
            $where[] = "r.rating = ?";
            $bindings[] = $star;
        }

        if ($verifiedOnly) {
            $where[] = "r.is_verified = 1";
        }

        if ($recommendedOnly) {
            $where[] = "r.recommend = 1";
        }

        if (!empty($search)) {
            $where[] = "(r.title LIKE ? OR r.comment LIKE ? OR r.nickname LIKE ?)";
            $searchTerm = "%{$search}%";
            $bindings[] = $searchTerm;
            $bindings[] = $searchTerm;
            $bindings[] = $searchTerm;
        }

        if ($photosOnly) {
            $where[] = "(r.image_url IS NOT NULL AND r.image_url != '' OR EXISTS (SELECT 1 FROM review_images ri WHERE ri.review_id = r.id))";
        }

        $orderBy = match ($sort) {
            'oldest' => 'r.is_pinned DESC, r.created_at ASC',
            'highest' => 'r.is_pinned DESC, r.rating DESC, r.created_at DESC',
            'lowest' => 'r.is_pinned DESC, r.rating ASC, r.created_at DESC',
            'helpful' => 'r.is_pinned DESC, r.helpful_count DESC, r.created_at DESC',
            default => 'r.is_pinned DESC, r.created_at DESC'
        };

        $whereClause = implode(' AND ', $where);
        $sql = "SELECT r.*, u.name as user_name, u.avatar as user_avatar, u.email as user_email
                FROM reviews r 
                LEFT JOIN users u ON r.user_id = u.id 
                WHERE {$whereClause} 
                ORDER BY {$orderBy}";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($bindings);
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Fetch images & vote statuses for each review
        foreach ($reviews as &$r) {
            $r['id'] = (string)$r['id'];
            $r['product_id'] = (string)$r['product_id'];
            $r['rating'] = (int)$r['rating'];
            $r['recommend'] = (bool)($r['recommend'] ?? 1);
            $r['is_verified'] = (bool)$r['is_verified'];
            $r['is_anonymous'] = (bool)($r['is_anonymous'] ?? 0);
            $r['is_pinned'] = (bool)($r['is_pinned'] ?? 0);
            $r['helpful_count'] = (int)($r['helpful_count'] ?? 0);
            $r['report_count'] = (int)($r['report_count'] ?? 0);

            // Display Name
            if ($r['is_anonymous']) {
                $r['display_name'] = 'Anonymous Customer';
                $r['user_avatar'] = null;
            } else {
                $r['display_name'] = !empty($r['nickname']) ? $r['nickname'] : (!empty($r['user_name']) ? $r['user_name'] : 'Verified Buyer');
            }

            // Fetch attached images from review_images table + legacy image_url
            $imgStmt = $this->db->prepare("SELECT image_url FROM review_images WHERE review_id = ? ORDER BY id ASC");
            $imgStmt->execute([$r['id']]);
            $gallery = $imgStmt->fetchAll(PDO::FETCH_COLUMN) ?: [];
            if (!empty($r['image_url']) && !in_array($r['image_url'], $gallery)) {
                array_unshift($gallery, $r['image_url']);
            }
            $r['images'] = array_values(array_unique($gallery));

            // Check if current user has voted helpful
            $r['has_voted_helpful'] = false;
            if ($userId) {
                $voteCheck = $this->db->prepare("SELECT 1 FROM review_helpful_votes WHERE review_id = ? AND user_id = ?");
                $voteCheck->execute([$r['id'], $userId]);
                $r['has_voted_helpful'] = (bool)$voteCheck->fetchColumn();
            }
        }

        Response::success('Reviews retrieved.', $reviews);
    }

    /**
     * GET /reviews/distribution/{productId}
     * Calculates rating statistics and distribution breakdown
     */
    public function getDistribution(string $productId): void {
        $productId = (int)$productId;

        $stmt = $this->db->prepare("SELECT rating, recommend FROM reviews WHERE product_id = ? AND status = 'approved'");
        $stmt->execute([$productId]);
        $all = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $total = count($all);
        $counts = [5 => 0, 4 => 0, 3 => 0, 2 => 0, 1 => 0];
        $recommendedCount = 0;
        $totalStars = 0;

        foreach ($all as $row) {
            $r = (int)$row['rating'];
            if ($r >= 1 && $r <= 5) {
                $counts[$r]++;
                $totalStars += $r;
            }
            if (!empty($row['recommend'])) {
                $recommendedCount++;
            }
        }

        $avg = $total > 0 ? round($totalStars / $total, 1) : 5.0;
        $recPercent = $total > 0 ? MathRound(($recommendedCount / $total) * 100) : 100;

        $breakdown = [];
        foreach ([5, 4, 3, 2, 1] as $star) {
            $c = $counts[$star];
            $pct = $total > 0 ? MathRound(($c / $total) * 100) : 0;
            $breakdown[$star] = [
                'star' => $star,
                'count' => $c,
                'percentage' => $pct
            ];
        }

        Response::success('Rating distribution loaded.', [
            'product_id' => (string)$productId,
            'average' => $avg,
            'total' => $total,
            'recommended_percentage' => $recPercent,
            'breakdown' => $breakdown
        ]);
    }

    /**
     * POST /reviews
     * Submits a new review with verified buyer check, images, and live rating recalculation
     */
    public function addReview(array $userData, array $input): void {
        $userId = (int)($userData['id'] ?? 0);
        if (!$userId) Response::error('Authentication required to submit review.', 401);

        $productId = (int)($input['product_id'] ?? 0);
        $rating = max(1, min(5, (int)($input['rating'] ?? 5)));
        $title = trim($input['title'] ?? '');
        $comment = trim($input['comment'] ?? $input['text'] ?? '');
        $recommend = isset($input['recommend']) ? ($input['recommend'] ? 1 : 0) : 1;
        $nickname = trim($input['nickname'] ?? '');
        $isAnonymous = !empty($input['is_anonymous']) ? 1 : 0;
        $images = is_array($input['images'] ?? null) ? $input['images'] : [];

        if (!$productId) Response::error('Product ID is required.', 400);
        if (empty($comment)) Response::error('Review text is required.', 400);

        // Check if user is a verified purchaser of this product
        $buyCheck = $this->db->prepare("SELECT oi.id FROM order_items oi JOIN orders o ON oi.order_id = o.id WHERE o.user_id = ? AND oi.product_id = ? AND o.status IN ('delivered', 'shipped', 'processing', 'completed') LIMIT 1");
        $buyCheck->execute([$userId, $productId]);
        $isVerified = $buyCheck->fetch() ? 1 : 0;

        // Auto-approve review
        $firstImage = !empty($images[0]) ? $images[0] : null;
        $stmt = $this->db->prepare("INSERT INTO reviews (product_id, user_id, rating, title, comment, recommend, nickname, is_anonymous, image_url, is_verified, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')");
        $stmt->execute([$productId, $userId, $rating, $title, $comment, $recommend, $nickname, $isAnonymous, $firstImage, $isVerified]);
        $reviewId = (int)$this->db->lastInsertId();

        // Save multiple images to review_images table
        if (!empty($images)) {
            $imgStmt = $this->db->prepare("INSERT INTO review_images (review_id, image_url) VALUES (?, ?)");
            foreach ($images as $imgUrl) {
                if (!empty($imgUrl)) {
                    $imgStmt->execute([$reviewId, trim($imgUrl)]);
                }
            }
        }

        // Recalculate product rating & review count
        $this->recalculateProductRating($productId);

        Response::success('Thank you! Your review has been published.', [
            'id' => (string)$reviewId,
            'product_id' => (string)$productId,
            'is_verified' => (bool)$isVerified
        ], 201);
    }

    /**
     * PUT /reviews/{id}
     * Edits an existing review
     */
    public function updateReview(array $userData, string $id, array $input): void {
        $userId = (int)($userData['id'] ?? 0);
        $reviewId = (int)$id;

        // Check ownership or admin
        $chk = $this->db->prepare("SELECT * FROM reviews WHERE id = ?");
        $chk->execute([$reviewId]);
        $review = $chk->fetch();

        if (!$review) Response::error('Review not found.', 404);
        if ($review['user_id'] != $userId && ($userData['role'] ?? '') !== 'admin') {
            Response::error('You can only edit your own review.', 403);
        }

        $fields = [];
        $params = [];

        if (array_key_exists('rating', $input)) {
            $fields[] = "rating = ?";
            $params[] = max(1, min(5, (int)$input['rating']));
        }
        if (array_key_exists('title', $input)) {
            $fields[] = "title = ?";
            $params[] = trim($input['title']);
        }
        if (array_key_exists('comment', $input)) {
            $fields[] = "comment = ?";
            $params[] = trim($input['comment']);
        }
        if (array_key_exists('recommend', $input)) {
            $fields[] = "recommend = ?";
            $params[] = $input['recommend'] ? 1 : 0;
        }

        if (!empty($fields)) {
            $params[] = $reviewId;
            $sql = "UPDATE reviews SET " . implode(', ', $fields) . " WHERE id = ?";
            $this->db->prepare($sql)->execute($params);
            $this->recalculateProductRating((int)$review['product_id']);
        }

        Response::success('Review updated successfully.');
    }

    /**
     * DELETE /reviews/{id}
     * Deletes a review
     */
    public function deleteReview(array $userData, string $id): void {
        $userId = (int)($userData['id'] ?? 0);
        $reviewId = (int)$id;

        $chk = $this->db->prepare("SELECT * FROM reviews WHERE id = ?");
        $chk->execute([$reviewId]);
        $review = $chk->fetch();

        if (!$review) Response::error('Review not found.', 404);
        if ($review['user_id'] != $userId && ($userData['role'] ?? '') !== 'admin') {
            Response::error('Unauthorized.', 403);
        }

        $this->db->prepare("DELETE FROM reviews WHERE id = ?")->execute([$reviewId]);
        $this->recalculateProductRating((int)$review['product_id']);

        Response::success('Review deleted.');
    }

    /**
     * POST /reviews/helpful
     * Toggles a helpful vote for a review
     */
    public function voteHelpful(?array $userData, array $input): void {
        $reviewId = (int)($input['review_id'] ?? $input['id'] ?? 0);
        if (!$reviewId) Response::error('Review ID is required.', 400);

        $userId = $userData['id'] ?? null;
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

        // Check if already voted
        if ($userId) {
            $check = $this->db->prepare("SELECT id FROM review_helpful_votes WHERE review_id = ? AND user_id = ?");
            $check->execute([$reviewId, $userId]);
        } else {
            $check = $this->db->prepare("SELECT id FROM review_helpful_votes WHERE review_id = ? AND ip_address = ?");
            $check->execute([$reviewId, $ip]);
        }

        if ($check->fetch()) {
            Response::error('You have already voted on this review.', 400);
        }

        $ins = $this->db->prepare("INSERT INTO review_helpful_votes (review_id, user_id, ip_address) VALUES (?, ?, ?)");
        $ins->execute([$reviewId, $userId, $ip]);

        // Increment count
        $upd = $this->db->prepare("UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?");
        $upd->execute([$reviewId]);

        $getNew = $this->db->prepare("SELECT helpful_count FROM reviews WHERE id = ?");
        $getNew->execute([$reviewId]);
        $newCount = (int)$getNew->fetchColumn();

        Response::success('Helpful vote recorded.', ['helpful_count' => $newCount]);
    }

    /**
     * POST /reviews/report
     * Reports a review for admin moderation
     */
    public function reportReview(?array $userData, array $input): void {
        $reviewId = (int)($input['review_id'] ?? $input['id'] ?? 0);
        $reason = trim($input['reason'] ?? 'Inappropriate content');
        if (!$reviewId) Response::error('Review ID is required.', 400);

        $userId = $userData['id'] ?? null;

        $ins = $this->db->prepare("INSERT INTO review_reports (review_id, user_id, reason) VALUES (?, ?, ?)");
        $ins->execute([$reviewId, $userId, $reason]);

        $upd = $this->db->prepare("UPDATE reviews SET report_count = report_count + 1 WHERE id = ?");
        $upd->execute([$reviewId]);

        Response::success('Review reported. Thank you for keeping our community safe.');
    }

    /**
     * Recalculate average rating & review count for a product
     */
    private function recalculateProductRating(int $productId): void {
        $calc = $this->db->prepare("SELECT AVG(rating) as avg_rating, COUNT(id) as total FROM reviews WHERE product_id = ? AND status = 'approved'");
        $calc->execute([$productId]);
        $stats = $calc->fetch();

        $avg = $stats['total'] > 0 ? round((float)$stats['avg_rating'], 2) : 5.00;
        $total = (int)($stats['total'] ?? 0);

        $upd = $this->db->prepare("UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?");
        $upd->execute([$avg, $total, $productId]);
    }
}

function MathRound($val) {
    return (int)round($val);
}
