-- ============================================================================
-- LuxoraGift Seed Data Script — Complete CMS + Catalog
-- MySQL 8.0+ | Populates ALL tables from schema.sql
-- ============================================================================

USE `luxoragift`;

-- Clear existing data
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `coupon_usage`;
TRUNCATE TABLE `order_items`;
TRUNCATE TABLE `orders`;
TRUNCATE TABLE `reviews`;
TRUNCATE TABLE `cart_items`;
TRUNCATE TABLE `carts`;
TRUNCATE TABLE `wishlist`;
TRUNCATE TABLE `recently_viewed`;
TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `addresses`;
TRUNCATE TABLE `product_images`;
TRUNCATE TABLE `spotlight_deals`;
TRUNCATE TABLE `products`;
TRUNCATE TABLE `categories`;
TRUNCATE TABLE `brands`;
TRUNCATE TABLE `testimonials`;
TRUNCATE TABLE `features`;
TRUNCATE TABLE `users`;
TRUNCATE TABLE `hero_sections`;
TRUNCATE TABLE `promotional_banners`;
TRUNCATE TABLE `navigation_items`;
TRUNCATE TABLE `footer_settings`;
TRUNCATE TABLE `shipping_methods`;
TRUNCATE TABLE `payment_methods`;
TRUNCATE TABLE `coupons`;
TRUNCATE TABLE `settings`;
SET FOREIGN_KEY_CHECKS = 1;

-- ═══════════════════════════════════════════════════════════════════
-- 1. Users (password: Password123!)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `status`) VALUES
(1, 'Luxora Admin', 'admin@luxoragift.com', '$2y$10$1wN6tP1lgLg.enmpMgzFT.oZ9nWJX8FXIRUtZeubFglqeHWVYZka6', 'admin', 'active'),
(2, 'Eleanor Vance', 'user@luxoragift.com', '$2y$10$1wN6tP1lgLg.enmpMgzFT.oZ9nWJX8FXIRUtZeubFglqeHWVYZka6', 'user', 'active');

