<?php
/**
 * UploadController - Handles image uploads to local backend storage
 */

require_once __DIR__ . '/../helpers/Response.php';

class UploadController {
    private string $uploadBaseDir;

    public function __construct() {
        $this->uploadBaseDir = __DIR__ . '/../uploads';
    }

    public function upload(): void {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            Response::error('Method not allowed.', 405);
        }

        if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            $err = isset($_FILES['image']) ? $_FILES['image']['error'] : 'No file uploaded.';
            Response::error('Upload failed: ' . $err, 400);
        }

        $category = $_POST['category'] ?? 'products';
        $allowedCategories = ['products', 'categories', 'banners', 'avatars', 'reviews'];
        
        if (!in_array($category, $allowedCategories)) {
            $category = 'products'; // Fallback to products
        }

        $file = $_FILES['image'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

        if (!in_array($ext, $allowedExts)) {
            Response::error('Invalid file type. Only JPG, PNG, WEBP, and GIF are allowed.', 400);
        }

        if ($file['size'] > 5 * 1024 * 1024) { // 5MB limit
            Response::error('File size exceeds the 5MB limit.', 400);
        }

        $targetDir = $this->uploadBaseDir . '/' . $category;
        
        // Ensure directory exists
        if (!is_dir($targetDir)) {
            if (!mkdir($targetDir, 0755, true)) {
                Response::error('Failed to create upload directory on server.', 500);
            }
        }

        $filename = uniqid('img_') . '.' . $ext;
        $targetPath = $targetDir . '/' . $filename;

        if (move_uploaded_file($file['tmp_name'], $targetPath)) {
            // Determine base URL to return
            $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
            $domain = $_SERVER['HTTP_HOST'];
            
            // Dynamically construct base path based on how index.php was accessed
            $scriptPath = dirname($_SERVER['SCRIPT_NAME']);
            $scriptPath = rtrim(str_replace('\\', '/', $scriptPath), '/');
            $basePath = $scriptPath . '/uploads';
            
            $url = "{$protocol}://{$domain}{$basePath}/{$category}/{$filename}";

            Response::success('File uploaded successfully.', ['url' => $url]);
        } else {
            Response::error('Failed to move uploaded file.', 500);
        }
    }
}
