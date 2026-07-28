<?php
/**
 * CMSController - Handles fetching individual CMS entities (testimonials, features, spotlight deals)
 * for the frontend when not fetched in bulk via the homepage.
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class CMSController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function testimonials(): void {
        $stmt = $this->db->query("SELECT * FROM testimonials WHERE is_active = 1 ORDER BY display_order ASC");
        Response::success('Testimonials loaded.', $stmt->fetchAll());
    }

    public function features(): void {
        $stmt = $this->db->query("SELECT * FROM features WHERE is_active = 1 ORDER BY display_order ASC");
        Response::success('Features loaded.', $stmt->fetchAll());
    }

    public function spotlightDeals(): void {
        $stmt = $this->db->query("SELECT * FROM spotlight_deals WHERE is_active = 1 ORDER BY display_order ASC");
        $deals = $stmt->fetchAll();
        foreach ($deals as &$d) {
            $d['specs'] = json_decode($d['specs_json'] ?? '[]', true);
            $d['price'] = (float)$d['price'];
            $d['oldPrice'] = $d['old_price'] ? (float)$d['old_price'] : null;
            $d['rating'] = (float)$d['rating'];
            $d['reviews'] = (int)$d['reviews_count'];
        }
        Response::success('Spotlight deals loaded.', $deals);
    }

    public function trendingProducts(): void {
        $stmt = $this->db->query("SELECT * FROM trending_products WHERE is_active = 1 ORDER BY display_order ASC, id DESC");
        $items = $stmt->fetchAll();
        foreach ($items as &$tp) {
            $tp['price'] = (float)$tp['price'];
            $tp['oldPrice'] = $tp['old_price'] ? (float)$tp['old_price'] : null;
            $tp['rating'] = (float)$tp['rating'];
            $tp['reviews'] = (int)$tp['reviews_count'];
        }
        Response::success('Trending products loaded.', $items);
    }
}
