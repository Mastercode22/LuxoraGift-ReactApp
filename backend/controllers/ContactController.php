<?php
/**
 * ContactController - Messages & Newsletter Subscriptions
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class ContactController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function sendMessage(array $input): void {
        $name = trim($input['name'] ?? '');
        $email = strtolower(trim($input['email'] ?? ''));
        $subject = trim($input['subject'] ?? 'Website Inquiry');
        $message = trim($input['message'] ?? '');

        if (!$name || !$email || !$message) {
            Response::error('Name, email, and message are required.');
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Invalid email address.');
        }

        $stmt = $this->db->prepare("INSERT INTO messages (name, email, subject, message) VALUES (?, ?, ?, ?)");
        $stmt->execute([$name, $email, $subject, $message]);

        Response::success('Thank you! Your message has been received.');
    }

    public function subscribeNewsletter(array $input): void {
        $email = strtolower(trim($input['email'] ?? ''));

        if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Valid email address is required.');
        }

        $stmt = $this->db->prepare("SELECT id FROM newsletter_subscribers WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            Response::success('You are already subscribed to our VIP newsletter.');
            return;
        }

        $ins = $this->db->prepare("INSERT INTO newsletter_subscribers (email) VALUES (?)");
        $ins->execute([$email]);

        Response::success('Welcome to the Luxora VIP Club! 10% discount code sent to your inbox.');
    }
}
