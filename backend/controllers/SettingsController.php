<?php
/**
 * SettingsController - Navbar, Footer & Global Site CMS Settings
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class SettingsController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function getNavbarSettings(): void {
        $catsStmt = $this->db->query("SELECT name, slug, image FROM categories WHERE status = 'active' ORDER BY display_order ASC");
        $categories = $catsStmt->fetchAll();

        $navStmt = $this->db->query("SELECT title as name, link as path FROM navigation_items WHERE is_active = 1 ORDER BY display_order ASC");
        $navItems = $navStmt->fetchAll();

        Response::success('Navbar settings loaded.', [
            'logoText' => 'LUXORA',
            'menuItems' => $navItems,
            'categories' => $categories
        ]);
    }

    public function getFooterSettings(): void {
        $stmt = $this->db->query("SELECT setting_key, setting_value FROM settings");
        $settings = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

        Response::success('Footer settings loaded.', [
            'brand' => [
                'name' => $settings['site_name'] ?? 'LuxoraGift',
                'about' => $settings['brand_about'] ?? 'Luxora Gift is a luxury retail experience crafting curated gift sets, chronographs, spatial tech, and haute couture fragrances.',
            ],
            'contact' => [
                'email' => $settings['contact_email'] ?? 'concierge@luxoragift.com',
                'phone' => $settings['contact_phone'] ?? '+1 (800) 589-6721',
                'address' => $settings['contact_address'] ?? '740 Park Avenue, New York, NY 10021',
            ],
            'socials' => [
                'instagram' => $settings['social_instagram'] ?? 'https://instagram.com',
                'facebook' => $settings['social_facebook'] ?? 'https://facebook.com',
                'twitter' => $settings['social_twitter'] ?? 'https://twitter.com'
            ]
        ]);
    }
}
