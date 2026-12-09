<?php
// =========================================================
// FILE: api/state.php
// FUNGSI: Endpoint GET/POST/RESET untuk menyimpan state,
//         katalog material, update harga, Smart Match, &
//         transaksi secara permanen di MySQL XAMPP
// =========================================================
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? 'load';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'load') {
    $res = $conn->query("SELECT state_json, updated_at FROM `auwaste_app_state` WHERE id = 1 LIMIT 1");
    if ($res && $row = $res->fetch_assoc()) {
        $decoded = json_decode($row['state_json'], true);
        echo json_encode([
            'ok' => true,
            'hasData' => true,
            'updatedAt' => $row['updated_at'],
            'state' => $decoded
        ]);
    } else {
        echo json_encode([
            'ok' => true,
            'hasData' => false,
            'state' => null
        ]);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $payload = json_decode($raw, true);

    if ($action === 'reset') {
        $conn->query("DELETE FROM `auwaste_app_state` WHERE id = 1");
        $conn->query("TRUNCATE TABLE `materials`");
        $conn->query("TRUNCATE TABLE `market_prices`");
        $conn->query("TRUNCATE TABLE `smart_matches`");
        $conn->query("TRUNCATE TABLE `transactions`");
        echo json_encode(['ok' => true, 'message' => 'Database XAMPP berhasil dibersihkan (Clean Reset).']);
        exit;
    }

    if (!$payload || !isset($payload['state'])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Payload JSON tidak valid.']);
        exit;
    }

    $state = $payload['state'];
    $jsonStr = json_encode($state, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $stmt = $conn->prepare("REPLACE INTO `auwaste_app_state` (id, state_json) VALUES (1, ?)");
    $stmt->bind_param('s', $jsonStr);
    $stmt->execute();
    $stmt->close();

    // Sinkronkan ke tabel relasional agar bisa dicek langsung di phpMyAdmin
    $conn->query("TRUNCATE TABLE `materials`");
    if (!empty($state['listings']) && is_array($state['listings'])) {
        $mStmt = $conn->prepare("INSERT INTO `materials` (id, code, segment, seller_type, seller_name, name, weight, price, city, zone, grade, status, featured, sold_count, total_kg_sold, image_path, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($state['listings'] as $item) {
            $id = intval($item['id'] ?? time());
            $code = strval($item['code'] ?? 'PP');
            $seg = strval($item['segment'] ?? 'B2B');
            $sType = strval($item['sellerType'] ?? '');
            $sName = strval($item['sellerName'] ?? '');
            $name = strval($item['name'] ?? '');
            $weight = intval($item['weight'] ?? 0);
            $price = intval($item['price'] ?? 0);
            $city = strval($item['city'] ?? 'Surabaya');
            $zone = strval($item['zone'] ?? '');
            $grade = strval($item['grade'] ?? 'Kualitas A');
            $status = strval($item['status'] ?? 'Aktif');
            $feat = !empty($item['featured']) ? 1 : 0;
            $soldC = intval($item['soldCount'] ?? 0);
            $kgSold = intval($item['totalKgSold'] ?? 0);
            $imgP = strval($item['image'] ?? '');
            $desc = strval($item['desc'] ?? '');
            $mStmt->bind_param('isssssiissssiiiss', $id, $code, $seg, $sType, $sName, $name, $weight, $price, $city, $zone, $grade, $status, $feat, $soldC, $kgSold, $imgP, $desc);
            $mStmt->execute();
        }
        $mStmt->close();
    }

    $conn->query("TRUNCATE TABLE `market_prices`");
    if (!empty($state['marketPrices']) && is_array($state['marketPrices'])) {
        $pStmt = $conn->prepare("INSERT INTO `market_prices` (code, name, price, change_pct, is_up) VALUES (?, ?, ?, ?, ?)");
        foreach ($state['marketPrices'] as $mp) {
            $c = strval($mp['code'] ?? '');
            $n = strval($mp['name'] ?? '');
            $pr = intval($mp['price'] ?? 0);
            $ch = strval($mp['change'] ?? '0.0%');
            $up = !empty($mp['up']) ? 1 : 0;
            $pStmt->bind_param('ssisi', $c, $n, $pr, $ch, $up);
            $pStmt->execute();
        }
        $pStmt->close();
    }

    $conn->query("TRUNCATE TABLE `smart_matches`");
    if (!empty($state['smartMatches']) && is_array($state['smartMatches'])) {
        $sStmt = $conn->prepare("INSERT INTO `smart_matches` (id, name, short_name, segment, buyer_type, city, offer_price, max_nego_bonus, example_weight, capacity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($state['smartMatches'] as $sm) {
            $sid = strval($sm['id'] ?? uniqid('buyer-'));
            $sname = strval($sm['name'] ?? '');
            $sshort = strval($sm['shortName'] ?? '');
            $sseg = strval($sm['segment'] ?? 'B2B');
            $sbtype = strval($sm['buyerType'] ?? '');
            $scity = strval($sm['city'] ?? '');
            $sprice = intval($sm['offerPrice'] ?? 8000);
            $sbonus = intval($sm['maxNegoBonus'] ?? 150);
            $sw = intval($sm['exampleWeight'] ?? 100);
            $scap = strval($sm['capacity'] ?? '');
            $sStmt->bind_param('ssssssiiis', $sid, $sname, $sshort, $sseg, $sbtype, $scity, $sprice, $sbonus, $sw, $scap);
            $sStmt->execute();
        }
        $sStmt->close();
    }

    $conn->query("TRUNCATE TABLE `transactions`");
    if (!empty($state['transactions']) && is_array($state['transactions'])) {
        $tStmt = $conn->prepare("INSERT INTO `transactions` (id, code, trx_type, trx_date, segment, buyer, seller, material, material_code, weight_kg, unit_price, amount, transaction_fee, logistics_fee, provider, vehicle, resi, status, route) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($state['transactions'] as $tr) {
            $tid = intval($tr['id'] ?? 1);
            $tcode = strval($tr['code'] ?? '');
            $ttype = strval($tr['type'] ?? 'JUAL');
            $tdate = strval($tr['date'] ?? '');
            $tseg = strval($tr['segment'] ?? 'B2B');
            $tbuy = strval($tr['buyer'] ?? '');
            $tsell = strval($tr['seller'] ?? '');
            $tmat = strval($tr['material'] ?? '');
            $tmcode = strval($tr['materialCode'] ?? 'PP');
            $tw = intval($tr['weightKg'] ?? 0);
            $tup = intval($tr['unitPrice'] ?? 0);
            $tamt = intval($tr['amount'] ?? 0);
            $tfee = intval($tr['transactionFee'] ?? 0);
            $tlfee = intval($tr['logisticsFee'] ?? 0);
            $tprov = strval($tr['provider'] ?? 'Mandiri');
            $tveh = strval($tr['vehicle'] ?? '');
            $tresi = strval($tr['resi'] ?? '');
            $tstat = strval($tr['status'] ?? 'Pickup');
            $troute = strval($tr['route'] ?? '');
            $tStmt->bind_param('issssssssiiiiisssss', $tid, $tcode, $ttype, $tdate, $tseg, $tbuy, $tsell, $tmat, $tmcode, $tw, $tup, $tamt, $tfee, $tlfee, $tprov, $tveh, $tresi, $tstat, $troute);
            $tStmt->execute();
        }
        $tStmt->close();
    }

    echo json_encode(['ok' => true, 'message' => 'Data tersimpan permanen di MySQL XAMPP!']);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'message' => 'Metode tidak didukung.']);
?>
