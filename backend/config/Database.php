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
        // Reads from Render environment variables first; falls back to default hosting details
        $this->host = getenv('DB_HOST') ?: $_ENV['DB_HOST'] ?? 'sql311.infinityfree.com';
        $this->db   = getenv('DB_NAME') ?: $_ENV['DB_NAME'] ?? 'if0_42537846_luxora';
        $this->user = getenv('DB_USER') ?: $_ENV['DB_USER'] ?? 'if0_42537846';
        $this->pass = getenv('DB_PASS') ?: $_ENV['DB_PASS'] ?? '';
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
                // Try creating database if not exists (for local or permission-enabled servers)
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