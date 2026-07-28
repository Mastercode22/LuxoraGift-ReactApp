<?php
/**
 * HomepageController - All home page data from MySQL (zero hardcoded data)
 */

require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/../helpers/Response.php';

class HomepageController {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getInstance();
    }

    public function index(): void {
        // 1. Hero CMS
        $heroStmt = $this->db->query("SELECT * FROM hero_sections WHERE is_active = 1 LIMIT 1");
        $hero = $heroStmt->fetch() ?: null;

        // 2. Featured Products
        $featStmt = $this->db->query("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_featured = 1 AND p.status = 'active' ORDER BY p.id DESC LIMIT 12");
        $featured = $this->formatProducts($featStmt->fetchAll());

        // 3. Best Sellers (Trending Products) - Query from trending_products CMS table
        $bestStmt = $this->db->query("SELECT tp.*, p.brand, p.hover_image, c.name as category_name FROM trending_products tp LEFT JOIN products p ON tp.product_id = p.id LEFT JOIN categories c ON p.category_id = c.id WHERE tp.is_active = 1 ORDER BY tp.display_order ASC, tp.id DESC");
        $bestSellers = $bestStmt->fetchAll();
        foreach ($bestSellers as &$tp) {
            $tp['id'] = (string)$tp['id'];
            $tp['price'] = (float)$tp['price'];
            $tp['oldPrice'] = $tp['old_price'] ? (float)$tp['old_price'] : null;
            $tp['rating'] = (float)$tp['rating'];
            $tp['reviews'] = (int)$tp['reviews_count'];
            $tp['category'] = $tp['category_name'] ?? 'General';
            $tp['hoverImage'] = $tp['hover_image'] ?: $tp['image'];

            // Fetch gallery images
            if ($tp['product_id']) {
                $imgStmt = $this->db->prepare("SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order ASC");
                $imgStmt->execute([$tp['product_id']]);
                $tp['gallery'] = $imgStmt->fetchAll(PDO::FETCH_COLUMN) ?: [];
            } else {
                $tp['gallery'] = [$tp['image']];
            }
        }

        // 4. New Arrivals
        $newStmt = $this->db->query("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_new_arrival = 1 AND p.status = 'active' ORDER BY p.created_at DESC LIMIT 4");
        $newArrivals = $this->formatProducts($newStmt->fetchAll());

        // 5. Promotional Banner (join linked product if set)
        $bannerStmt = $this->db->query("SELECT pb.*, p.id as product_id, p.name as product_name, p.price as product_price, p.old_price as product_old_price, p.description as product_description FROM promotional_banners pb LEFT JOIN products p ON pb.product_id = p.id WHERE pb.is_active = 1 LIMIT 1");
        $bannerRow = $bannerStmt->fetch();
        $banner = null;
        if ($bannerRow) {
            $banner = [
                'id'           => $bannerRow['id'],
                'title'        => $bannerRow['title'],
                'subtitle'     => $bannerRow['subtitle'],
                'discount_tag' => $bannerRow['discount_tag'],
                'image'        => $bannerRow['image'],
                'target_link'  => $bannerRow['target_link'],
                'expires_at'   => $bannerRow['expires_at'],
                'is_active'    => $bannerRow['is_active'],
                'created_at'   => $bannerRow['created_at'],
            ];
            if ($bannerRow['product_id']) {
                // fetch full product with gallery
                $pStmt = $this->db->prepare("SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?");
                $pStmt->execute([$bannerRow['product_id']]);
                $prod = $pStmt->fetch();
                if ($prod) {
                    $banner['linked_product'] = $this->formatProducts([$prod])[0] ?? null;
                }
            }
        }

        // 6. Categories
        $catStmt = $this->db->query("SELECT * FROM categories WHERE status = 'active' ORDER BY display_order ASC");
        $categories = $catStmt->fetchAll();

        // 7. Testimonials from database
        $testStmt = $this->db->query("SELECT * FROM testimonials WHERE is_active = 1 ORDER BY display_order ASC");
        $testimonials = $testStmt->fetchAll();

        // 8. Features from database
        $featuresStmt = $this->db->query("SELECT * FROM features WHERE is_active = 1 ORDER BY display_order ASC");
        $features = $featuresStmt->fetchAll();

        // 9. Spotlight Deals / Flagship Showcase (from spotlight_deals table managed by Admin CMS)
        $dealsStmt = $this->db->query("SELECT * FROM spotlight_deals WHERE is_active = 1 ORDER BY display_order ASC, id DESC");
        $spotlightDeals = $dealsStmt->fetchAll();
        foreach ($spotlightDeals as &$d) {
            $d['id'] = (string)$d['id'];
            $d['price'] = (float)$d['price'];
            $d['oldPrice'] = $d['old_price'] ? (float)$d['old_price'] : null;
            $d['rating'] = (float)$d['rating'];
            $d['reviews'] = (int)$d['reviews_count'];
            $d['specs'] = json_decode($d['specs_json'] ?? '[]', true);
            $d['tag'] = $d['tag'] ?: 'Flagship';
            $d['gradient_class'] = $d['gradient_class'] ?: 'from-[#6C4DFF]/20 via-[#A855F7]/10 to-transparent';
        }

        // 10. Orbit products for Hero animation
        $orbitStmt = $this->db->query("SELECT id, name, slug, price, image, brand FROM products WHERE is_featured = 1 AND status = 'active' ORDER BY id DESC LIMIT 12");
        $orbitProducts = $orbitStmt->fetchAll();
        foreach ($orbitProducts as &$op) {
            $op['price'] = (float)$op['price'];
        }

        Response::success('Homepage data loaded.', [
            'hero' => $hero,
            'featured' => $featured,
            'bestSellers' => $bestSellers,
            'newArrivals' => $newArrivals,
            'banner' => $banner,
            'categories' => $categories,
            'testimonials' => $testimonials,
            'features' => $features,
            'spotlightDeals' => $spotlightDeals,
            'orbitProducts' => $orbitProducts
        ]);
    }

    private function formatProducts(array $products): array {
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
        return $products;
    }
}
