<?php
// =========================================================
// FILE: api/config.php
// FUNGSI: Koneksi MySQL XAMPP untuk AuWaste B2B & B2C
// =========================================================
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$DB_HOST = '127.0.0.1';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'auwaste_db';

mysqli_report(MYSQLI_REPORT_OFF);
$conn = @new mysqli($DB_HOST, $DB_USER, $DB_PASS);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Koneksi MySQL XAMPP gagal: ' . $conn->connect_error
    ]);
    exit;
}

$conn->set_charset('utf8mb4');
$conn->query("CREATE DATABASE IF NOT EXISTS `$DB_NAME` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
$conn->select_db($DB_NAME);

// Pastikan tabel utama otomatis terbentuk jika belum di-import manual
$conn->query("CREATE TABLE IF NOT EXISTS `auwaste_app_state` (
  `id` INT PRIMARY KEY,
  `state_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS `materials` (
  `id` BIGINT PRIMARY KEY,
  `code` VARCHAR(16) NOT NULL,
  `segment` VARCHAR(10) NOT NULL DEFAULT 'B2B',
  `seller_type` VARCHAR(100) NOT NULL,
  `seller_name` VARCHAR(150) NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `weight` INT NOT NULL DEFAULT 0,
  `price` INT NOT NULL DEFAULT 0,
  `city` VARCHAR(80) NOT NULL DEFAULT 'Surabaya',
  `zone` VARCHAR(120) DEFAULT '',
  `grade` VARCHAR(40) DEFAULT 'Kualitas A',
  `status` VARCHAR(30) DEFAULT 'Aktif',
  `featured` TINYINT(1) DEFAULT 0,
  `sold_count` INT DEFAULT 0,
  `total_kg_sold` INT DEFAULT 0,
  `image_path` VARCHAR(255) DEFAULT '',
  `description` TEXT,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS `market_prices` (
  `code` VARCHAR(16) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `price` INT NOT NULL,
  `change_pct` VARCHAR(20) DEFAULT '0.0%',
  `is_up` TINYINT(1) DEFAULT 1,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS `smart_matches` (
  `id` VARCHAR(60) PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `short_name` VARCHAR(80) NOT NULL,
  `segment` VARCHAR(10) NOT NULL DEFAULT 'B2B',
  `buyer_type` VARCHAR(120) DEFAULT '',
  `city` VARCHAR(120) DEFAULT '',
  `offer_price` INT NOT NULL DEFAULT 8000,
  `max_nego_bonus` INT NOT NULL DEFAULT 150,
  `example_weight` INT NOT NULL DEFAULT 100,
  `capacity` VARCHAR(120) DEFAULT '',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

$conn->query("CREATE TABLE IF NOT EXISTS `transactions` (
  `id` BIGINT PRIMARY KEY,
  `code` VARCHAR(40) NOT NULL,
  `trx_type` VARCHAR(10) NOT NULL,
  `trx_date` VARCHAR(60) NOT NULL,
  `segment` VARCHAR(10) NOT NULL,
  `buyer` VARCHAR(150) NOT NULL,
  `seller` VARCHAR(150) NOT NULL,
  `material` VARCHAR(200) NOT NULL,
  `material_code` VARCHAR(16) NOT NULL,
  `weight_kg` INT NOT NULL,
  `unit_price` INT NOT NULL,
  `amount` BIGINT NOT NULL,
  `transaction_fee` BIGINT DEFAULT 0,
  `logistics_fee` BIGINT DEFAULT 0,
  `provider` VARCHAR(40) DEFAULT 'Mandiri',
  `vehicle` VARCHAR(80) DEFAULT '',
  `resi` VARCHAR(40) DEFAULT '',
  `status` VARCHAR(30) DEFAULT 'Pickup',
  `route` VARCHAR(180) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
?>
