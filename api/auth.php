<?php
require_once '../config/database_production.php';

$pdo = getDBConnection();

// Get request method and data
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'POST':
        $action = $input['action'] ?? '';
        
        if ($action === 'login') {
            handleLogin($pdo, $input);
        } elseif ($action === 'register') {
            handleRegister($pdo, $input);
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid action']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function handleLogin($pdo, $data) {
    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    // Validate HSE email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, '@edu.hse.ru')) {
        http_response_code(400);
        echo json_encode(['error' => 'Please use a valid HSE email address (xxx@edu.hse.ru)']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("SELECT id, name, email, password, role FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user && password_verify($password, $user['password'])) {
            // Remove password from response
            unset($user['password']);
            echo json_encode([
                'success' => true,
                'user' => $user,
                'message' => 'Login successful'
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid email or password']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function handleRegister($pdo, $data) {
    $name = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $role = $data['role'] ?? '';
    
    // Validate input
    if (empty($name) || empty($email) || empty($password) || empty($role)) {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        return;
    }
    
    // Validate HSE email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, '@edu.hse.ru')) {
        http_response_code(400);
        echo json_encode(['error' => 'Please use a valid HSE email address (xxx@edu.hse.ru)']);
        return;
    }
    
    // Validate role
    if (!in_array($role, ['student', 'staff'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid role selected']);
        return;
    }
    
    try {
        // Check if user already exists
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'User with this email already exists']);
            return;
        }
        
        // Hash password and insert user
        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
        $stmt->execute([$name, $email, $hashedPassword, $role]);
        
        // Get the created user
        $userId = $pdo->lastInsertId();
        $stmt = $pdo->prepare("SELECT id, name, email, role FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        
        echo json_encode([
            'success' => true,
            'user' => $user,
            'message' => 'Registration successful'
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
