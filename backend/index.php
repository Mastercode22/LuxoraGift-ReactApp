<?php
/**
 * LuxoraGift REST API Front Controller & Router
 */

require_once __DIR__ . '/config/Cors.php';
require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/helpers/JWT.php';

// Serve static files when using PHP built-in server
if (php_sapi_name() === 'cli-server') {
    // Try to find the file based on the document root
    $urlPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if ($urlPath !== '/' && $urlPath !== '/index.php') {
        $path = realpath($_SERVER['DOCUMENT_ROOT'] . $urlPath);
        if ($path && is_file($path)) {
            return false;
        }
    }
}

handleCors();

$method = $_SERVER['REQUEST_METHOD'];

// Parse JSON Body
$inputJson = file_get_contents('php://input');
$body = json_decode($inputJson, true) ?? $_POST;

// Extract raw path from query params
$rawPath = $_GET['route'] ?? $_GET['endpoint'] ?? '';
$rawPath = trim($rawPath, '/');

$parts = explode('/', $rawPath);
$resource = strtolower($parts[0] ?? '');
$action = strtolower($parts[1] ?? '');
$subAction = strtolower($parts[2] ?? '');
$idParam = strtolower($parts[3] ?? '');

// Handle ID from query param if passed that way
if (isset($_GET['id'])) {
    $idParam = $_GET['id'];
}

// Support patterns like products/1 or admin/products/1
if (empty($idParam) && is_numeric($subAction)) {
    $idParam = $subAction;
    $subAction = '';
} else if (empty($idParam) && empty($subAction) && is_numeric($action)) {
    $idParam = $action;
    $action = '';
}

// Auth check helper
function getAuthenticatedUser(): ?array {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? null;
    if (!$authHeader && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
    }
    if (!$authHeader && function_exists('getallheaders')) {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? null;
    }
    
    if ($authHeader && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        return JWT::decode($matches[1]);
    }
    return null;
}

$userData = getAuthenticatedUser();

