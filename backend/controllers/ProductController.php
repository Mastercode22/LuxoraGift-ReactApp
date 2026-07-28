<?php
/**
 * ProductController - Server-Driven Product Search, Filter, Sort, Pagination & Details
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class ProductController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function index(array $queryParams): void {
        $category = $queryParams['category'] ?? null;
        $brand = $queryParams['brand'] ?? null;
        $search = trim($queryParams['search'] ?? $queryParams['q'] ?? '');
        $minPrice = isset($queryParams['minPrice']) ? (float)$queryParams['minPrice'] : null;
        $maxPrice = isset($queryParams['maxPrice']) ? (float)$queryParams['maxPrice'] : null;
        $minRating = isset($queryParams['minRating']) ? (float)$queryParams['minRating'] : null;
        $inStock = isset($queryParams['inStock']) && $queryParams['inStock'] === 'true';
        $sort = $queryParams['sort'] ?? 'newest';
        $page = isset($queryParams['page']) ? max(1, (int)$queryParams['page']) : 1;
        $limit = isset($queryParams['limit']) ? max(1, min(1000, (int)$queryParams['limit'])) : 100;
        $offset = ($page - 1) * $limit;

        $where = ["p.status = 'active'"];
        $params = [];

        if ($category && strtolower($category) !== 'all') {
            $where[] = "(c.slug = ? OR c.name = ?)";
            $params[] = $category;
            $params[] = $category;
        }

        if ($brand) {
            $where[] = "p.brand = ?";
            $params[] = $brand;
        }

        if ($search !== '') {
            $where[] = "(p.name LIKE ? OR p.brand LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)";
            $searchTerm = "%{$search}%";
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        if ($minPrice !== null) {
            $where[] = "p.price >= ?";
            $params[] = $minPrice;
        }

        if ($maxPrice !== null) {
            $where[] = "p.price <= ?";
            $params[] = $maxPrice;
        }

        if ($minRating !== null) {
            $where[] = "p.rating >= ?";
            $params[] = $minRating;
        }

        if ($inStock) {
            $where[] = "p.stock > 0";
        }

        $whereClause = implode(" AND ", $where);

        // Sorting
        $orderBy = match ($sort) {
            'price_low'  => 'p.price ASC',
            'price_high' => 'p.price DESC',
            'rating'     => 'p.rating DESC',
            'popular'    => 'p.reviews_count DESC',
            default      => 'p.created_at DESC',
        };

        // Total count for pagination metadata
        $countSql = "SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE {$whereClause}";
        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);
        $totalProducts = (int)$countStmt->fetch()['total'];

        // Main Query
        $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE {$whereClause} 
                ORDER BY {$orderBy} 
                LIMIT {$limit} OFFSET {$offset}";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $products = $stmt->fetchAll();

        // Format numeric values
        foreach ($products as &$p) {
            $p['id'] = (string)$p['id'];
            $p['price'] = (float)$p['price'];
            $p['oldPrice'] = $p['old_price'] ? (float)$p['old_price'] : null;
            $p['rating'] = (float)$p['rating'];
            $p['reviews'] = (int)$p['reviews_count'];
            $p['stock'] = (int)$p['stock'] > 0 ? "{$p['stock']} In Stock" : "Out of Stock";
            $p['stockCount'] = (int)$p['stock'];
            $p['category'] = $p['category_name'] ?? 'General';
            $p['hoverImage'] = $p['hover_image'] ?: $p['image'];

            // Fetch gallery images from product_images table
            $imgStmt = $this->db->prepare("SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order ASC");
            $imgStmt->execute([$p['id']]);
            $p['gallery'] = $imgStmt->fetchAll(PDO::FETCH_COLUMN) ?: [];
        }

        Response::success('Products fetched successfully.', [
            'products' => $products,
            'pagination' => [
                'total' => $totalProducts,
                'page' => $page,
                'limit' => $limit,
                'totalPages' => ceil($totalProducts / $limit)
            ]
        ]);
    }

    public function show(string $slugOrId): void {
        $sql = "SELECT p.*, c.name as category_name, c.slug as category_slug 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE (p.slug = ? OR p.id = ?) AND p.status = 'active'";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$slugOrId, $slugOrId]);
        $product = $stmt->fetch();

        if (!$product) {
            Response::error('Product not found.', 404);
        }

        // Fetch gallery images
        $imgStmt = $this->db->prepare("SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order ASC");
        $imgStmt->execute([$product['id']]);
        $gallery = $imgStmt->fetchAll(PDO::FETCH_COLUMN);

        $product['id'] = (string)$product['id'];
        $product['price'] = (float)$product['price'];
        $product['oldPrice'] = $product['old_price'] ? (float)$product['old_price'] : null;
        $product['rating'] = (float)$product['rating'];
        $product['reviews'] = (int)$product['reviews_count'];
        $product['stock'] = (int)$product['stock'] > 0 ? "{$product['stock']} In Stock" : "Out of Stock";
        $product['category'] = $product['category_name'] ?? 'General';
        $product['hoverImage'] = $product['hover_image'] ?: $product['image'];
        $product['gallery'] = count($gallery) > 0 ? $gallery : [$product['image'], $product['hoverImage']];

        Response::success('Product details retrieved.', $product);
    }
}
