<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'config.php';

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $fullName = trim($_POST['fullName'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $dob = trim($_POST['dob'] ?? '');
    $condition = trim($_POST['condition'] ?? '');
    $amount = trim($_POST['amount'] ?? '');
    $hospital = trim($_POST['hospital'] ?? '');
    $bankDetails = trim($_POST['bankDetails'] ?? '');

    if (empty($fullName) || empty($email) || empty($phone) || empty($dob) || empty($condition) || empty($amount)) {
        $response['message'] = 'Please fill in all required fields.';
        echo json_encode($response);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $response['message'] = 'Please enter a valid email address.';
        echo json_encode($response);
        exit;
    }

    $medicalReport = null;
    if (isset($_FILES['medicalReport']) && $_FILES['medicalReport']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = 'uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $fileExt = strtolower(pathinfo($_FILES['medicalReport']['name'], PATHINFO_EXTENSION));
        $allowedExts = ['pdf', 'jpg', 'jpeg', 'png'];
        
        if (!in_array($fileExt, $allowedExts)) {
            $response['message'] = 'Invalid file format. Allowed: PDF, JPG, PNG.';
            echo json_encode($response);
            exit;
        }
        
        if ($_FILES['medicalReport']['size'] > 5 * 1024 * 1024) {
            $response['message'] = 'File size must be less than 5MB.';
            echo json_encode($response);
            exit;
        }
        
        $newFileName = uniqid() . '.' . $fileExt;
        $uploadPath = $uploadDir . $newFileName;
        
        if (move_uploaded_file($_FILES['medicalReport']['tmp_name'], $uploadPath)) {
            $medicalReport = $newFileName;
        }
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO applicants (full_name, email, phone, dob, medical_condition, amount_needed, hospital, bank_details, medical_report, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())");
        
        $stmt->execute([$fullName, $email, $phone, $dob, $condition, $amount, $hospital, $bankDetails, $medicalReport]);
        
        $response['success'] = true;
        $response['message'] = 'Application submitted successfully! We will contact you soon.';
    } catch (PDOException $e) {
        $response['message'] = 'Database error. Please try again later.';
    }
} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);
