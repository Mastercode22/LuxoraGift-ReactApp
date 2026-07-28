<?php
/**
 * OrderController - Checkout, Order Placement, Automatic Inventory Reduction & Invoicing
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class OrderController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function placeOrder(?array $userData, array $input): void {
        $items = $input['items'] ?? [];
        $shipping = $input['shipping'] ?? [];
        $payment = $input['payment'] ?? [];

        if (empty($items)) Response::error('Cart is empty.');

        $userId = $userData['id'] ?? null;
        $orderNumber = 'LUX-' . strtoupper(substr(uniqid(), -6));
        $totalAmount = 0;

        foreach ($items as $item) {
            $totalAmount += (float)$item['price'] * (int)$item['quantity'];
        }

        $discountAmount = (float)($input['discount'] ?? 0);
        $shippingFee = (float)($input['shipping_fee'] ?? 0);
        $taxAmount = (float)($input['tax'] ?? 0);
        $finalTotal = max(0, $totalAmount - $discountAmount + $shippingFee + $taxAmount);

        $this->db->beginTransaction();
        try {
            // Insert Order Header
            $stmt = $this->db->prepare("INSERT INTO orders 
                (order_number, user_id, total_amount, discount_amount, shipping_fee, tax_amount, status, payment_method, payment_status, shipping_address_json) 
                VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, 'paid', ?)");

            $paymentMethodCode = $payment['method'] ?? 'credit_card';
            $shippingJson = json_encode($shipping);

            $stmt->execute([
                $orderNumber,
                $userId,
                $finalTotal,
                $discountAmount,
                $shippingFee,
                $taxAmount,
                $paymentMethodCode,
                $shippingJson
            ]);

            $orderId = (int)$this->db->lastInsertId();

            // Insert Order Items & Reduce Stock
            $itemStmt = $this->db->prepare("INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)");
            $stockStmt = $this->db->prepare("UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?");

            foreach ($items as $item) {
                $pid = (int)($item['id'] ?? $item['product_id']);
                $qty = (int)$item['quantity'];
                $price = (float)$item['price'];

                $itemStmt->execute([$orderId, $pid, $qty, $price]);
                $stockStmt->execute([$qty, $pid]);
            }

            // Clear DB Cart for logged in user
            if ($userId) {
                $cartStmt = $this->db->prepare("SELECT id FROM carts WHERE user_id = ?");
                $cartStmt->execute([$userId]);
                $cart = $cartStmt->fetch();
                if ($cart) {
                    $delStmt = $this->db->prepare("DELETE FROM cart_items WHERE cart_id = ?");
                    $delStmt->execute([$cart['id']]);
                }
            }

            $this->db->commit();

            Response::success('Order placed successfully.', [
                'id' => $orderId,
                'orderNumber' => $orderNumber,
                'total' => $finalTotal,
                'status' => 'pending',
                'createdAt' => date('Y-m-d H:i:s')
            ], 201);

        } catch (Exception $e) {
            $this->db->rollBack();
            Response::error('Failed to process order: ' . $e->getMessage(), 500);
        }
    }

    public function getUserOrders(array $userData): void {
        $userId = $userData['id'];

        $stmt = $this->db->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        $orders = $stmt->fetchAll();

        foreach ($orders as &$order) {
            $order['totalAmount'] = (float)$order['total_amount'];
            $order['orderNumber'] = $order['order_number'];
            $order['createdAt'] = $order['created_at'];

            // Fetch order items
            $itemStmt = $this->db->prepare("SELECT oi.*, p.name, p.image FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?");
            $itemStmt->execute([$order['id']]);
            $order['items'] = $itemStmt->fetchAll();
        }

        Response::success('User orders retrieved.', $orders);
    }
}
