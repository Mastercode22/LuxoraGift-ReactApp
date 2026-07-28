<?php
require 'backend/config/Database.php';
$db = Database::getInstance();

try {
    // 1. Create trending_products table
    $db->exec("CREATE TABLE IF NOT EXISTS `trending_products` (
      `id` INT AUTO_INCREMENT PRIMARY KEY,
      `product_id` INT NULL,
      `name` VARCHAR(255) NOT NULL,
      `tag` VARCHAR(100) NULL,
      `price` DECIMAL(10,2) NOT NULL,
      `old_price` DECIMAL(10,2) NULL,
      `rating` DECIMAL(3,2) DEFAULT 5.00,
      `reviews_count` INT DEFAULT 0,
      `image` VARCHAR(255) NOT NULL,
      `is_active` TINYINT(1) DEFAULT 1,
      `display_order` INT DEFAULT 0,
      FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    echo "Table trending_products created successfully.\n";

    // 2. Check if table is empty
    $count = $db->query("SELECT COUNT(*) FROM trending_products")->fetchColumn();
    if ($count == 0) {
        // 3. Select existing best sellers from products table
        $stmt = $db->query("SELECT id, name, brand, price, old_price, rating, reviews_count, image, badge FROM products WHERE is_best_seller = 1 AND status = 'active'");
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $insert = $db->prepare("INSERT INTO trending_products (product_id, name, tag, price, old_price, rating, reviews_count, image, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)");
        $order = 0;
        foreach ($products as $p) {
            $tag = $p['badge'] ?: $p['brand'];
            $insert->execute([
                $p['id'],
                $p['name'],
                $tag,
                $p['price'],
                $p['old_price'],
                $p['rating'],
                $p['reviews_count'],
                $p['image'],
                $order++
            ]);
            echo "Seeded product: " . $p['name'] . "\n";
        }
    } else {
        echo "Table trending_products already has records. Skipped seeding.\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
