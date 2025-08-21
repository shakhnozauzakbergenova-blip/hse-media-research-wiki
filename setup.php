<?php
// HSE Wiki Setup Script
// Run this file to check if your server environment is ready

echo "<!DOCTYPE html>";
echo "<html lang='en'>";
echo "<head>";
echo "<meta charset='UTF-8'>";
echo "<meta name='viewport' content='width=device-width, initial-scale=1.0'>";
echo "<title>HSE Wiki Setup</title>";
echo "<style>";
echo "body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }";
echo ".success { color: #06D6A0; font-weight: bold; }";
echo ".error { color: #EF476F; font-weight: bold; }";
echo ".warning { color: #FFD166; font-weight: bold; }";
echo ".code { background: #f4f4f4; padding: 15px; border-radius: 5px; margin: 10px 0; }";
echo "</style>";
echo "</head>";
echo "<body>";

echo "<h1>HSE Contemporary Media Research Wiki - Setup</h1>";

// Check PHP version
echo "<h2>1. PHP Version Check</h2>";
$phpVersion = phpversion();
if (version_compare($phpVersion, '7.4.0', '>=')) {
    echo "<span class='success'>✓ PHP $phpVersion (Compatible)</span>";
} else {
    echo "<span class='error'>✗ PHP $phpVersion (Requires PHP 7.4 or higher)</span>";
}

// Check PDO extension
echo "<h2>2. Database Extension Check</h2>";
if (extension_loaded('pdo') && extension_loaded('pdo_mysql')) {
    echo "<span class='success'>✓ PDO and PDO_MySQL extensions are available</span>";
} else {
    echo "<span class='error'>✗ PDO or PDO_MySQL extension is missing</span>";
    echo "<p>Please install the PDO MySQL extension for PHP.</p>";
}

// Database connection test
echo "<h2>3. Database Connection Test</h2>";
echo "<p>Update the database configuration in <code>config/database.php</code> and refresh this page to test the connection.</p>";

// Check if config file exists
if (file_exists('config/database.php')) {
    try {
        require_once 'config/database.php';
        $pdo = getDBConnection();
        echo "<span class='success'>✓ Database connection successful</span>";
        
        // Check if database schema exists
        echo "<h2>4. Database Schema Check</h2>";
        $tables = ['users', 'articles', 'forum_messages'];
        $existingTables = [];
        
        foreach ($tables as $table) {
            $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
            if ($stmt->rowCount() > 0) {
                $existingTables[] = $table;
                echo "<span class='success'>✓ Table '$table' exists</span><br>";
            } else {
                echo "<span class='error'>✗ Table '$table' missing</span><br>";
            }
        }
        
        if (count($existingTables) < count($tables)) {
            echo "<h3>Database Setup Required</h3>";
            echo "<p>Please run the SQL commands from <code>database.sql</code> to create the missing tables:</p>";
            echo "<div class='code'>";
            echo "mysql -u your_username -p your_database_name < database.sql";
            echo "</div>";
        } else {
            echo "<h3><span class='success'>✓ Database is ready!</span></h3>";
        }
        
    } catch (Exception $e) {
        echo "<span class='error'>✗ Database connection failed: " . $e->getMessage() . "</span>";
        echo "<p>Please check your database configuration in <code>config/database.php</code></p>";
    }
} else {
    echo "<span class='warning'>! Configuration file not found</span>";
    echo "<p>Please ensure <code>config/database.php</code> exists and is properly configured.</p>";
}

// API endpoints check
echo "<h2>5. API Endpoints Check</h2>";
$apiFiles = ['api/auth.php', 'api/articles.php', 'api/forum.php'];
foreach ($apiFiles as $file) {
    if (file_exists($file)) {
        echo "<span class='success'>✓ $file exists</span><br>";
    } else {
        echo "<span class='error'>✗ $file missing</span><br>";
    }
}

// CORS and security notes
echo "<h2>6. Important Notes</h2>";
echo "<div class='warning'>";
echo "<h3>Security Reminders:</h3>";
echo "<ul>";
echo "<li>Change default database credentials in production</li>";
echo "<li>Use HTTPS in production environment</li>";
echo "<li>Consider implementing rate limiting for API endpoints</li>";
echo "<li>Review and strengthen input validation as needed</li>";
echo "</ul>";
echo "</div>";

echo "<h3>Next Steps:</h3>";
echo "<ol>";
echo "<li>Ensure all checks above are passing</li>";
echo "<li>If database tables are missing, run the SQL from <code>database.sql</code></li>";
echo "<li>Open <code>index.html</code> in your browser</li>";
echo "<li>Register a new account with an HSE email address</li>";
echo "<li>Start creating content!</li>";
echo "</ol>";

echo "<p><strong>Having issues?</strong> Check the browser console for error messages and ensure your web server supports PHP and MySQL.</p>";

echo "</body>";
echo "</html>";
?>
