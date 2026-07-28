<?php
/**
 * AdminController - Full CRUD for all admin entities
 * All methods require admin role authentication at the router level
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class AdminController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    // ═══════════════════════════════════════════════════════════════
    // Analytics & Dashboard
    // ═══════════════════════════════════════════════════════════════

    public function getAnalytics(): void {
        $revenue = (float)($this->db->query("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid'")->fetchColumn());
        $todayRevenue = (float)($this->db->query("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid' AND DATE(created_at) = CURDATE()")->fetchColumn());
        $ordersCount = (int)($this->db->query("SELECT COUNT(id) FROM orders")->fetchColumn());
        $productsCount = (int)($this->db->query("SELECT COUNT(id) FROM products WHERE status = 'active'")->fetchColumn());
        $customersCount = (int)($this->db->query("SELECT COUNT(id) FROM users WHERE role = 'user'")->fetchColumn());
        $lowStockCount = (int)($this->db->query("SELECT COUNT(id) FROM products WHERE stock < 5 AND status = 'active'")->fetchColumn());

        Response::success('Analytics loaded.', [
            'revenue' => $revenue,
            'todayRevenue' => $todayRevenue,
            'ordersCount' => $ordersCount,
            'productsCount' => $productsCount,
            'customersCount' => $customersCount,
            'lowStockCount' => $lowStockCount
        ]);
    }

    public function getRecentOrders(): void {
        $stmt = $this->db->query("SELECT o.*, u.name as customer_name, u.email as customer_email,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) as items_count
            FROM orders o LEFT JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC LIMIT 10");
        $orders = $stmt->fetchAll();

        foreach ($orders as &$o) {
            $o['total_amount'] = (float)$o['total_amount'];
        }

        Response::success('Recent orders loaded.', $orders);
    }

    // ═══════════════════════════════════════════════════════════════
    // Products CRUD
    // ═══════════════════════════════════════════════════════════════

    public function getAllProducts(): void {
        $stmt = $this->db->query("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC");
        $products = $stmt->fetchAll();

        foreach ($products as &$p) {
            $p['id'] = (string)$p['id'];
            $p['price'] = (float)$p['price'];
            $p['oldPrice'] = $p['old_price'] ? (float)$p['old_price'] : null;
            $p['rating'] = (float)$p['rating'];
            $p['reviews'] = (int)$p['reviews_count'];
            $p['stockCount'] = (int)$p['stock'];
            $p['category'] = $p['category_name'] ?? 'General';
            $p['hoverImage'] = $p['hover_image'] ?: $p['image'];

            // Fetch gallery images from product_images table
            $imgStmt = $this->db->prepare("SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order ASC");
            $imgStmt->execute([$p['id']]);
            $p['gallery'] = $imgStmt->fetchAll(PDO::FETCH_COLUMN) ?: [];
        }

        Response::success('All products loaded.', $products);
    }

    public function saveProduct(array $input): void {
        $name = trim($input['name'] ?? '');
        if (empty($name)) {
            Response::error('Product name is required.', 400);
        }

        $slug = trim($input['slug'] ?? strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)));
        $brand = trim($input['brand'] ?? 'Luxora');
        $price = (float)($input['price'] ?? 0);
        $oldPrice = !empty($input['old_price']) || !empty($input['oldPrice']) ? (float)($input['old_price'] ?? $input['oldPrice']) : null;
        $stock = (int)($input['stock'] ?? 10);
        $sku = trim($input['sku'] ?? 'SKU-' . strtoupper(substr(uniqid(), -6)));
        $categoryId = !empty($input['category_id']) ? (int)$input['category_id'] : 1;
        $badge = trim($input['badge'] ?? '') ?: null;
        $image = trim($input['image'] ?? 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600');
        $hoverImage = trim($input['hover_image'] ?? $input['hoverImage'] ?? $image);
        $description = trim($input['description'] ?? '');
        $specifications = trim($input['specifications'] ?? '');
        $isFeatured = (int)($input['is_featured'] ?? 0);
        $isBestSeller = (int)($input['is_best_seller'] ?? 0);
        $isNewArrival = (int)($input['is_new_arrival'] ?? 0);
        $status = $input['status'] ?? 'active';

        $stmt = $this->db->prepare("INSERT INTO products (name, slug, brand, price, old_price, stock, sku, category_id, badge, image, hover_image, description, specifications, is_featured, is_best_seller, is_new_arrival, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
        $stmt->execute([$name, $slug, $brand, $price, $oldPrice, $stock, $sku, $categoryId, $badge, $image, $hoverImage, $description, $specifications, $isFeatured, $isBestSeller, $isNewArrival, $status]);
        $newId = $this->db->lastInsertId();

        // Insert gallery images if present
        $gallery = $input['gallery'] ?? [];
        if (is_array($gallery) && !empty($gallery)) {
            $imgStmt = $this->db->prepare("INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, ?)");
            $order = 0;
            foreach ($gallery as $imgUrl) {
                if (!empty($imgUrl)) {
                    $imgStmt->execute([$newId, trim($imgUrl), $order++]);
                }
            }
        }

        Response::success('Product created successfully.', [
            'id' => (string)$newId, 'name' => $name, 'slug' => $slug,
            'price' => $price, 'brand' => $brand, 'image' => $image
        ], 201);
    }

    public function updateProduct(string $id, array $input): void {
        $fields = [];
        $params = [];
        $map = [
            'name' => 'name', 'slug' => 'slug', 'brand' => 'brand',
            'price' => 'price', 'old_price' => 'old_price', 'oldPrice' => 'old_price',
            'stock' => 'stock', 'sku' => 'sku', 'category_id' => 'category_id',
            'badge' => 'badge', 'image' => 'image', 'hover_image' => 'hover_image',
            'hoverImage' => 'hover_image', 'description' => 'description',
            'specifications' => 'specifications', 'is_featured' => 'is_featured',
            'is_best_seller' => 'is_best_seller', 'is_new_arrival' => 'is_new_arrival',
            'status' => 'status'
        ];

        foreach ($map as $inputKey => $dbCol) {
            if (array_key_exists($inputKey, $input)) {
                $val = $input[$inputKey];
                if (is_bool($val)) {
                    $val = $val ? 1 : 0;
                }
                $fields[] = "`{$dbCol}` = ?";
                $params[] = $val;
            }
        }

        if (empty($fields) && !array_key_exists('gallery', $input)) {
            Response::error('No fields to update.', 400);
        }

        if (!empty($fields)) {
            $params[] = $id;
            $sql = "UPDATE products SET " . implode(', ', $fields) . " WHERE id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute($params);
        }

        // Handle gallery updates if specified
        if (array_key_exists('gallery', $input)) {
            $gallery = $input['gallery'];
            if (is_array($gallery)) {
                // Delete existing product images
                $delStmt = $this->db->prepare("DELETE FROM product_images WHERE product_id = ?");
                $delStmt->execute([$id]);

                // Insert new ones
                $imgStmt = $this->db->prepare("INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, ?)");
                $order = 0;
                foreach ($gallery as $imgUrl) {
                    if (!empty($imgUrl)) {
                        $imgStmt->execute([$id, trim($imgUrl), $order++]);
                    }
                }
            }
        }

        Response::success('Product updated successfully.');
    }

    public function deleteProduct(string $id): void {
        $stmt = $this->db->prepare("UPDATE products SET status = 'inactive' WHERE id = ?");
        $stmt->execute([$id]);
        Response::success('Product deleted successfully.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Orders Management
    // ═══════════════════════════════════════════════════════════════

    public function getOrders(): void {
        $stmt = $this->db->query("SELECT o.*, u.name as customer_name, u.email as customer_email,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) as items_count
            FROM orders o LEFT JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC");
        $orders = $stmt->fetchAll();

        foreach ($orders as &$o) {
            $o['total_amount'] = (float)$o['total_amount'];
            $o['discount_amount'] = (float)$o['discount_amount'];
            $o['shipping_fee'] = (float)$o['shipping_fee'];
            $o['tax_amount'] = (float)$o['tax_amount'];
        }

        Response::success('All orders loaded.', $orders);
    }

    public function updateOrderStatus(string $id, array $input): void {
        $fields = [];
        $params = [];

        if (isset($input['status'])) {
            $fields[] = "status = ?";
            $params[] = $input['status'];
        }
        if (isset($input['payment_status'])) {
            $fields[] = "payment_status = ?";
            $params[] = $input['payment_status'];
        }

        if (empty($fields)) {
            Response::error('No status fields to update.', 400);
        }

        $params[] = $id;
        $stmt = $this->db->prepare("UPDATE orders SET " . implode(', ', $fields) . " WHERE id = ?");
        $stmt->execute($params);
        Response::success('Order status updated successfully.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Customers
    // ═══════════════════════════════════════════════════════════════

    public function getCustomers(): void {
        $stmt = $this->db->query("SELECT u.id, u.name, u.email, u.phone, u.avatar, u.status, u.created_at,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) as orders_count,
            (SELECT COALESCE(SUM(o2.total_amount), 0) FROM orders o2 WHERE o2.user_id = u.id AND o2.payment_status = 'paid') as total_spent
            FROM users u WHERE u.role = 'user' ORDER BY u.created_at DESC");
        $customers = $stmt->fetchAll();

        foreach ($customers as &$c) {
            $c['total_spent'] = (float)$c['total_spent'];
        }

        Response::success('Customers loaded.', $customers);
    }

    // ═══════════════════════════════════════════════════════════════
    // Reviews
    // ═══════════════════════════════════════════════════════════════

    public function getReviews(): void {
        $stmt = $this->db->query("SELECT r.*, p.name as product_name, p.image as product_image, u.name as user_name, u.email as user_email
            FROM reviews r
            LEFT JOIN products p ON r.product_id = p.id
            LEFT JOIN users u ON r.user_id = u.id
            ORDER BY r.is_pinned DESC, r.created_at DESC");
        $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($reviews as &$r) {
            $r['id'] = (string)$r['id'];
            $r['product_id'] = (string)$r['product_id'];
            $r['rating'] = (int)$r['rating'];
            $r['is_verified'] = (bool)$r['is_verified'];
            $r['is_pinned'] = (bool)($r['is_pinned'] ?? 0);
            $r['helpful_count'] = (int)($r['helpful_count'] ?? 0);
            $r['report_count'] = (int)($r['report_count'] ?? 0);
        }
        Response::success('Reviews loaded.', $reviews);
    }

    public function updateReviewStatus(string $id, array $input): void {
        $fields = [];
        $params = [];

        if (array_key_exists('status', $input)) {
            if (in_array($input['status'], ['approved', 'pending', 'rejected'])) {
                $fields[] = "status = ?";
                $params[] = $input['status'];
            }
        }

        if (array_key_exists('is_pinned', $input)) {
            $fields[] = "is_pinned = ?";
            $params[] = $input['is_pinned'] ? 1 : 0;
        }

        if (array_key_exists('admin_reply', $input)) {
            $fields[] = "admin_reply = ?";
            $params[] = trim($input['admin_reply']);
            $fields[] = "admin_reply_at = NOW()";
        }

        if (empty($fields)) {
            Response::error('No valid fields to update.', 400);
        }

        $params[] = (int)$id;
        $sql = "UPDATE reviews SET " . implode(', ', $fields) . " WHERE id = ?";
        $this->db->prepare($sql)->execute($params);

        // Recalculate product rating
        $chk = $this->db->prepare("SELECT product_id FROM reviews WHERE id = ?");
        $chk->execute([(int)$id]);
        $prodId = $chk->fetchColumn();
        if ($prodId) {
            $calc = $this->db->prepare("SELECT AVG(rating) as avg_rating, COUNT(id) as total FROM reviews WHERE product_id = ? AND status = 'approved'");
            $calc->execute([$prodId]);
            $stats = $calc->fetch();
            $avg = $stats['total'] > 0 ? round((float)$stats['avg_rating'], 2) : 5.00;
            $total = (int)($stats['total'] ?? 0);
            $this->db->prepare("UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?")->execute([$avg, $total, $prodId]);
        }

        Response::success('Review updated successfully.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Coupons
    // ═══════════════════════════════════════════════════════════════

    public function getCoupons(): void {
        $stmt = $this->db->query("SELECT c.*,
            (SELECT COUNT(*) FROM coupon_usage cu WHERE cu.coupon_id = c.id) as usage_count
            FROM coupons c ORDER BY c.id DESC");
        Response::success('Coupons loaded.', $stmt->fetchAll());
    }

    public function saveCoupon(array $input): void {
        $code = strtoupper(trim($input['code'] ?? ''));
        if (empty($code)) Response::error('Coupon code is required.', 400);

        $stmt = $this->db->prepare("INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, expires_at, status) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $code,
            $input['discount_type'] ?? 'percentage',
            (float)($input['discount_value'] ?? 0),
            (float)($input['min_order_amount'] ?? 0),
            $input['expires_at'] ?? null,
            $input['status'] ?? 'active'
        ]);
        Response::success('Coupon created successfully.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function deleteCoupon(string $id): void {
        $stmt = $this->db->prepare("DELETE FROM coupons WHERE id = ?");
        $stmt->execute([$id]);
        Response::success('Coupon deleted successfully.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Inventory
    // ═══════════════════════════════════════════════════════════════

    public function getInventory(): void {
        $stmt = $this->db->query("SELECT p.id, p.name, p.sku, p.stock, p.price, p.image, p.status, c.name as category_name
            FROM products p LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.status != 'inactive'
            ORDER BY p.stock ASC");
        $products = $stmt->fetchAll();

        foreach ($products as &$p) {
            $p['price'] = (float)$p['price'];
            $p['stock'] = (int)$p['stock'];
        }

        Response::success('Inventory loaded.', $products);
    }

    public function updateStock(string $id, array $input): void {
        $stock = (int)($input['stock'] ?? 0);
        $stmt = $this->db->prepare("UPDATE products SET stock = ? WHERE id = ?");
        $stmt->execute([$stock, $id]);
        Response::success('Stock updated successfully.');
    }

    // ═══════════════════════════════════════════════════════════════
    // CMS Management
    // ═══════════════════════════════════════════════════════════════

    public function getCMSData(): void {
        $heroSlides = $this->db->query("SELECT * FROM hero_sections ORDER BY id")->fetchAll();
        $banners = $this->db->query("SELECT * FROM promotional_banners ORDER BY id")->fetchAll();
        $testimonials = $this->db->query("SELECT * FROM testimonials ORDER BY display_order ASC")->fetchAll();
        $features = $this->db->query("SELECT * FROM features ORDER BY display_order ASC")->fetchAll();
        $spotlightDeals = $this->db->query("SELECT * FROM spotlight_deals ORDER BY display_order ASC")->fetchAll();
        $trendingProducts = $this->db->query("SELECT * FROM trending_products ORDER BY display_order ASC")->fetchAll();

        foreach ($spotlightDeals as &$d) {
            $d['specs'] = json_decode($d['specs_json'] ?? '[]', true);
            $d['price'] = (float)$d['price'];
            $d['oldPrice'] = $d['old_price'] ? (float)$d['old_price'] : null;
        }

        foreach ($trendingProducts as &$tp) {
            $tp['price'] = (float)$tp['price'];
            $tp['oldPrice'] = $tp['old_price'] ? (float)$tp['old_price'] : null;
            $tp['rating'] = (float)$tp['rating'];
            $tp['reviews'] = (int)$tp['reviews_count'];
        }

        Response::success('CMS data loaded.', [
            'heroSlides' => $heroSlides,
            'banners' => $banners,
            'testimonials' => $testimonials,
            'features' => $features,
            'spotlightDeals' => $spotlightDeals,
            'trendingProducts' => $trendingProducts
        ]);
    }

    public function updateHeroSlide(string $id, array $input): void {
        $fields = [];
        $params = [];
        foreach (['heading', 'highlight_text', 'subtitle', 'cta_text', 'cta_link', 'bg_image', 'is_active'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE hero_sections SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Hero slide updated successfully.');
    }

    public function updateBanner(string $id, array $input): void {
        $fields = [];
        $params = [];
        foreach (['title', 'subtitle', 'discount_tag', 'image', 'target_link', 'expires_at', 'is_active', 'product_id'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE promotional_banners SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Banner updated successfully.');
    }

    public function saveTestimonial(array $input): void {
        $name = trim($input['name'] ?? '');
        if (empty($name)) Response::error('Name is required.', 400);
        $stmt = $this->db->prepare("INSERT INTO testimonials (name, role, comment, rating, avatar, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $input['role'] ?? '', $input['comment'] ?? '', (int)($input['rating'] ?? 5), $input['avatar'] ?? null, 1, (int)($input['display_order'] ?? 0)]);
        Response::success('Testimonial created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function updateTestimonial(string $id, array $input): void {
        $fields = [];
        $params = [];
        foreach (['name', 'role', 'comment', 'rating', 'avatar', 'is_active', 'display_order'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE testimonials SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Testimonial updated.');
    }

    public function deleteTestimonial(string $id): void {
        $this->db->prepare("DELETE FROM testimonials WHERE id = ?")->execute([$id]);
        Response::success('Testimonial deleted.');
    }

    public function updateFeature(string $id, array $input): void {
        $fields = [];
        $params = [];
        foreach (['icon_name', 'title', 'description', 'stat_label', 'display_order', 'is_active'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE features SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Feature updated.');
    }

    public function saveFeature(array $input): void {
        $icon = trim($input['icon_name'] ?? 'FiStar');
        $title = trim($input['title'] ?? '');
        $stmt = $this->db->prepare("INSERT INTO features (icon_name, title, description, stat_label, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$icon, $title, $input['description'] ?? '', $input['stat_label'] ?? '', (int)($input['display_order'] ?? 0), 1]);
        Response::success('Feature created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function deleteFeature(string $id): void {
        $this->db->prepare("DELETE FROM features WHERE id = ?")->execute([$id]);
        Response::success('Feature deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Banner Additions
    // ═══════════════════════════════════════════════════════════════
    public function saveBanner(array $input): void {
        $title = trim($input['title'] ?? '');
        $stmt = $this->db->prepare("INSERT INTO promotional_banners (product_id, title, subtitle, discount_tag, image, target_link, expires_at, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$input['product_id'] ?? null, $title, $input['subtitle'] ?? '', $input['discount_tag'] ?? '', $input['image'] ?? '', $input['target_link'] ?? '', $input['expires_at'] ?? null, 1]);
        Response::success('Banner created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function deleteBanner(string $id): void {
        $this->db->prepare("DELETE FROM promotional_banners WHERE id = ?")->execute([$id]);
        Response::success('Banner deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Spotlight Deals
    // ═══════════════════════════════════════════════════════════════
    public function saveSpotlightDeal(array $input): void {
        $name = trim($input['name'] ?? '');
        $stmt = $this->db->prepare("INSERT INTO spotlight_deals (product_id, name, tag, price, old_price, rating, reviews_count, specs_json, image, gradient_class, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            !empty($input['product_id']) ? $input['product_id'] : null,
            $name, $input['tag'] ?? '', (float)($input['price'] ?? 0), (float)($input['old_price'] ?? 0),
            (float)($input['rating'] ?? 5.0), (int)($input['reviews_count'] ?? 0),
            json_encode($input['specs'] ?? []), $input['image'] ?? '', $input['gradient_class'] ?? '', 1, (int)($input['display_order'] ?? 0)
        ]);
        Response::success('Spotlight Deal created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function updateSpotlightDeal(string $id, array $input): void {
        $fields = []; $params = [];
        $map = ['product_id', 'name', 'tag', 'price', 'old_price', 'rating', 'reviews_count', 'image', 'gradient_class', 'is_active', 'display_order'];
        foreach ($map as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (isset($input['specs'])) { $fields[] = "`specs_json` = ?"; $params[] = json_encode($input['specs']); }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE spotlight_deals SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Spotlight Deal updated.');
    }

    public function deleteSpotlightDeal(string $id): void {
        $this->db->prepare("DELETE FROM spotlight_deals WHERE id = ?")->execute([$id]);
        Response::success('Spotlight Deal deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Trending Products
    // ═══════════════════════════════════════════════════════════════
    public function saveTrendingProduct(array $input): void {
        $name = trim($input['name'] ?? '');
        $stmt = $this->db->prepare("INSERT INTO trending_products (product_id, name, tag, price, old_price, rating, reviews_count, image, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            !empty($input['product_id']) ? $input['product_id'] : null,
            $name, $input['tag'] ?? '', (float)($input['price'] ?? 0), 
            !empty($input['old_price']) ? (float)$input['old_price'] : null,
            (float)($input['rating'] ?? 5.0), (int)($input['reviews_count'] ?? 0),
            $input['image'] ?? '', 1, (int)($input['display_order'] ?? 0)
        ]);
        Response::success('Trending Product created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function updateTrendingProduct(string $id, array $input): void {
        $fields = []; $params = [];
        $map = ['product_id', 'name', 'tag', 'price', 'old_price', 'rating', 'reviews_count', 'image', 'is_active', 'display_order'];
        foreach ($map as $col) {
            if (array_key_exists($col, $input)) { 
                $val = $input[$col];
                if ($col === 'old_price' && empty($val)) $val = null;
                $fields[] = "`{$col}` = ?"; 
                $params[] = $val; 
            }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE trending_products SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Trending Product updated.');
    }

    public function deleteTrendingProduct(string $id): void {
        $this->db->prepare("DELETE FROM trending_products WHERE id = ?")->execute([$id]);
        Response::success('Trending Product deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Footer & Navigation
    // ═══════════════════════════════════════════════════════════════
    public function updateFooterSettings(string $key, array $input): void {
        $json = json_encode($input['content'] ?? []);
        $stmt = $this->db->prepare("INSERT INTO footer_settings (section_key, content_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_json = ?");
        $stmt->execute([$key, $json, $json]);
        Response::success('Footer settings updated.');
    }

    public function saveNavigation(array $input): void {
        $title = trim($input['title'] ?? '');
        $stmt = $this->db->prepare("INSERT INTO navigation_items (title, link, parent_id, display_order, is_active) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$title, $input['link'] ?? '', !empty($input['parent_id']) ? $input['parent_id'] : null, (int)($input['display_order'] ?? 0), 1]);
        Response::success('Navigation created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function updateNavigation(string $id, array $input): void {
        $fields = []; $params = [];
        foreach (['title', 'link', 'parent_id', 'display_order', 'is_active'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE navigation_items SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Navigation updated.');
    }

    public function deleteNavigation(string $id): void {
        $this->db->prepare("DELETE FROM navigation_items WHERE id = ?")->execute([$id]);
        Response::success('Navigation deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Categories CRUD
    // ═══════════════════════════════════════════════════════════════
    public function saveCategory(array $input): void {
        $name = trim($input['name'] ?? '');
        $slug = trim($input['slug'] ?? strtolower(preg_replace('/[^a-z0-9]+/i', '-', $name)));
        $stmt = $this->db->prepare("INSERT INTO categories (name, slug, description, image, parent_id, status, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $slug, $input['description'] ?? '', $input['image'] ?? '', !empty($input['parent_id']) ? $input['parent_id'] : null, $input['status'] ?? 'active', (int)($input['display_order'] ?? 0)]);
        Response::success('Category created.', ['id' => $this->db->lastInsertId()], 201);
    }

    public function updateCategory(string $id, array $input): void {
        $fields = []; $params = [];
        foreach (['name', 'slug', 'description', 'image', 'parent_id', 'status', 'display_order'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE categories SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Category updated.');
    }

    public function deleteCategory(string $id): void {
        // Soft delete or just update status if we don't want to break products
        $this->db->prepare("UPDATE categories SET status = 'inactive' WHERE id = ?")->execute([$id]);
        Response::success('Category deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Delete Review
    // ═══════════════════════════════════════════════════════════════
    public function deleteReview(string $id): void {
        $this->db->prepare("DELETE FROM reviews WHERE id = ?")->execute([$id]);
        Response::success('Review deleted.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Update Coupon
    // ═══════════════════════════════════════════════════════════════
    public function updateCoupon(string $id, array $input): void {
        $fields = []; $params = [];
        foreach (['code', 'discount_type', 'discount_value', 'min_order_amount', 'expires_at', 'status', 'usage_limit'] as $col) {
            if (array_key_exists($col, $input)) { $fields[] = "`{$col}` = ?"; $params[] = $input[$col]; }
        }
        if (empty($fields)) Response::error('No fields to update.', 400);
        $params[] = $id;
        $this->db->prepare("UPDATE coupons SET " . implode(', ', $fields) . " WHERE id = ?")->execute($params);
        Response::success('Coupon updated.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Update Customer Status (ban/unban)
    // ═══════════════════════════════════════════════════════════════
    public function updateCustomerStatus(string $id, array $input): void {
        $status = $input['status'] ?? 'active';
        if (!in_array($status, ['active', 'banned'])) Response::error('Invalid status.', 400);
        $this->db->prepare("UPDATE users SET status = ? WHERE id = ? AND role = 'user'")->execute([$status, $id]);
        Response::success('Customer status updated.');
    }

    // ═══════════════════════════════════════════════════════════════
    // Site Settings
    // ═══════════════════════════════════════════════════════════════
    public function getSettings(): void {
        // Ensure table exists
        $this->db->exec("CREATE TABLE IF NOT EXISTS site_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            setting_key VARCHAR(100) UNIQUE NOT NULL,
            setting_value TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");

        // Seed defaults if empty
        $count = (int)$this->db->query("SELECT COUNT(*) FROM site_settings")->fetchColumn();
        if ($count === 0) {
            $defaults = [
                ['site_name', 'LuxoraGift'],
                ['contact_email', 'concierge@luxoragift.com'],
                ['contact_phone', '+1 (800) 589-6721'],
                ['free_shipping_threshold', '500'],
                ['currency', 'USD'],
                ['timezone', 'UTC'],
                ['store_address', ''],
                ['social_instagram', ''],
                ['social_twitter', ''],
                ['social_facebook', ''],
                ['maintenance_mode', '0'],
            ];
            $stmt = $this->db->prepare("INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)");
            foreach ($defaults as $d) $stmt->execute($d);
        }

        $rows = $this->db->query("SELECT setting_key, setting_value FROM site_settings")->fetchAll();
        $settings = [];
        foreach ($rows as $r) $settings[$r['setting_key']] = $r['setting_value'];
        Response::success('Settings loaded.', $settings);
    }

    public function saveSettings(array $input): void {
        // Ensure table exists
        $this->db->exec("CREATE TABLE IF NOT EXISTS site_settings (
            id INT AUTO_INCREMENT PRIMARY KEY,
            setting_key VARCHAR(100) UNIQUE NOT NULL,
            setting_value TEXT,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )");

        $allowed = ['site_name','contact_email','contact_phone','free_shipping_threshold','currency','timezone','store_address','social_instagram','social_twitter','social_facebook','maintenance_mode'];
        $stmt = $this->db->prepare("INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?");
        foreach ($allowed as $key) {
            if (array_key_exists($key, $input)) {
                $stmt->execute([$key, $input[$key], $input[$key]]);
            }
        }
        Response::success('Settings saved.');
    }
}

