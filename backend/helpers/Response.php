<?php
/**
 * Standardized REST API JSON Response Helper
 */

class Response {
    public static function json(bool $success, string $message, mixed $data = null, int $statusCode = 200): void {
        // Construct current dynamic uploads path
        $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
        $domain = $_SERVER['HTTP_HOST'] ?? 'localhost';
        
        $scriptPath = dirname($_SERVER['SCRIPT_NAME'] ?? '');
        $scriptPath = rtrim(str_replace('\\', '/', $scriptPath), '/');
        $newBase = "{$protocol}://{$domain}{$scriptPath}/uploads";

        // Clean up any old localhost:8000 or other mismatched base URLs recursively
        if ($data !== null) {
            $data = self::cleanUrls($data, $newBase);
        }

        http_response_code($statusCode);
        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data'    => $data
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }

    private static function cleanUrls(mixed $data, string $newBase): mixed {
        if (is_array($data)) {
            foreach ($data as $key => $val) {
                $data[$key] = self::cleanUrls($val, $newBase);
            }
        } elseif (is_object($data)) {
            foreach ($data as $key => $val) {
                $data->$key = self::cleanUrls($val, $newBase);
            }
        } elseif (is_string($data)) {
            // Rewrite local upload urls matching common pattern variations to the active server's path
            $patterns = [
                '#https?://localhost:8000/uploads/#i',
                '#https?://localhost/luxoraGift/backend/uploads/#i',
                '#https?://localhost/luxoragift/backend/uploads/#i',
                '#https?://127.0.0.1/luxoraGift/backend/uploads/#i',
                '#https?://127.0.0.1/luxoragift/backend/uploads/#i',
            ];
            $data = preg_replace($patterns, $newBase . '/', $data);
        }
        return $data;
    }

    public static function error(string $message, int $statusCode = 400, mixed $data = null): void {
        self::json(false, $message, $data, $statusCode);
    }

    public static function success(string $message, mixed $data = null, int $statusCode = 200): void {
        self::json(true, $message, $data, $statusCode);
    }
}

