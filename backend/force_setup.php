<?php
require_once __DIR__ . '/config/Database.php';

$pdo = Database::getInstance();
$pdo->exec('SET FOREIGN_KEY_CHECKS = 0;');

// Read schema.sql and extract table names
$schema = file_get_contents(__DIR__ . '/database/schema.sql');
preg_match_all('/CREATE TABLE IF NOT EXISTS `([^`]+)`/', $schema, $matches);

if (!empty($matches[1])) {
    foreach ($matches[1] as $table) {
        $pdo->exec("DROP TABLE IF EXISTS `$table`");
        echo "Dropped $table\n";
    }
}

$pdo->exec('SET FOREIGN_KEY_CHECKS = 1;');

// Let Database::getInstance() trigger auto-seeding
echo "Tables dropped. Accessing API to trigger auto-seed...\n";
file_get_contents('http://localhost:8000/index.php?route=categories');
echo "Done.\n";
