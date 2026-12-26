-- =========================================================
-- DATABASE: auwaste_db (XAMPP / MariaDB / MySQL)
-- Platform Terbuka Pertukaran Limbah B2B & B2C AuWaste
-- Status Awal: BERSIH (Clean State - 0 Transaksi)
-- =========================================================

CREATE DATABASE IF NOT EXISTS `auwaste_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `auwaste_db`;

-- 1. Tabel State JSON Master (Sinkronisasi Penuh Aplikasi <-> XAMPP MySQL)
DROP TABLE IF EXISTS `auwaste_app_state`;
CREATE TABLE `auwaste_app_state` (
  `id` INT PRIMARY KEY,
  `state_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tabel Katalog Material & Stok (Dikelola Admin)
DROP TABLE IF EXISTS `materials`;
CREATE TABLE `materials` (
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
  `image_path` VARCHAR(255) DEFAULT 'assets/materials/pp-plastic.svg',
  `description` TEXT,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tabel Indeks Harga Pasar (Dikelola Admin)
DROP TABLE IF EXISTS `market_prices`;
CREATE TABLE `market_prices` (
  `code` VARCHAR(16) PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `price` INT NOT NULL,
  `change_pct` VARCHAR(20) DEFAULT '0.0%',
  `is_up` TINYINT(1) DEFAULT 1,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tabel Smart Match & Nego (Dikelola Admin)
DROP TABLE IF EXISTS `smart_matches`;
CREATE TABLE `smart_matches` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Tabel Transaksi Beli & Jual (Bersih / Kosong 0 baris saat awal)
DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
