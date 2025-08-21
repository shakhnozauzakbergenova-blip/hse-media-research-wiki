# Quick Setup Guide - Fix Connection Error

## The Problem
You're getting "connection error" because PHP is not installed/running on your system. The wiki now requires a web server with PHP and MySQL to handle real-time collaboration.

## 🚀 Quick Solution: Install XAMPP

### Step 1: Download and Install XAMPP
1. **Download XAMPP** from: https://www.apachefriends.org/download.html
2. **Choose the Mac version** (you're on macOS)
3. **Install XAMPP** - follow the installer instructions
4. **Launch XAMPP** - you'll see the control panel

### Step 2: Start Services
1. **Open XAMPP Control Panel**
2. **Start Apache** (click Start button next to Apache)
3. **Start MySQL** (click Start button next to MySQL)
4. Both should show green "Running" status

### Step 3: Move Wiki Files
1. **Find XAMPP folder**: Usually `/Applications/XAMPP/htdocs/`
2. **Create folder**: Make a new folder called `hse-wiki` inside htdocs
3. **Copy all files**: Move all HSE_Media_Wiki files to `/Applications/XAMPP/htdocs/hse-wiki/`

### Step 4: Setup Database
1. **Open phpMyAdmin**: Go to http://localhost/phpmyadmin in your browser
2. **Create database**: Click "New" and create database named `hse_wiki`
3. **Import schema**: Click on `hse_wiki` database, then "Import" tab
4. **Upload file**: Select `database.sql` from your files and click "Go"

### Step 5: Configure Database Connection
1. **Edit config file**: Open `/Applications/XAMPP/htdocs/hse-wiki/config/database.php`
2. **Update settings**:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'hse_wiki');
   define('DB_USER', 'root');        // Default XAMPP MySQL user
   define('DB_PASS', '');            // Default XAMPP MySQL password (empty)
   ```

### Step 6: Test Everything
1. **Test setup**: Go to http://localhost/hse-wiki/setup.php
2. **Verify all checks pass** (should show green checkmarks)
3. **Open the wiki**: Go to http://localhost/hse-wiki/
4. **Register and test**: Create account and test forum/articles

---

## 🔄 Alternative: Use Built-in PHP Server (For Development)

If you want to install PHP separately:

### Install PHP via Homebrew
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install PHP and MySQL
brew install php mysql

# Start MySQL
brew services start mysql

# Create database
mysql -u root -p
CREATE DATABASE hse_wiki;
exit
```

### Run Development Server
```bash
# Navigate to your wiki folder
cd /Users/admin/HSE_Media_Wiki

# Start PHP development server
php -S localhost:8000

# In another terminal, import database
mysql -u root -p hse_wiki < database.sql
```

Then access via: http://localhost:8000

---

## 🚨 Important Notes

### Why This Happened
- The original wiki used only browser localStorage (no server needed)
- The new collaborative version requires PHP + MySQL for real-time sync
- Without a web server, the JavaScript cannot reach the PHP API endpoints

### What the Error Means
```javascript
// This fails without a web server:
fetch(`${API_BASE}/auth.php`, { ... })
```
- Browser tries to load: `file:///api/auth.php` (doesn't exist)
- Should load: `http://localhost/hse-wiki/api/auth.php` (via web server)

### After Setup Works
- ✅ Real-time forum messaging across devices
- ✅ Collaborative article editing
- ✅ True multi-user experience
- ✅ Data persistence across devices

---

## 📞 Need Help?

1. **XAMPP not starting?** - Check for port conflicts (port 80/3306 in use)
2. **Database import fails?** - Ensure MySQL is running first
3. **Still getting errors?** - Check browser console (F12) for specific error messages
4. **phpMyAdmin not loading?** - Ensure Apache is running in XAMPP

**Next Steps**: Once you have XAMPP running, the wiki will work perfectly with real-time collaboration!
