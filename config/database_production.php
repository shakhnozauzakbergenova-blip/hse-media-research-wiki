<?php
// Production Database configuration for Heroku
// Supports both SQLite (development) and PostgreSQL (production)

// Check if we're on Heroku (has DATABASE_URL environment variable)
$isProduction = isset($_ENV['DATABASE_URL']) || getenv('DATABASE_URL');

if ($isProduction) {
    // Production: Use Heroku PostgreSQL
    $databaseUrl = parse_url(getenv('DATABASE_URL'));
    
    define('DB_HOST', $databaseUrl['host']);
    define('DB_NAME', ltrim($databaseUrl['path'], '/'));
    define('DB_USER', $databaseUrl['user']);
    define('DB_PASS', $databaseUrl['pass']);
    define('DB_PORT', $databaseUrl['port']);
    define('DB_TYPE', 'pgsql');
} else {
    // Development: Use SQLite
    define('DB_TYPE', 'sqlite');
    define('DB_PATH', __DIR__ . '/../data/hse_wiki.db');
}

// Create database connection
function getDBConnection() {
    try {
        if (defined('DB_TYPE') && DB_TYPE === 'sqlite') {
            // SQLite for development
            $dataDir = dirname(DB_PATH);
            if (!file_exists($dataDir)) {
                mkdir($dataDir, 0755, true);
            }
            
            $pdo = new PDO("sqlite:" . DB_PATH);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            
            createSQLiteTables($pdo);
        } else {
            // PostgreSQL for production
            $dsn = sprintf(
                "pgsql:host=%s;port=%d;dbname=%s;sslmode=require",
                DB_HOST,
                DB_PORT,
                DB_NAME
            );
            
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
            
            createPostgreSQLTables($pdo);
        }
        
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
        exit;
    }
}

function createSQLiteTables($pdo) {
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
    
    insertSampleData($pdo);
}

function createPostgreSQLTables($pdo) {
    // Users table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(10) NOT NULL CHECK(role IN ('student', 'staff')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    // Articles table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS articles (
            id VARCHAR(50) PRIMARY KEY,
            title VARCHAR(500) NOT NULL,
            content TEXT NOT NULL,
            author_name VARCHAR(255) NOT NULL,
            author_email VARCHAR(255) NOT NULL,
            section VARCHAR(20) NOT NULL CHECK(section IN ('professors', 'courses', 'blog', 'reviews')),
            parent_id VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (parent_id) REFERENCES articles(id) ON DELETE CASCADE
        )
    ");
    
    // Forum messages table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS forum_messages (
            id SERIAL PRIMARY KEY,
            content TEXT NOT NULL,
            author_name VARCHAR(255) NOT NULL,
            author_email VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
    
    insertSampleData($pdo);
}

function insertSampleData($pdo) {
    // Check if data already exists
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
    $userCount = $stmt->fetch()['count'];
    
    if ($userCount == 0) {
        // Insert sample users
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
        $stmt->execute(['HSE Student', 'student@edu.hse.ru', password_hash('password123', PASSWORD_DEFAULT), 'student']);
        $stmt->execute(['HSE Faculty', 'staff@edu.hse.ru', password_hash('password123', PASSWORD_DEFAULT), 'staff']);
        
        // Insert sample articles
        $stmt = $pdo->prepare("INSERT INTO articles (id, title, content, author_name, author_email, section) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            'welcome_blog', 
            'Welcome to HSE Contemporary Media Research Wiki', 
            'Welcome to our collaborative platform! This wiki serves as a comprehensive resource for the Contemporary Media Research program at the Higher School of Economics. Here, students and faculty can share knowledge, collaborate on research, and build a community around media studies.\n\nOur program focuses on:\n- Digital media and communication\n- Contemporary journalism practices\n- Media theory and criticism\n- Research methodologies\n- Industry trends and analysis\n\nFeel free to explore all sections and contribute your knowledge!', 
            'HSE Faculty', 
            'staff@edu.hse.ru', 
            'blog'
        ]);
        
        $stmt->execute([
            'program_overview', 
            'Contemporary Media Research Program Overview', 
            'The Contemporary Media Research program at HSE is an innovative English-language program designed to prepare students for careers in the rapidly evolving media landscape.\n\n**Program Highlights:**\n- Interdisciplinary approach combining theory and practice\n- Focus on digital media and emerging technologies\n- Research-oriented curriculum\n- International faculty and guest lecturers\n- Industry partnerships and internship opportunities\n\n**Career Prospects:**\n- Media analyst\n- Digital content strategist\n- Research coordinator\n- Media consultant\n- Academic researcher\n\nThis program equips students with both theoretical knowledge and practical skills needed in today\'s media industry.', 
            'HSE Faculty', 
            'staff@edu.hse.ru', 
            'professors'
        ]);
        
        // Insert sample forum messages
        $stmt = $pdo->prepare("INSERT INTO forum_messages (content, author_name, author_email) VALUES (?, ?, ?)");
        $stmt->execute([
            'Welcome to the HSE Contemporary Media Research forum! This is a space for students and faculty to discuss program-related topics, share resources, and collaborate on projects. Feel free to introduce yourself and ask questions!', 
            'HSE Faculty', 
            'staff@edu.hse.ru'
        ]);
        
        $stmt->execute([
            'Hello everyone! Excited to be part of this community. Looking forward to learning and sharing insights about contemporary media research!', 
            'HSE Student', 
            'student@edu.hse.ru'
        ]);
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
