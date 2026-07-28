<?php
/**
 * CartController - Database Cart Sync & Guest Cart Merging
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class CartController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    private function getOrCreateCartId(?array $userData, ?string $sessionId): int {
        $userId = $userData['id'] ?? null;

        if ($userId) {
            $stmt = $this->db->prepare("SELECT id FROM carts WHERE user_id = ?");
            $stmt->execute([$userId]);
            $cart = $stmt->fetch();
            if ($cart) return (int)$cart['id'];

            $insert = $this->db->prepare("INSERT INTO carts (user_id) VALUES (?)");
            $insert->execute([$userId]);
            return (int)$this->db->lastInsertId();
        } else {
            $sessionId = $sessionId ?: 'guest_' . md5(session_id() . microtime());
            $stmt = $this->db->prepare("SELECT id FROM carts WHERE session_id = ?");
            $stmt->execute([$sessionId]);
            $cart = $stmt->fetch();
            if ($cart) return (int)$cart['id'];

            $insert = $this->db->prepare("INSERT INTO carts (session_id) VALUES (?)");
            $insert->execute([$sessionId]);
            return (int)$this->db->lastInsertId();
        }
    }

    public function getCart(?array $userData, ?string $sessionId): void {
        $cartId = $this->getOrCreateCartId($userData, $sessionId);

        $sql = "SELECT ci.id as item_id, ci.quantity, p.*, c.name as category_name 
                FROM cart_items ci 
                JOIN products p ON ci.product_id = p.id 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE ci.cart_id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$cartId]);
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

        Response::success('Cart items retrieved.', $items);
    }

    public function addItem(?array $userData, array $input): void {
        $productId = (int)($input['product_id'] ?? $input['id'] ?? 0);
        $quantity = max(1, (int)($input['quantity'] ?? 1));
        $sessionId = $input['session_id'] ?? null;

        if (!$productId) Response::error('Invalid product ID.');

        $cartId = $this->getOrCreateCartId($userData, $sessionId);

        // Check if item already exists in cart
        $stmt = $this->db->prepare("SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?");
        $stmt->execute([$cartId, $productId]);
        $existing = $stmt->fetch();

        if ($existing) {
            $newQty = $existing['quantity'] + $quantity;
            $update = $this->db->prepare("UPDATE cart_items SET quantity = ? WHERE id = ?");
            $update->execute([$newQty, $existing['id']]);
        } else {
            $insert = $this->db->prepare("INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)");
            $insert->execute([$cartId, $productId, $quantity]);
        }

        $this->getCart($userData, $sessionId);
    }

    public function updateQuantity(?array $userData, array $input): void {
        $productId = (int)($input['product_id'] ?? $input['id'] ?? 0);
        $quantity = (int)($input['quantity'] ?? 1);
        $sessionId = $input['session_id'] ?? null;

        $cartId = $this->getOrCreateCartId($userData, $sessionId);

        if ($quantity <= 0) {
            $stmt = $this->db->prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?");
            $stmt->execute([$cartId, $productId]);
        } else {
            $stmt = $this->db->prepare("UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?");
            $stmt->execute([$quantity, $cartId, $productId]);
        }

        $this->getCart($userData, $sessionId);
    }

    public function removeItem(?array $userData, array $input): void {
        $productId = (int)($input['product_id'] ?? $input['id'] ?? 0);
        $sessionId = $input['session_id'] ?? null;

        $cartId = $this->getOrCreateCartId($userData, $sessionId);

        $stmt = $this->db->prepare("DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?");
        $stmt->execute([$cartId, $productId]);

        $this->getCart($userData, $sessionId);
    }

    public function clearCart(?array $userData, ?string $sessionId): void {
        $cartId = $this->getOrCreateCartId($userData, $sessionId);
        $stmt = $this->db->prepare("DELETE FROM cart_items WHERE cart_id = ?");
        $stmt->execute([$cartId]);

        Response::success('Cart cleared.', []);
    }
}
