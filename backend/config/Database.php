<?php
/**
 * LuxoraGift PDO Database Connection Singleton with Automatic Schema & Seed
 */

class Database {
    private static ?PDO $instance = null;

    private string $host;
    private string $db;
    private string $user;
    private string $pass;
    private string $charset = 'utf8mb4';

    private function __construct() {
        // Robust environment variable resolution for Docker/Apache on Render
        $this->host = $_ENV['DB_HOST'] ?? $_SERVER['DB_HOST'] ?? getenv('DB_HOST') ?: 'bfspwnncixonbbjvacsk-mysql.services.clever-cloud.com';
        $this->db   = $_ENV['DB_NAME'] ?? $_SERVER['DB_NAME'] ?? getenv('DB_NAME') ?: 'bfspwnncixonbbjvacsk';
        $this->user = $_ENV['DB_USER'] ?? $_SERVER['DB_USER'] ?? getenv('DB_USER') ?: 'ujfldlejlpjzouho';
        $this->pass = $_ENV['DB_PASS'] ?? $_SERVER['DB_PASS'] ?? getenv('DB_PASS') ?: 'PfYft6HQOPTBfuv4WyES';
    }

    public static function getInstance(): PDO {
        if (self::$instance === null) {
            $config = new self();
            $dsn = "mysql:host={$config->host};dbname={$config->db};charset={$config->charset}";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            try {
                self::$instance = new PDO($dsn, $config->user, $config->pass, $options);
                self::autoSeedIfEmpty(self::$instance);
            } catch (PDOException $e) {
                // Try creating database if non-existent (for local development or elevated DB users)
                try {
                    $rootDsn = "mysql:host={$config->host};charset={$config->charset}";
                    $rootPdo = new PDO($rootDsn, $config->user, $config->pass, $options);
                    $rootPdo->exec("CREATE DATABASE IF NOT EXISTS `{$config->db}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                    self::$instance = new PDO($dsn, $config->user, $config->pass, $options);
                    self::autoSeedIfEmpty(self::$instance);
                } catch (PDOException $e2) {
                    http_response_code(500);
                    echo json_encode([
                        'success' => false,
                        'message' => 'Database connection failed: ' . $e2->getMessage()
                    ]);
                    exit;
                }
            }
        }
        return self::$instance;
    }

    private static function autoSeedIfEmpty(PDO $pdo): void {
        try {
            // Check if products table exists
            $checkTable = $pdo->query("SHOW TABLES LIKE 'products'")->fetch();
            if (!$checkTable) {
                // Execute schema.sql
                $schemaFile = __DIR__ . '/../database/schema.sql';
                if (file_exists($schemaFile)) {
                    $sql = file_get_contents($schemaFile);
                    $pdo->exec($sql);
                }
            }

            // Check if products count is 0 — seed if empty
            $count = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
            if ($count === 0) {
                $seedFile = __DIR__ . '/../database/seed.sql';
                if (file_exists($seedFile)) {
                    $sql = file_get_contents($seedFile);
                    $pdo->exec($sql);
                }
            }
        } catch (Exception $e) {
            // Ignore auto-seed errors silently
        }
    }
}