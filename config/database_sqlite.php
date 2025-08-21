<?php
// SQLite Database configuration (No MySQL required)
define('DB_TYPE', 'sqlite');
define('DB_PATH', __DIR__ . '/../data/hse_wiki.db');

// Create database connection
function getDBConnection() {
    try {
        // Create data directory if it doesn't exist
        $dataDir = dirname(DB_PATH);
        if (!file_exists($dataDir)) {
            mkdir($dataDir, 0755, true);
        }
        
        $pdo = new PDO("sqlite:" . DB_PATH);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        
        // Create tables if they don't exist
        createTables($pdo);
        
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
        exit;
    }
}

function createTables($pdo) {
    // Users table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('student', 'staff')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    // Articles table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS articles (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            author_name TEXT NOT NULL,
            author_email TEXT NOT NULL,
            section TEXT NOT NULL CHECK(section IN ('professors', 'courses', 'blog', 'reviews')),
            parent_id TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (parent_id) REFERENCES articles(id) ON DELETE CASCADE
        )
    ");
    
    // Forum messages table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS forum_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            author_name TEXT NOT NULL,
            author_email TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    // Insert sample data if tables are empty
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
    $userCount = $stmt->fetch()['count'];
    
    if ($userCount == 0) {
        // Insert sample users
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
        $stmt->execute(['Test Student', 'student@edu.hse.ru', password_hash('password123', PASSWORD_DEFAULT), 'student']);
        $stmt->execute(['Test Staff', 'staff@edu.hse.ru', password_hash('password123', PASSWORD_DEFAULT), 'staff']);
        
        // Insert sample articles
        $stmt = $pdo->prepare("INSERT INTO articles (id, title, content, author_name, author_email, section) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute(['sample1', 'Welcome to HSE Contemporary Media Research', 'This is a sample article about our program. The Contemporary Media Research program offers cutting-edge courses in digital media, journalism, and communications research.', 'Test Staff', 'staff@edu.hse.ru', 'blog']);
        $stmt->execute(['sample2', 'Dr. John Smith - Media Theory Professor', 'Dr. John Smith is a leading expert in media theory and digital communications. He has published extensively on the impact of social media on contemporary journalism.', 'Test Staff', 'staff@edu.hse.ru', 'professors']);
        
        // Insert sample forum messages
        $stmt = $pdo->prepare("INSERT INTO forum_messages (content, author_name, author_email) VALUES (?, ?, ?)");
        $stmt->execute(['Welcome to the HSE Contemporary Media Research forum! Feel free to ask questions and share your thoughts.', 'Test Staff', 'staff@edu.hse.ru']);
        $stmt->execute(['Looking forward to collaborating with everyone this semester!', 'Test Student', 'student@edu.hse.ru']);
    }
}

// CORS headers for frontend access
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
?>
