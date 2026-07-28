<?php
require 'backend/config/Database.php';
$db = Database::getInstance();

echo "--- RUNNING REVIEW SYSTEM DATABASE MIGRATION ---\n";

// 1. Alter reviews table to add missing columns
$columnsToAdd = [
    "ALTER TABLE reviews ADD COLUMN title VARCHAR(255) NULL AFTER rating",
    "ALTER TABLE reviews ADD COLUMN recommend TINYINT(1) DEFAULT 1 AFTER comment",
    "ALTER TABLE reviews ADD COLUMN nickname VARCHAR(100) NULL AFTER user_id",
    "ALTER TABLE reviews ADD COLUMN is_anonymous TINYINT(1) DEFAULT 0 AFTER nickname",
    "ALTER TABLE reviews ADD COLUMN is_pinned TINYINT(1) DEFAULT 0 AFTER status",
    "ALTER TABLE reviews ADD COLUMN admin_reply TEXT NULL AFTER is_pinned",
    "ALTER TABLE reviews ADD COLUMN admin_reply_at TIMESTAMP NULL AFTER admin_reply",
    "ALTER TABLE reviews ADD COLUMN helpful_count INT DEFAULT 0 AFTER admin_reply_at",
    "ALTER TABLE reviews ADD COLUMN report_count INT DEFAULT 0 AFTER helpful_count"
];

foreach ($columnsToAdd as $sql) {
    try {
        $db->exec($sql);
        echo "Executed: $sql\n";
    } catch (Exception $e) {
        echo "Note: " . $e->getMessage() . "\n";
    }
}

// 2. Create review_images table
try {
    $db->exec("CREATE TABLE IF NOT EXISTS review_images (
        id INT AUTO_INCREMENT PRIMARY KEY,
        review_id INT NOT NULL,
        image_url VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX (review_id),
        FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    echo "Created table review_images\n";
} catch (Exception $e) {
    echo "Error creating review_images: " . $e->getMessage() . "\n";
}

// 3. Create review_helpful_votes table
try {
    $db->exec("CREATE TABLE IF NOT EXISTS review_helpful_votes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        review_id INT NOT NULL,
        user_id INT NULL,
        ip_address VARCHAR(45) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY review_user_unique (review_id, user_id),
        INDEX (review_id),
        FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    echo "Created table review_helpful_votes\n";
} catch (Exception $e) {
    echo "Error creating review_helpful_votes: " . $e->getMessage() . "\n";
}

// 4. Create review_reports table
try {
    $db->exec("CREATE TABLE IF NOT EXISTS review_reports (
        id INT AUTO_INCREMENT PRIMARY KEY,
        review_id INT NOT NULL,
        user_id INT NULL,
        reason TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX (review_id),
        FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    echo "Created table review_reports\n";
} catch (Exception $e) {
    echo "Error creating review_reports: " . $e->getMessage() . "\n";
}

echo "--- MIGRATION COMPLETE ---\n";