-- ═══════════════════════════════════════════════════════════════════
-- 2. Categories (6 categories)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `product_count`, `status`, `display_order`) VALUES
(1, 'Electronics', 'electronics', 'Cutting-edge technology, spatial audio & smart wearables', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=800&auto=format&fit=crop', 4, 'active', 1),
(2, 'Fashion', 'fashion', 'Timeless luxury apparel, bags & tailored accessories', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop', 3, 'active', 2),
(3, 'Beauty', 'beauty', 'Botanical skincare, French fragrances & beauty rituals', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop', 2, 'active', 3),
(4, 'Home & Living', 'home-living', 'Artisanal décor, smart lighting & luxury living', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop', 2, 'active', 4),
(5, 'Sports', 'sports', 'High-performance training gear & premium activewear', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&auto=format&fit=crop', 1, 'active', 5),
(6, 'Accessories', 'accessories', 'Watches, sunglasses & premium everyday carry', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop', 0, 'active', 6);

-- ═══════════════════════════════════════════════════════════════════
-- 3. Brands (12 brands)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `brands` (`name`, `slug`, `is_active`) VALUES
('Sony', 'sony', 1),
('Apple', 'apple', 1),
('Logitech', 'logitech', 1),
('Nike', 'nike', 1),
('Chanel', 'chanel', 1),
('La Mer', 'la-mer', 1),
('Nanoleaf', 'nanoleaf', 1),
('Zara Premium', 'zara-premium', 1),
('Cuyana', 'cuyana', 1),
('Flos', 'flos', 1),
('Samsung', 'samsung', 1),
('Lululemon', 'lululemon', 1);

-- ═══════════════════════════════════════════════════════════════════
-- 4. Products (12 products matching original products.js)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `products` (`id`, `name`, `slug`, `brand`, `price`, `old_price`, `rating`, `reviews_count`, `stock`, `sku`, `category_id`, `badge`, `image`, `hover_image`, `description`, `specifications`, `is_featured`, `is_best_seller`, `is_new_arrival`, `status`) VALUES

(1, 'Sony WH-1000XM5 Wireless Headphones', 'sony-wh-1000xm5', 'Sony', 279.00, 349.00, 4.90, 3812, 15, 'EL-WH5-01', 1, 'Bestseller',
 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=900&auto=format&fit=crop',
 'Industry-leading noise cancelling headphones with 8 microphones and Auto NC Optimizer. 30-hour battery life with quick charging.',
 'Driver: 30mm | Battery: 30 Hours | ANC: Dual Processor | Weight: 250g | Codec: LDAC, AAC | Connectivity: Bluetooth 5.2',
 1, 1, 0, 'active'),

(2, 'Apple Watch Ultra 2 GPS + Cellular', 'apple-watch-ultra-2', 'Apple', 799.00, 899.00, 4.80, 2241, 12, 'EL-AWU2-02', 1, 'New',
 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=900&auto=format&fit=crop',
 'The most capable Apple Watch with 3000 nits display, precision dual-frequency GPS, and 36-hour battery life.',
 'Display: 3000 nits Always-On Retina | Case: 49mm Titanium | Water Resistance: 100m | Battery: 36 Hours',
 1, 0, 1, 'active'),

(3, 'Logitech G Pro X Superlight 2', 'logitech-g-pro-x-superlight-2', 'Logitech', 159.00, 189.00, 4.90, 5624, 15, 'EL-GPX2-03', 1, 'Best Seller',
 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1593640408182-31c228c13a56?q=80&w=900&auto=format&fit=crop',
 'Ultra-lightweight wireless gaming mouse with HERO 25K sensor, LIGHTSPEED technology, and 95-hour battery life.',
 'Sensor: HERO 25K | Weight: 60g | Battery: 95 Hours | Polling Rate: 2000Hz | Switches: LIGHTFORCE',
 1, 1, 0, 'active'),

(4, 'Nike Cortez Leather Sneakers', 'nike-cortez-leather', 'Nike', 219.00, NULL, 4.70, 1089, 15, 'FA-CLS-04', 2, NULL,
 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=900&auto=format&fit=crop',
 'Classic leather sneakers reimagined with premium materials, cushioned midsole, and iconic Nike design heritage.',
 'Upper: Full-Grain Leather | Midsole: EVA Cushioning | Outsole: Rubber Herringbone | Fit: True to Size',
 0, 0, 0, 'active'),

(5, 'Bleu de Chanel Eau de Parfum', 'bleu-de-chanel-edp', 'Chanel', 185.00, 210.00, 4.90, 4320, 15, 'BT-BDC-05', 3, 'Bestseller',
 'https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=900&auto=format&fit=crop',
 'A woody, aromatic fragrance that exudes freedom and determination. Cedar, sandalwood, and citrus top notes.',
 'Volume: 100ml EDP | Top: Citrus, Mint | Heart: Cedar, Nutmeg | Base: Sandalwood, Vetiver',
 1, 1, 0, 'active'),

(6, 'La Mer Ritual Skincare Collection', 'la-mer-ritual-collection', 'La Mer', 320.00, 395.00, 4.80, 876, 12, 'BT-RSC-06', 3, 'Limited',
 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?q=80&w=900&auto=format&fit=crop',
 'Complete luxury skincare ritual featuring Miracle Broth-infused moisturizer, serum, and eye cream in a velvet gift box.',
 'Includes: Crème de la Mer (30ml), Concentrate Serum (15ml), Eye Cream (5ml) | Origin: France',
 0, 0, 0, 'active'),

(7, 'Nanoleaf Shapes Hexagons Starter Kit', 'nanoleaf-shapes-hexagons', 'Nanoleaf', 199.00, 249.00, 4.70, 2103, 15, 'HM-NSH-07', 4, 'New',
 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?q=80&w=900&auto=format&fit=crop',
 'Modular smart LED light panels with touch and rhythm music sync. 16M+ colors with HomeKit and Google Home support.',
 'Panels: 9-Pack | Colors: 16M+ | Control: App, Touch, Voice | Compatible: HomeKit, Alexa, Google',
 0, 0, 1, 'active'),

(8, 'Zara Premium Satin Bomber Jacket', 'zara-satin-bomber', 'Zara Premium', 289.00, 349.00, 4.60, 742, 15, 'FA-SBJ-08', 2, 'Sale',
 'https://images.unsplash.com/photo-1551232864-3f0890e580d9?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=900&auto=format&fit=crop',
 'Luxurious satin bomber jacket with ribbed collar and cuffs. Interior quilted lining for ultimate comfort.',
 'Material: 100% Polyester Satin | Lining: Quilted | Fit: Regular | Care: Dry Clean Only',
 0, 0, 1, 'active'),

(9, 'Cuyana Classic Studio Leather Tote', 'cuyana-studio-tote', 'Cuyana', 395.00, NULL, 4.90, 1547, 15, 'FA-SLT-09', 2, 'Editor''s Pick',
 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=900&auto=format&fit=crop',
 'Handcrafted Italian leather tote with magnetic closure, interior zip pocket, and detachable pouch.',
 'Material: Italian Pebbled Leather | Dimensions: 38×28×14cm | Closure: Magnetic Snap | Includes: Detachable Pouch',
 1, 1, 0, 'active'),

(10, 'Flos Arched Floor Lamp', 'flos-arched-floor-lamp', 'Flos', 599.00, 720.00, 4.80, 423, 15, 'HM-AFL-10', 4, NULL,
 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=900&auto=format&fit=crop',
 'Sculptural Italian floor lamp with adjustable arc arm and dimmable warm LED. A statement piece for any room.',
 'Height: 210cm | Material: Brushed Steel | Bulb: LED 12W (included) | Dimmable: Yes | Base: Marble',
 0, 0, 0, 'active'),

(11, 'Samsung Galaxy S25 Ultra', 'samsung-galaxy-s25-ultra', 'Samsung', 1299.00, 1399.00, 4.80, 6701, 15, 'EL-GS25-11', 1, 'New',
 'https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=900&auto=format&fit=crop',
 'Flagship smartphone with 200MP camera, Snapdragon 8 Elite, S Pen, and Galaxy AI built in.',
 'Display: 6.9" QHD+ AMOLED | Chip: Snapdragon 8 Elite | Camera: 200MP | RAM: 12GB | Storage: 256GB',
 1, 1, 1, 'active'),

(12, 'Lululemon Pro Training Bundle', 'lululemon-pro-training-bundle', 'Lululemon', 248.00, 315.00, 4.70, 1893, 15, 'SP-PTB-12', 5, 'Sale',
 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=900&auto=format&fit=crop',
 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=900&auto=format&fit=crop',
 'Complete training set: performance leggings, moisture-wicking tank, and resistance bands in a premium case.',
 'Includes: Align Leggings, Swiftly Tech Tank, 3x Resistance Bands | Material: Nulu Fabric | Size Range: XS-XL',
 0, 0, 0, 'active');

-- ═══════════════════════════════════════════════════════════════════
-- 5. Product Gallery Images
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `product_images` (`product_id`, `image_url`, `is_primary`, `display_order`) VALUES
(1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=900&auto=format&fit=crop', 1, 0),
(1, 'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=900&auto=format&fit=crop', 0, 1),
(2, 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?q=80&w=900&auto=format&fit=crop', 1, 0),
(2, 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=900&auto=format&fit=crop', 0, 1),
(3, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=900&auto=format&fit=crop', 1, 0),
(3, 'https://images.unsplash.com/photo-1593640408182-31c228c13a56?q=80&w=900&auto=format&fit=crop', 0, 1),
(4, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=900&auto=format&fit=crop', 1, 0),
(4, 'https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=900&auto=format&fit=crop', 0, 1),
(5, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=900&auto=format&fit=crop', 1, 0),
(5, 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=900&auto=format&fit=crop', 0, 1),
(6, 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=900&auto=format&fit=crop', 1, 0),
(6, 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?q=80&w=900&auto=format&fit=crop', 0, 1),
(7, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=900&auto=format&fit=crop', 1, 0),
(8, 'https://images.unsplash.com/photo-1551232864-3f0890e580d9?q=80&w=900&auto=format&fit=crop', 1, 0),
(9, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=900&auto=format&fit=crop', 1, 0),
(9, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=900&auto=format&fit=crop', 0, 1),
(10, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=900&auto=format&fit=crop', 1, 0),
(11, 'https://images.unsplash.com/photo-1610945264803-c22b62d2a7b3?q=80&w=900&auto=format&fit=crop', 1, 0),
(11, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=900&auto=format&fit=crop', 0, 1),
(12, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=900&auto=format&fit=crop', 1, 0);

-- ═══════════════════════════════════════════════════════════════════
-- 6. Reviews
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `reviews` (`product_id`, `user_id`, `rating`, `comment`, `is_verified`, `status`) VALUES
(1, 2, 5, 'The noise cancellation on these headphones is genuinely life-changing. I use them daily for work and travel.', 1, 'approved'),
(5, 2, 5, 'The fragrance is sophisticated and long-lasting. Received dozens of compliments on the first day.', 1, 'approved'),
(9, 2, 5, 'Beautiful craftsmanship. The leather quality is exceptional and the tote fits everything I need.', 1, 'approved'),
(2, 2, 5, 'The experience from browsing to unboxing was premium. Best smartwatch I have ever owned.', 1, 'approved');

-- ═══════════════════════════════════════════════════════════════════
-- 7. Testimonials (matching testimonials.js)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `testimonials` (`id`, `name`, `role`, `comment`, `rating`, `avatar`, `is_active`, `display_order`) VALUES
(1, 'Sophia Chen', 'Verified Buyer — Sony WH-1000XM5', 'The noise cancellation on these headphones is genuinely life-changing. I wear them on my daily commute and in the office — it feels like having a private sound studio wherever I go. Build quality is impeccable, and the 30-hour battery means I rarely have to charge. Worth every penny.', 5, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop', 1, 1),
(2, 'Marcus Williams', 'Verified Buyer — Nike Cortez Leather', 'Got these delivered in two days with the most beautiful packaging I have seen from an online store. The Cortez fit perfectly and the leather quality exceeded my expectations. LuxoraGift has earned a lifelong customer.', 5, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop', 1, 2),
(3, 'Isabelle Rousseau', 'Verified Buyer — La Mer Ritual Set', 'Ordered the skincare set as a gift for my mother. The velvet-lined box and gold tissue paper made the unboxing experience feel like opening a present from a Parisian maison. She absolutely loved it. Merci, LuxoraGift!', 5, 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=200&auto=format&fit=crop', 1, 3),
(4, 'James Okafor', 'Verified Buyer — Apple Watch Ultra 2', 'The experience from browsing to unboxing was premium. I could track my order in real time, and the watch arrived in a stunning presentation case. This is what luxury e-commerce should feel like.', 5, 'https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?q=80&w=200&auto=format&fit=crop', 1, 4);

-- ═══════════════════════════════════════════════════════════════════
-- 8. Features (Why Luxora — matching Features.jsx)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `features` (`id`, `icon_name`, `title`, `description`, `stat_label`, `display_order`, `is_active`) VALUES
(1, 'FiTruck', 'Lightning Delivery', 'Same-day delivery available in select cities. Standard orders dispatched within 24 hours.', 'Same-day available', 1, 1),
(2, 'FiShield', 'Secure Payments', 'Bank-grade 256-bit SSL encryption on every transaction. Shop with total confidence.', '256-bit SSL', 2, 1),
(3, 'FiStar', 'Premium Quality', 'Every product is verified for authenticity and meets our strict premium quality standards.', 'Verified Authentic', 3, 1),
(4, 'FiRefreshCw', 'Easy Returns', 'Not satisfied? Hassle-free returns within 30 days. No questions asked.', '30-day window', 4, 1);

-- ═══════════════════════════════════════════════════════════════════
-- 9. Spotlight Deals (SuperDealsHub — matching SPOTLIGHT_ITEMS)
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `spotlight_deals` (`id`, `name`, `tag`, `price`, `old_price`, `rating`, `reviews_count`, `specs_json`, `image`, `gradient_class`, `is_active`, `display_order`) VALUES
(1, 'Luxora Pro Chronograph Watch', 'APPLE-GRADE PRECISION', 420.00, 580.00, 5.00, 142, '["Sapphire Crystal Glass", "Swiss Automatic Movement", "Waterproof 50M"]', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop', 'from-[#6C4DFF]/20 via-[#A855F7]/10 to-transparent', 1, 1),
(2, 'Spatial Audio Headphones', 'PRO SOUND ARCHITECTURE', 279.00, 349.00, 4.90, 381, '["Active Noise Cancellation", "40-Hour Battery Life", "Memory Foam Cushions"]', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop', 'from-[#3B82F6]/20 via-[#06B6D4]/10 to-transparent', 1, 2),
(3, 'Royal Amber Perfume Vault', 'HAND-BLENDED ESSENCE', 320.00, 395.00, 5.00, 219, '["Organic Botanical Oils", "Hand-blown Crystal Bottle", "24H Long Lasting"]', 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?q=80&w=600&auto=format&fit=crop', 'from-[#FFD166]/20 via-[#F59E0B]/10 to-transparent', 1, 3),
(4, 'Diamond Sparkle Gift Set', 'SIGNATURE VAULT EDITION', 210.00, 280.00, 4.90, 175, '["18K Gold Accent Box", "Crystal Keepsake Tray", "Scented Candle Trio"]', 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600&auto=format&fit=crop', 'from-[#F472B6]/20 via-[#EC4899]/10 to-transparent', 1, 4);

-- ═══════════════════════════════════════════════════════════════════
-- 10. Hero CMS
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `hero_sections` (`id`, `heading`, `highlight_text`, `subtitle`, `cta_text`, `cta_link`, `is_active`) VALUES
(1, 'Premium Products', 'Designed', 'Explore thousands of carefully selected products from trusted brands worldwide. Luxury shopping, reimagined.', 'Shop Now', '#shop', 1);

-- ═══════════════════════════════════════════════════════════════════
-- 11. Promotional Banners
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `promotional_banners` (`id`, `title`, `subtitle`, `discount_tag`, `image`, `target_link`, `is_active`) VALUES
(1, 'Big Deals Limited Time', 'Massive VIP markdowns on hand-crafted luxury gift sets, chronographs, and artisanal collections.', 'UP TO 30% OFF', 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop', '/shop', 1);

-- ═══════════════════════════════════════════════════════════════════
-- 12. Navigation Items
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `navigation_items` (`id`, `title`, `link`, `display_order`, `is_active`) VALUES
(1, 'Home', '/', 1, 1),
(2, 'Shop', '/shop', 2, 1),
(3, 'About', '/about', 3, 1),
(4, 'Contact', '/contact', 4, 1);

-- ═══════════════════════════════════════════════════════════════════
-- 13. Shipping Methods
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `shipping_methods` (`id`, `name`, `description`, `cost`, `estimated_days`, `is_active`) VALUES
(1, 'Standard Insured Shipping', 'Delivered securely with full tracking.', 0.00, '3-5 Business Days', 1),
(2, 'VIP Express Air Delivery', 'Priority courier dispatch & signature handling.', 25.00, '1-2 Business Days', 1);

-- ═══════════════════════════════════════════════════════════════════
-- 14. Payment Methods
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `payment_methods` (`id`, `code`, `name`, `description`, `is_active`) VALUES
(1, 'credit_card', 'Credit / Debit Card', 'Visa, Mastercard, American Express', 1),
(2, 'paypal', 'PayPal Express', 'Fast, secure online payment', 1);

-- ═══════════════════════════════════════════════════════════════════
-- 15. Coupons
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `coupons` (`id`, `code`, `discount_type`, `discount_value`, `min_order_amount`, `status`) VALUES
(1, 'LUXORA50', 'fixed', 50.00, 100.00, 'active'),
(2, 'VIP10', 'percentage', 10.00, 50.00, 'active'),
(3, 'FREESHIP', 'fixed', 25.00, 200.00, 'active');

-- ═══════════════════════════════════════════════════════════════════
-- 16. Site Settings
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('site_name', 'LuxoraGift'),
('contact_email', 'concierge@luxoragift.com'),
('contact_phone', '+1 (800) 589-6721'),
('contact_address', '740 Park Avenue, New York, NY 10021'),
('free_shipping_threshold', '500.00'),
('social_instagram', 'https://instagram.com/luxoragift'),
('social_facebook', 'https://facebook.com/luxoragift'),
('social_twitter', 'https://twitter.com/luxoragift'),
('brand_about', 'Luxora Gift is a luxury retail experience crafting curated gift sets, chronographs, spatial tech, and haute couture fragrances for the discerning customer.');

-- ═══════════════════════════════════════════════════════════════════
-- 17. Footer Settings
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO `footer_settings` (`section_key`, `content_json`) VALUES
('quick_links', '["Shop", "About Us", "Contact", "FAQ"]'),
('customer_service', '["Track Order", "Returns & Exchanges", "Shipping Info", "Size Guide"]');
