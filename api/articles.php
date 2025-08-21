<?php
require_once '../config/database_production.php';

$pdo = getDBConnection();

// Get request method and data
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        $section = $_GET['section'] ?? null;
        if ($section) {
            getArticlesBySection($pdo, $section);
        } else {
            getAllArticles($pdo);
        }
        break;
        
    case 'POST':
        createArticle($pdo, $input);
        break;
        
    case 'PUT':
        updateArticle($pdo, $input);
        break;
        
    case 'DELETE':
        $articleId = $_GET['id'] ?? null;
        if ($articleId) {
            deleteArticle($pdo, $articleId);
        } else {
            http_response_code(400);
            echo json_encode(['error' => 'Article ID required']);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getAllArticles($pdo) {
    try {
        $stmt = $pdo->prepare("
            SELECT id, title, content, author_name, author_email, section, parent_id, created_at, updated_at
            FROM articles 
            ORDER BY section, created_at DESC
        ");
        $stmt->execute();
        $articles = $stmt->fetchAll();
        
        // Organize articles by section and hierarchy
        $organized = [
            'professors' => [],
            'courses' => [],
            'blog' => [],
            'reviews' => []
        ];
        
        foreach ($articles as $article) {
            $article['date'] = $article['created_at'];
            unset($article['created_at'], $article['updated_at']);
            
            if ($article['parent_id']) {
                // This is a sub-article (for courses)
                continue; // We'll handle these in the section-specific function
            } else {
                $organized[$article['section']][] = $article;
            }
        }
        
        echo json_encode([
            'success' => true,
            'articles' => $organized
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function getArticlesBySection($pdo, $section) {
    $validSections = ['professors', 'courses', 'blog', 'reviews'];
    if (!in_array($section, $validSections)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid section']);
        return;
    }
    
    try {
        // Get main articles for the section
        $stmt = $pdo->prepare("
            SELECT id, title, content, author_name, author_email, section, parent_id, created_at
            FROM articles 
            WHERE section = ? AND parent_id IS NULL
            ORDER BY created_at DESC
        ");
        $stmt->execute([$section]);
        $articles = $stmt->fetchAll();
        
        // For courses, also get sub-articles
        if ($section === 'courses') {
            foreach ($articles as &$article) {
                $stmt = $pdo->prepare("
                    SELECT id, title, content, author_name, author_email, section, parent_id, created_at
                    FROM articles 
                    WHERE parent_id = ?
                    ORDER BY created_at ASC
                ");
                $stmt->execute([$article['id']]);
                $subArticles = $stmt->fetchAll();
                
                $article['subSections'] = array_map(function($sub) {
                    $sub['date'] = $sub['created_at'];
                    unset($sub['created_at']);
                    return $sub;
                }, $subArticles);
            }
        }
        
        // Format dates
        $articles = array_map(function($article) {
            $article['date'] = $article['created_at'];
            unset($article['created_at']);
            return $article;
        }, $articles);
        
        echo json_encode([
            'success' => true,
            'articles' => $articles
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function createArticle($pdo, $data) {
    $id = $data['id'] ?? generateId();
    $title = trim($data['title'] ?? '');
    $content = trim($data['content'] ?? '');
    $authorName = trim($data['author_name'] ?? '');
    $authorEmail = trim($data['author_email'] ?? '');
    $section = $data['section'] ?? '';
    $parentId = $data['parent_id'] ?? null;
    
    // Validate input
    if (empty($title) || empty($content) || empty($authorName) || empty($authorEmail) || empty($section)) {
        http_response_code(400);
        echo json_encode(['error' => 'All required fields must be filled']);
        return;
    }
    
    $validSections = ['professors', 'courses', 'blog', 'reviews'];
    if (!in_array($section, $validSections)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid section']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO articles (id, title, content, author_name, author_email, section, parent_id) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$id, $title, $content, $authorName, $authorEmail, $section, $parentId]);
        
        // Get the created article
        $stmt = $pdo->prepare("
            SELECT id, title, content, author_name, author_email, section, parent_id, created_at
            FROM articles 
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $article = $stmt->fetch();
        
        $article['date'] = $article['created_at'];
        unset($article['created_at']);
        
        echo json_encode([
            'success' => true,
            'article' => $article,
            'message' => 'Article created successfully'
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function updateArticle($pdo, $data) {
    $id = $data['id'] ?? '';
    $title = trim($data['title'] ?? '');
    $content = trim($data['content'] ?? '');
    
    if (empty($id) || empty($title) || empty($content)) {
        http_response_code(400);
        echo json_encode(['error' => 'ID, title, and content are required']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("
            UPDATE articles 
            SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        ");
        $stmt->execute([$title, $content, $id]);
        
        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Article not found']);
            return;
        }
        
        // Get the updated article
        $stmt = $pdo->prepare("
            SELECT id, title, content, author_name, author_email, section, parent_id, created_at
            FROM articles 
            WHERE id = ?
        ");
        $stmt->execute([$id]);
        $article = $stmt->fetch();
        
        $article['date'] = $article['created_at'];
        unset($article['created_at']);
        
        echo json_encode([
            'success' => true,
            'article' => $article,
            'message' => 'Article updated successfully'
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function deleteArticle($pdo, $id) {
    try {
        $stmt = $pdo->prepare("DELETE FROM articles WHERE id = ?");
        $stmt->execute([$id]);
        
        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(['error' => 'Article not found']);
            return;
        }
        
        echo json_encode([
            'success' => true,
            'message' => 'Article deleted successfully'
        ]);
        
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
}

function generateId() {
    return uniqid() . '_' . bin2hex(random_bytes(8));
}
?>
