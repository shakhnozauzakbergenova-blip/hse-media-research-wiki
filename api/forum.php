<?php
require_once '../config/database_production.php';

$pdo = getDBConnection();

// Get request method and data
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        getMessages($pdo);
        break;
        
    case 'POST':
        addMessage($pdo, $input);
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getMessages($pdo) {
    try {
        $stmt = $pdo->prepare("
            SELECT id, content, author_name, author_email, created_at 
            FROM forum_messages 
            ORDER BY created_at ASC
        ");
        $stmt->execute();
        $messages = $stmt->fetchAll();
        
        // Format timestamps for frontend
        foreach ($messages as &$message) {
            $message['timestamp'] = $message['created_at'];
            unset($message['created_at']);
        }
        
        echo json_encode([
            'success' => true,
            'messages' => $messages
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function addMessage($pdo, $data) {
    $content = trim($data['content'] ?? '');
    $authorName = trim($data['author_name'] ?? 'Guest');
    $authorEmail = $data['author_email'] ?? null;
    
    if (empty($content)) {
        http_response_code(400);
        echo json_encode(['error' => 'Message content is required']);
        return;
    }
    
    // Validate content length
    if (strlen($content) > 2000) {
        http_response_code(400);
        echo json_encode(['error' => 'Message too long (maximum 2000 characters)']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO forum_messages (content, author_name, author_email) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$content, $authorName, $authorEmail]);
        
        // Get the created message
        $messageId = $pdo->lastInsertId();
        $stmt = $pdo->prepare("
            SELECT id, content, author_name, author_email, created_at 
            FROM forum_messages 
            WHERE id = ?
        ");
        $stmt->execute([$messageId]);
        $message = $stmt->fetch();
        
        // Format timestamp for frontend
        $message['timestamp'] = $message['created_at'];
        unset($message['created_at']);
        
        echo json_encode([
            'success' => true,
            'message' => $message,
            'message_text' => 'Message posted successfully'
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}
?>
