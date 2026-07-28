<?php
/**
 * WishlistController - Persistent User Wishlist Database Sync & Toggle
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class WishlistController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getWishlist(array $userData): void {
        $userId = $userData['id'];

        $sql = "SELECT p.*, c.name as category_name 
                FROM wishlist w 
                JOIN products p ON w.product_id = p.id 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE w.user_id = ? AND p.status = 'active' 
                ORDER BY w.created_at DESC";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId]);
        $items = $stmt->fetchAll();

        foreach ($items as &$item) {
            $item['id'] = (string)$item['id'];
            $item['price'] = (float)$item['price'];
            $item['oldPrice'] = $item['old_price'] ? (float)$item['old_price'] : null;
            $item['rating'] = (float)$item['rating'];
            $item['reviews'] = (int)$item['reviews_count'];
            $item['category'] = $item['category_name'] ?? 'General';
            $item['hoverImage'] = $item['hover_image'] ?: $item['image'];
        }

        Response::success('Wishlist items fetched.', $items);
    }

    public function toggleItem(array $userData, array $input): void {
        $userId = $userData['id'];
        $productId = (int)($input['product_id'] ?? $input['id'] ?? 0);

        if (!$productId) Response::error('Invalid product ID.');

        $check = $this->db->prepare("SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?");
        $check->execute([$userId, $productId]);
        $existing = $check->fetch();

        if ($existing) {
            $del = $this->db->prepare("DELETE FROM wishlist WHERE id = ?");
            $del->execute([$existing['id']]);
            $action = 'removed';
        } else {
            $ins = $this->db->prepare("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)");
            $ins->execute([$userId, $productId]);
            $action = 'added';
        }

        $this->getWishlist($userData);
    }
}
