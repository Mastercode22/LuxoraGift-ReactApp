<?php
require_once __DIR__ . '/config/Database.php';

try {
    $db = Database::getInstance();
    $count = (int)$db->query("SELECT COUNT(*) FROM products")->fetchColumn();
    echo "Current products in MySQL DB: " . $count . "\n";
    if ($count === 0) {
        $seedSql = file_get_contents(__DIR__ . '/database/seed.sql');
        $db->exec($seedSql);
        $countAfter = (int)$db->query("SELECT COUNT(*) FROM products")->fetchColumn();
        echo "SUCCESS: Seeded " . $countAfter . " products into MySQL database!\n";
    } else {
        echo "Database already contains " . $count . " products.\n";
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