try {
    switch ($resource) {
        // ── Health Check (no DB needed) ─────────────────────────────────────
        case 'health':
            echo json_encode(['success' => true, 'message' => 'LuxoraGift API is online']);
            exit;

        // ── Auth Endpoints ──────────────────────────────────────────
        case 'auth':
            require_once __DIR__ . '/controllers/AuthController.php';
            $auth = new AuthController();
            if ($action === 'register' && $method === 'POST') $auth->register($body);
            else if ($action === 'login' && $method === 'POST') $auth->login($body);
            else if ($action === 'me' && $method === 'GET') {
                if (!$userData) Response::error('Unauthorized', 401);
                $auth->me($userData);
            }
            else if ($action === 'profile' && ($method === 'PUT' || $method === 'POST')) {
                if (!$userData) Response::error('Unauthorized', 401);
                $auth->updateProfile($userData, $body);
            }
            break;

        // ── Products Endpoints ─────────────────────────────────────
        case 'products':
            require_once __DIR__ . '/controllers/ProductController.php';
            $prod = new ProductController();
            if ($action && !is_numeric($action) && $action !== 'search') {
                $prod->show($action);
            } else if ($idParam) {
                $prod->show($idParam);
            } else {
                $prod->index($_GET);
            }
            break;

        // ── Categories Endpoints ───────────────────────────────────
        case 'categories':
            require_once __DIR__ . '/controllers/CategoryController.php';
            $cat = new CategoryController();
            $cat->index();
            break;

        // ── Homepage CMS Endpoints ────────────────────────────────
        case 'homepage':
            require_once __DIR__ . '/controllers/HomepageController.php';
            $home = new HomepageController();
            $home->index();
            break;

        // ── New CMS Endpoints ─────────────────────────────────────
        case 'testimonials':
            require_once __DIR__ . '/controllers/CMSController.php';
            (new CMSController())->testimonials();
            break;

        case 'features':
            require_once __DIR__ . '/controllers/CMSController.php';
            (new CMSController())->features();
            break;

        case 'spotlight-deals':
            require_once __DIR__ . '/controllers/CMSController.php';
            (new CMSController())->spotlightDeals();
            break;

        case 'trending-products':
            require_once __DIR__ . '/controllers/CMSController.php';
            (new CMSController())->trendingProducts();
            break;

        // ── File Upload ───────────────────────────────────────────
        case 'upload':
            require_once __DIR__ . '/controllers/UploadController.php';
            (new UploadController())->upload();
            break;

        // ── Cart Endpoints ─────────────────────────────────────────
        case 'cart':
            require_once __DIR__ . '/controllers/CartController.php';
            $cart = new CartController();
            $sessionId = $_GET['session_id'] ?? $body['session_id'] ?? null;

            if ($action === 'add' && $method === 'POST') $cart->addItem($userData, $body);
            else if ($action === 'update' && ($method === 'PUT' || $method === 'POST')) $cart->updateQuantity($userData, $body);
            else if ($action === 'remove' && ($method === 'DELETE' || $method === 'POST')) $cart->removeItem($userData, $body);
            else if ($action === 'clear' && ($method === 'DELETE' || $method === 'POST')) $cart->clearCart($userData, $sessionId);
            else $cart->getCart($userData, $sessionId);
            break;

        // ── Wishlist Endpoints ─────────────────────────────────────
        case 'wishlist':
            if (!$userData) Response::error('Authentication required for wishlist.', 401);
            require_once __DIR__ . '/controllers/WishlistController.php';
            $wish = new WishlistController();
            if ($action === 'toggle' && $method === 'POST') $wish->toggleItem($userData, $body);
            else $wish->getWishlist($userData);
            break;

        // ── Order & Checkout Endpoints ─────────────────────────────
        case 'orders':
        case 'checkout':
            require_once __DIR__ . '/controllers/OrderController.php';
            $order = new OrderController();
            if (($action === 'place' || $resource === 'checkout') && $method === 'POST') {
                $order->placeOrder($userData, $body);
            } else {
                if (!$userData) Response::error('Unauthorized', 401);
                $order->getUserOrders($userData);
            }
            break;

        // ── Reviews Endpoints ──────────────────────────────────────
        case 'reviews':
            require_once __DIR__ . '/controllers/ReviewController.php';
            $rev = new ReviewController();
            if ($action === 'distribution' && ($subAction || $idParam)) {
                $rev->getDistribution($subAction ?: $idParam);
            } else if ($action === 'helpful' && $method === 'POST') {
                $rev->voteHelpful($userData, $body);
            } else if ($action === 'report' && $method === 'POST') {
                $rev->reportReview($userData, $body);
            } else if ($method === 'POST') {
                if (!$userData) Response::error('Authentication required to submit review.', 401);
                $rev->addReview($userData, $body);
            } else if ($method === 'PUT' && ($action || $idParam)) {
                if (!$userData) Response::error('Authentication required.', 401);
                $rev->updateReview($userData, $action ?: $idParam, $body);
            } else if ($method === 'DELETE' && ($action || $idParam)) {
                if (!$userData) Response::error('Authentication required.', 401);
                $rev->deleteReview($userData, $action ?: $idParam);
            } else if ($action || $idParam) {
                $params = $_GET;
                if ($userData) $params['current_user_id'] = $userData['id'];
                $rev->getProductReviews($action ?: $idParam, $params);
            }
            break;

        // ── Settings (Navbar / Footer) Endpoints ──────────────────
        case 'settings':
            require_once __DIR__ . '/controllers/SettingsController.php';
            $set = new SettingsController();
            if ($action === 'navbar') $set->getNavbarSettings();
            else if ($action === 'footer') $set->getFooterSettings();
            break;

        // ── Contact & Newsletter Endpoints ─────────────────────────
        case 'contact':
            require_once __DIR__ . '/controllers/ContactController.php';
            $contact = new ContactController();
            $contact->sendMessage($body);
            break;

        case 'newsletter':
            require_once __DIR__ . '/controllers/ContactController.php';
            $contact = new ContactController();
            $contact->subscribeNewsletter($body);
            break;

        // ── Admin Endpoints ────────────────────────────────────────
        case 'admin':
            if (!$userData || $userData['role'] !== 'admin') {
                Response::error('Unauthorized. Admin access required.', 403);
            }
            
            require_once __DIR__ . '/controllers/AdminController.php';
            $admin = new AdminController();
            
            // admin/analytics
            if ($action === 'analytics') {
                $admin->getAnalytics();
            }
            // admin/recent-orders
            else if ($action === 'recent-orders') {
                $admin->getRecentOrders();
            }
            // admin/products
            else if ($action === 'products') {
                if ($method === 'GET') $admin->getAllProducts();
                else if ($method === 'POST') $admin->saveProduct($body);
                else if ($method === 'PUT') $admin->updateProduct($idParam, $body);
                else if ($method === 'DELETE') $admin->deleteProduct($idParam);
            }
            // admin/orders
            else if ($action === 'orders') {
                if ($method === 'GET') $admin->getOrders();
                else if ($method === 'PUT') $admin->updateOrderStatus($idParam, $body);
            }
            // admin/customers
            else if ($action === 'customers') {
                if ($method === 'GET') $admin->getCustomers();
                else if ($method === 'PUT') $admin->updateCustomerStatus($idParam, $body);
            }
            // admin/reviews
            else if ($action === 'reviews') {
                if ($method === 'GET') $admin->getReviews();
                else if ($method === 'PUT') $admin->updateReviewStatus($idParam, $body);
                else if ($method === 'DELETE') $admin->deleteReview($idParam);
            }
            // admin/coupons
            else if ($action === 'coupons') {
                if ($method === 'GET') $admin->getCoupons();
                else if ($method === 'POST') $admin->saveCoupon($body);
                else if ($method === 'PUT') $admin->updateCoupon($idParam, $body);
                else if ($method === 'DELETE') $admin->deleteCoupon($idParam);
            }
            // admin/inventory
            else if ($action === 'inventory') {
                if ($method === 'GET') $admin->getInventory();
                else if ($method === 'PUT') $admin->updateStock($idParam, $body);
            }
            // admin/cms
            else if ($action === 'cms') {
                if ($method === 'GET') {
                    $admin->getCMSData();
                } else if ($subAction === 'hero' && $method === 'PUT') {
                    $admin->updateHeroSlide($idParam, $body);
                } else if ($subAction === 'banners') {
                    if ($method === 'POST') $admin->saveBanner($body);
                    else if ($method === 'DELETE') $admin->deleteBanner($idParam);
                } else if ($subAction === 'banner' && $method === 'PUT') {
                    $admin->updateBanner($idParam, $body);
                } else if ($subAction === 'testimonials') {
                    if ($method === 'POST') $admin->saveTestimonial($body);
                    else if ($method === 'PUT') $admin->updateTestimonial($idParam, $body);
                    else if ($method === 'DELETE') $admin->deleteTestimonial($idParam);
                } else if ($subAction === 'features') {
                    if ($method === 'POST') $admin->saveFeature($body);
                    else if ($method === 'PUT') $admin->updateFeature($idParam, $body);
                    else if ($method === 'DELETE') $admin->deleteFeature($idParam);
                } else if ($subAction === 'spotlight-deals') {
                    if ($method === 'POST') $admin->saveSpotlightDeal($body);
                    else if ($method === 'PUT') $admin->updateSpotlightDeal($idParam, $body);
                    else if ($method === 'DELETE') $admin->deleteSpotlightDeal($idParam);
                } else if ($subAction === 'trending-products') {
                    if ($method === 'POST') $admin->saveTrendingProduct($body);
                    else if ($method === 'PUT') $admin->updateTrendingProduct($idParam, $body);
                    else if ($method === 'DELETE') $admin->deleteTrendingProduct($idParam);
                } else if ($subAction === 'footer' && $method === 'PUT') {
                    $admin->updateFooterSettings($idParam, $body);
                } else if ($subAction === 'navigation') {
                    if ($method === 'POST') $admin->saveNavigation($body);
                    else if ($method === 'PUT') $admin->updateNavigation($idParam, $body);
                    else if ($method === 'DELETE') $admin->deleteNavigation($idParam);
                }
            }
            // admin/categories
            else if ($action === 'categories') {
                if ($method === 'POST') $admin->saveCategory($body);
                else if ($method === 'PUT') $admin->updateCategory($idParam, $body);
                else if ($method === 'DELETE') $admin->deleteCategory($idParam);
            }
            // admin/settings
            else if ($action === 'settings') {
                if ($method === 'GET') $admin->getSettings();
                else if ($method === 'PUT' || $method === 'POST') $admin->saveSettings($body);
            }
            break;

        default:
            Response::error('API Endpoint not found.', 404, [
                'rawPath' => $rawPath,
                'requestUri' => $_SERVER['REQUEST_URI'] ?? ''
            ]);
    }
} catch (Exception $e) {
    Response::error('Server Error: ' . $e->getMessage(), 500);
}
