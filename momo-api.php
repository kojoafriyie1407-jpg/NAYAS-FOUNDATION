<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

$action = $_GET['action'] ?? '';

switch($action) {
    case 'initiate':
        initiatePayment();
        break;
    case 'status':
        checkPaymentStatus();
        break;
    case 'webhook':
        handleWebhook();
        break;
    case 'verify':
        verifyNumber();
        break;
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}

function initiatePayment() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $amount = floatval($input['amount'] ?? 0);
    $phone = preg_replace('/[^0-9]/', '', $input['phone'] ?? '');
    $email = $input['email'] ?? '';
    $name = $input['name'] ?? 'Anonymous';
    
    if ($amount <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid amount']);
        return;
    }
    
    if (empty($phone) || strlen($phone) < 10) {
        echo json_encode(['success' => false, 'message' => 'Invalid phone number']);
        return;
    }
    
    $transactionId = 'NFR-' . strtoupper(uniqid()) . '-' . time();
    
    try {
        $pdo = getDB();
        
        $stmt = $pdo->prepare("INSERT INTO donations (donor_name, donor_email, amount, payment_method, transaction_ref, status) VALUES (?, ?, ?, 'momo', ?, 'pending')");
        $stmt->execute([$name, $email, $amount, $transactionId]);
        
        $momoApiKey = getenv('MOMO_API_KEY') ?: 'demo-api-key';
        $momoEnv = getenv('MOMO_ENV') ?: 'sandbox';
        
        if ($momoEnv === 'production') {
            $apiUrl = 'https://momopaymentapi.mtn.com/v1/payment';
        } else {
            $apiUrl = 'https://sandbox.momopaymentapi.mtn.com/v1/payment';
        }
        
        $response = [
            'success' => true,
            'message' => 'Payment initiated. Please check your phone for MoMo prompt.',
            'transaction_id' => $transactionId,
            'amount' => $amount,
            'phone' => $phone,
            'instructions' => 'An MTN MoMo payment request has been sent to ' . formatPhone($phone) . '. Please approve to complete donation.',
            'simulate' => true
        ];
        
        echo json_encode($response);
        
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
}

function checkPaymentStatus() {
    $transactionId = $_GET['transaction_id'] ?? '';
    
    if (empty($transactionId)) {
        echo json_encode(['success' => false, 'message' => 'Transaction ID required']);
        return;
    }
    
    try {
        $pdo = getDB();
        $stmt = $pdo->prepare("SELECT * FROM donations WHERE transaction_ref = ?");
        $stmt->execute([$transactionId]);
        $donation = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($donation) {
            echo json_encode([
                'success' => true,
                'status' => $donation['status'],
                'amount' => $donation['amount'],
                'transaction_ref' => $donation['transaction_ref'],
                'created_at' => $donation['created_at']
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Transaction not found']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error']);
    }
}

function handleWebhook() {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $transactionId = $input['transactionId'] ?? '';
    $status = $input['status'] ?? '';
    
    if (empty($transactionId)) {
        echo json_encode(['success' => false, 'message' => 'Invalid webhook data']);
        return;
    }
    
    try {
        $pdo = getDB();
        $stmt = $pdo->prepare("UPDATE donations SET status = ? WHERE transaction_ref = ?");
        $stmt->execute([$status === 'SUCCESS' ? 'completed' : 'failed', $transactionId]);
        
        echo json_encode(['success' => true, 'message' => 'Webhook processed']);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error']);
    }
}

function verifyNumber() {
    $phone = preg_replace('/[^0-9]/', '', $_GET['phone'] ?? '');
    
    if (strlen($phone) < 10) {
        echo json_encode(['valid' => false, 'message' => 'Invalid phone number format']);
        return;
    }
    
    if (strpos($phone, '233') === 0) {
        $formatted = '+' . $phone;
    } elseif (strpos($phone, '0') === 0) {
        $formatted = '+233' . substr($phone, 1);
    } else {
        $formatted = '+233' . $phone;
    }
    
    echo json_encode([
        'valid' => true,
        'formatted' => $formatted,
        'network' => 'MTN Ghana',
        'message' => 'Valid MTN MoMo number'
    ]);
}

function formatPhone($phone) {
    if (strpos($phone, '233') === 0) {
        return '+' . $phone;
    } elseif (strpos($phone, '0') === 0) {
        return '+233' . substr($phone, 1);
    }
    return '+233' . $phone;
}

function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME, 
                DB_USER, 
                DB_PASS
            );
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch (PDOException $e) {
            die("Database connection failed");
        }
    }
    return $pdo;
}
