<?php
/**
 * ReviewController - Product Reviews & Auto Rating Recalculation
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class ReviewController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getProductReviews(string $productId): void {
        $stmt = $this->db->prepare("SELECT r.*, u.name as user_name, u.avatar as user_avatar 
                FROM reviews r 
                JOIN users u ON r.user_id = u.id 
                WHERE r.product_id = ? AND r.status = 'approved' 
                ORDER BY r.created_at DESC");
        $stmt->execute([$productId]);
        $reviews = $stmt->fetchAll();

        foreach ($reviews as &$r) {
            $r['rating'] = (int)$r['rating'];
            $r['user'] = [
                'name' => $r['user_name'],
                'avatar' => $r['user_avatar']
            ];
        }

        Response::success('Reviews retrieved.', $reviews);
    }

    public function addReview(array $userData, array $input): void {
        $userId = $userData['id'];
        $productId = (int)($input['product_id'] ?? 0);
        $rating = max(1, min(5, (int)($input['rating'] ?? 5)));
        $comment = trim($input['comment'] ?? '');

        if (!$productId || !$comment) Response::error('Product ID and comment are required.');

        // Check if user is verified buyer
        $buyCheck = $this->db->prepare("SELECT oi.id FROM order_items oi JOIN orders o ON oi.order_id = o.id WHERE o.user_id = ? AND oi.product_id = ? LIMIT 1");
        $buyCheck->execute([$userId, $productId]);
        $isVerified = $buyCheck->fetch() ? 1 : 0;

        $stmt = $this->db->prepare("INSERT INTO reviews (product_id, user_id, rating, comment, is_verified, status) VALUES (?, ?, ?, ?, ?, 'approved')");
        $stmt->execute([$productId, $userId, $rating, $comment, $isVerified]);

        // Recalculate average rating & review count for product
        $calcStmt = $this->db->prepare("SELECT AVG(rating) as avg_rating, COUNT(id) as total FROM reviews WHERE product_id = ? AND status = 'approved'");
        $calcStmt->execute([$productId]);
        $stats = $calcStmt->fetch();

        $avgRating = round((float)($stats['avg_rating'] ?? 5.0), 2);
        $totalReviews = (int)($stats['total'] ?? 1);

        $updateProduct = $this->db->prepare("UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?");
        $updateProduct->execute([$avgRating, $totalReviews, $productId]);

        $this->getProductReviews((string)$productId);
    }
}
