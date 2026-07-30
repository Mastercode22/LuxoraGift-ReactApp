<?php
/**
 * LuxoraGift SQLite Database Connection Singleton
 */

class Database {
    private static ?PDO $instance = null;

    private function __construct() {}

    public static function getInstance(): PDO {
        if (self::$instance === null) {
            try {
                // Store database file in a writable directory
                $dbPath = __DIR__ . '/../database/app.sqlite';
                $dbDir  = dirname($dbPath);

                if (!file_exists($dbDir)) {
                    mkdir($dbDir, 0777, true);
                }

                // Connect to SQLite
                self::$instance = new PDO("sqlite:" . $dbPath);
                self::$instance->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                self::$instance->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

                self::autoSeedIfEmpty(self::$instance);
            } catch (PDOException $e) {
                http_response_code(500);
                echo json_encode([
                    'success' => false,
                    'message' => 'Database connection failed: ' . $e->getMessage()
                ]);
                exit;
            }
        }
        return self::$instance;
    }

    private static function autoSeedIfEmpty(PDO $pdo): void {
        try {
            // Check if products table exists
            $checkTable = $pdo->query("SELECT name FROM sqlite_master WHERE type='table' AND name='products'")->fetch();
            
            if (!$checkTable) {
                $schemaFile = __DIR__ . '/../database/schema.sql';
                if (file_exists($schemaFile)) {
                    $sql = file_get_contents($schemaFile);
                    $pdo->exec($sql);
                }
            }

            // Seed products if empty
            $count = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
            if ($count === 0) {
                $seedFile = __DIR__ . '/../database/seed.sql';
                if (file_exists($seedFile)) {
                    $sql = file_get_contents($seedFile);
                    $pdo->exec($sql);
                }
            }
        } catch (Exception $e) {
            // Silently handle seed errors
        }
    }
}