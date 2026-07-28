<?php
/**
 * CategoryController - Dynamic Category Showcase & Counts
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class CategoryController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function index(): void {
        $sql = "SELECT c.*, COUNT(p.id) as real_product_count 
                FROM categories c 
                LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active' 
                WHERE c.status = 'active' 
                GROUP BY c.id 
                ORDER BY c.display_order ASC, c.name ASC";
        $stmt = $this->db->query($sql);
        $categories = $stmt->fetchAll();

        foreach ($categories as &$cat) {
            $cat['id'] = (string)$cat['id'];
            $count = max((int)$cat['product_count'], (int)$cat['real_product_count']);
            $cat['count'] = "{$count} Products";
            $cat['productCount'] = $count;
        }

        Response::success('Categories retrieved successfully.', $categories);
    }
}
