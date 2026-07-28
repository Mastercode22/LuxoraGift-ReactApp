<?php
require_once __DIR__ . '/controllers/AdminController.php';

try {
    $admin = new AdminController();
    $admin->saveProduct([
        'name' => 'Luxora Limited Edition Sapphire Chronograph',
        'brand' => 'Luxora Special',
        'price' => 1250,
        'old_price' => 1500,
        'stock' => 10,
        'category_id' => 1,
        'description' => 'Limited edition sapphire chronograph handcrafted in Geneva.'
    ]);
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
