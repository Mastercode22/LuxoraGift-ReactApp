<?php
/**
 * JWT Authentication Middleware
 */

require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../helpers/Response.php';

class AuthMiddleware {
    public static function authenticate(): array {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? null;

        if (!$authHeader || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            Response::error('Authentication required. Missing Bearer Token.', 401);
        }

        $jwt = $matches[1];
        $userData = JWT::decode($jwt);

        if (!$userData) {
            Response::error('Invalid or expired authentication token.', 401);
        }

        return $userData;
    }

    public static function requireAdmin(): array {
        $userData = self::authenticate();
        if (($userData['role'] ?? 'user') !== 'admin') {
            Response::error('Access denied. Administrator privileges required.', 403);
        }
        return $userData;
    }
}
