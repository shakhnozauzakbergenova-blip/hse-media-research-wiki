# HSE Contemporary Media Research Wiki - Installation Guide

This guide will help you set up the collaborative wiki with real-time synchronization across multiple devices and users.

## 🚀 Quick Start

### Prerequisites
- Web server with PHP 7.4+ support (Apache, Nginx, or local development server)
- MySQL 5.7+ or MariaDB 10.2+
- PHP PDO MySQL extension

### Installation Steps

#### 1. Download and Extract Files
```bash
# Extract all files to your web server directory
# For XAMPP: htdocs/hse-wiki/
# For MAMP: htdocs/hse-wiki/
# For Apache: /var/www/html/hse-wiki/
```

#### 2. Database Setup

**Create Database:**
```sql
CREATE DATABASE hse_wiki CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Import Schema:**
```bash
# Using command line
mysql -u your_username -p hse_wiki < database.sql

# Or using phpMyAdmin
# Import the database.sql file through the web interface
```

#### 3. Configure Database Connection

Edit `config/database.php`:
```php
define('DB_HOST', 'localhost');     // Your MySQL host
define('DB_NAME', 'hse_wiki');      // Your database name
define('DB_USER', 'your_username'); // Your MySQL username
define('DB_PASS', 'your_password'); // Your MySQL password
```

#### 4. Test Installation

Visit `http://your-domain/setup.php` to verify everything is working:
- ✓ PHP version compatibility
- ✓ Required extensions
- ✓ Database connection
- ✓ API endpoints
- ✓ Database schema

#### 5. Start Using the Wiki

1. Open `index.html` in your browser
2. Register with an HSE email (xxx@edu.hse.ru)
3. Start creating content!

---

## 🔧 Detailed Setup Instructions

### For XAMPP (Windows/Mac/Linux)

1. **Install XAMPP**
   - Download from [https://www.apachefriends.org/](https://www.apachefriends.org/)
   - Install and start Apache and MySQL services

2. **Setup Database**
   ```bash
   # Open XAMPP control panel
   # Click "Admin" next to MySQL to open phpMyAdmin
   # Create new database: hse_wiki
   # Import database.sql file
   ```

3. **Configure Application**
   ```bash
   # Place files in: XAMPP/htdocs/hse-wiki/
   # Edit config/database.php with your MySQL credentials
   # Default XAMPP MySQL: user='root', password=''
   ```

4. **Access Application**
   ```
   http://localhost/hse-wiki/setup.php  # Test setup
   http://localhost/hse-wiki/           # Main application
   ```

### For MAMP (Mac)

1. **Install MAMP**
   - Download from [https://www.mamp.info/](https://www.mamp.info/)
   - Start servers

2. **Database Setup**
   ```bash
   # Access phpMyAdmin at http://localhost:8888/phpMyAdmin/
   # Create database: hse_wiki
   # Import database.sql
   ```

3. **Application Setup**
   ```bash
   # Place files in: MAMP/htdocs/hse-wiki/
   # Update config/database.php
   # Default MAMP MySQL: user='root', password='root'
   ```

### For Linux Server

1. **Install LAMP Stack**
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install apache2 mysql-server php php-mysql php-pdo

   # CentOS/RHEL
   sudo yum install httpd mariadb-server php php-mysql php-pdo
   ```

2. **Configure MySQL**
   ```bash
   sudo mysql_secure_installation
   mysql -u root -p
   CREATE DATABASE hse_wiki CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'hse_user'@'localhost' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON hse_wiki.* TO 'hse_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

3. **Setup Application**
   ```bash
   # Place files in /var/www/html/hse-wiki/
   sudo chown -R www-data:www-data /var/www/html/hse-wiki/
   sudo chmod -R 755 /var/www/html/hse-wiki/
   ```

---

## 🔑 User Registration & Authentication

### Email Validation
- Only HSE email addresses are accepted: `xxx@edu.hse.ru`
- Two user roles: `student` and `staff`
- Passwords are hashed using PHP's `password_hash()`

### Test Accounts
The database includes these test accounts:
- **Student**: `student@edu.hse.ru` / `password123`
- **Staff**: `staff@edu.hse.ru` / `password123`

---

## 🌐 Real-Time Synchronization

### How It Works
- **Forum Messages**: Sync every 3 seconds when forum is open
- **Articles**: Sync every 10 seconds
- **Data Storage**: All data stored in MySQL database
- **Cross-Device**: Changes appear on all devices automatically

### API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth.php` | POST | User login/registration |
| `/api/forum.php` | GET/POST | Forum messages |
| `/api/articles.php` | GET/POST/PUT/DELETE | Article management |

---

## 🛠️ Troubleshooting

### Common Issues

**"Connection error" messages:**
```bash
# Check if web server is running
# Verify database connection in config/database.php
# Ensure API files have proper permissions
```

**Database connection fails:**
```bash
# Verify MySQL is running
# Check database credentials
# Ensure hse_wiki database exists
```

**Forum messages not syncing:**
```bash
# Check browser console for JavaScript errors
# Verify API endpoints are accessible
# Test with setup.php
```

**Articles not saving:**
```bash
# Ensure user is logged in
# Check user permissions (students/staff only)
# Verify database tables exist
```

### Browser Console Debugging

Open browser developer tools (F12) and check the Console tab for error messages:
- Network errors indicate server connectivity issues
- 404 errors suggest missing API files
- 500 errors indicate server-side PHP errors

### Server Logs

Check your web server error logs:
```bash
# Apache
tail -f /var/log/apache2/error.log

# Nginx
tail -f /var/log/nginx/error.log

# XAMPP
Check xampp/apache/logs/error.log
```

---

## 🔒 Security Considerations

### Production Deployment

1. **Database Security**
   - Use strong, unique passwords
   - Create dedicated database user with minimal privileges
   - Enable SSL for database connections

2. **Web Server Security**
   - Use HTTPS in production
   - Implement rate limiting
   - Keep PHP and server software updated

3. **Application Security**
   - Review input validation
   - Implement CSRF protection
   - Add logging for security events

### File Permissions
```bash
# Recommended permissions
find . -type f -exec chmod 644 {} \;
find . -type d -exec chmod 755 {} \;
chmod 600 config/database.php  # Protect database config
```

---

## 🚀 Advanced Configuration

### Custom Domain Setup
1. Point domain to your server
2. Configure virtual host
3. Update API_BASE in script.js if needed
4. Setup SSL certificate

### Performance Optimization
- Enable PHP OPcache
- Use database connection pooling
- Implement Redis for session storage
- Add CDN for static assets

### Backup Strategy
```bash
# Database backup
mysqldump -u username -p hse_wiki > hse_wiki_backup.sql

# File backup
tar -czf hse_wiki_files.tar.gz /path/to/hse-wiki/
```

---

## 📝 Need Help?

1. **Check setup.php** - Verify all components are working
2. **Browser Console** - Look for JavaScript errors
3. **Server Logs** - Check PHP and web server error logs
4. **Test API** - Use tools like Postman to test endpoints
5. **Database** - Verify tables and data exist

For additional support, check the README.md file for usage instructions and feature documentation.
