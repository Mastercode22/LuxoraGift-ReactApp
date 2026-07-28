<?php
/**
 * AuthController - User Authentication & Profile Management
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/JWT.php';

class AuthController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function register(array $input): void {
        $name = trim($input['name'] ?? '');
        $email = strtolower(trim($input['email'] ?? ''));
        $password = $input['password'] ?? '';

        if (!$name || !$email || !$password) {
            Response::error('Name, email, and password are required.');
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Invalid email address format.');
        }

        if (strlen($password) < 6) {
            Response::error('Password must be at least 6 characters long.');
        }

        // Check duplicate email
        $stmt = $this->db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            Response::error('An account with this email already exists.');
        }

        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $this->db->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')");
        $stmt->execute([$name, $email, $passwordHash]);
        $userId = $this->db->lastInsertId();

        $token = JWT::encode([
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => 'user'
        ]);

        Response::success('User registered successfully.', [
            'token' => $token,
            'user'  => [
                'id' => $userId,
                'name' => $name,
                'email' => $email,
                'role' => 'user'
            ]
        ], 201);
    }

    public function login(array $input): void {
        $email = strtolower(trim($input['email'] ?? ''));
        $password = $input['password'] ?? '';

        if (!$email || !$password) {
            Response::error('Email and password are required.');
        }

        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = ? AND status = 'active'");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            Response::error('Invalid email or password credentials.', 401);
        }

        $token = JWT::encode([
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role']
        ]);

        Response::success('Login successful.', [
            'token' => $token,
            'user'  => [
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'phone' => $user['phone'],
                'avatar' => $user['avatar'],
                'role' => $user['role']
            ]
        ]);
    }

    public function me(array $userData): void {
        $stmt = $this->db->prepare("SELECT id, name, email, phone, avatar, role, created_at FROM users WHERE id = ?");
        $stmt->execute([$userData['id']]);
        $user = $stmt->fetch();

        if (!$user) {
            Response::error('User profile not found.', 404);
        }

        Response::success('User profile retrieved successfully.', $user);
    }

    public function updateProfile(array $userData, array $input): void {
        $name = trim($input['name'] ?? '');
        $phone = trim($input['phone'] ?? '');

        if (!$name) {
            Response::error('Name cannot be empty.');
        }

        $stmt = $this->db->prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?");
        $stmt->execute([$name, $phone, $userData['id']]);

        Response::success('Profile updated successfully.', [
            'name' => $name,
            'phone' => $phone
        ]);
    }
}
