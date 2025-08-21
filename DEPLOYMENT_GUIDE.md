# 🌍 HSE Wiki - Public Deployment Guide

This guide will help you deploy your HSE Contemporary Media Research Wiki to the internet so **anyone can access it**.

## 🚀 Quick Deployment to Heroku (Free)

### Prerequisites
1. **Git** installed on your computer
2. **Heroku account** (free) - Sign up at https://heroku.com
3. **Heroku CLI** installed - Download from https://devcenter.heroku.com/articles/heroku-cli

### Step 1: Setup Git Repository

```bash
# Navigate to your wiki directory
cd /Users/admin/HSE_Media_Wiki

# Initialize git repository
git init

# Add all files
git add .

# Make initial commit
git commit -m "Initial HSE Contemporary Media Research Wiki"
```

### Step 2: Login to Heroku

```bash
# Login to your Heroku account
heroku login
```

### Step 3: Create Heroku App

```bash
# Create a new Heroku app (replace 'hse-media-wiki' with your preferred name)
heroku create hse-media-wiki

# Add PostgreSQL database (free tier)
heroku addons:create heroku-postgresql:mini
```

### Step 4: Deploy to Heroku

```bash
# Deploy your code
git push heroku main

# Open your live website
heroku open
```

## 🌐 Your Public URLs

After deployment, your wiki will be available at:
- **Main URL:** `https://hse-media-wiki.herokuapp.com`
- **Forum:** `https://hse-media-wiki.herokuapp.com/index.html`
- **API:** `https://hse-media-wiki.herokuapp.com/api/`

## 🔧 Configuration

### Environment Variables (Automatic)
Heroku automatically provides:
- `DATABASE_URL` - PostgreSQL connection string
- The app automatically detects production environment

### Custom Domain (Optional)
To use a custom domain like `hse-media-research.com`:

```bash
# Add custom domain
heroku domains:add hse-media-research.com

# Configure DNS
# Point CNAME record: www.hse-media-research.com → hse-media-wiki.herokuapp.com
```

## 🎯 Testing Your Deployment

### 1. Check Database Connection
Visit: `https://your-app-name.herokuapp.com/test_sqlite.php`

### 2. Test User Registration
- Go to your main URL
- Click "Register"
- Use an HSE email format: `yourname@edu.hse.ru`

### 3. Test Forum
- Login and go to Forum section
- Post a message
- Open in another browser/device - should see the same message

## 🔒 Security Features

### Automatic HTTPS
- Heroku provides free SSL certificates
- All traffic is automatically encrypted

### Environment-based Configuration
- Database credentials stored securely
- No sensitive data in code

### CORS Headers
- Configured for cross-origin requests
- API accessible from any domain

## 📊 Monitoring and Maintenance

### View Logs
```bash
heroku logs --tail
```

### Database Management
```bash
# Connect to database
heroku pg:psql

# View database info
heroku pg:info
```

### Scaling (if needed)
```bash
# Scale to more dynos (paid feature)
heroku ps:scale web=2
```

## 🎓 For HSE Program Use

### Student Access
Students can access from anywhere:
- Dormitories
- Campus
- Home
- Mobile devices
- Any country

### Faculty Management
- Admin can monitor usage via Heroku dashboard
- Database backups automatically created
- 99.99% uptime guarantee

### Collaboration Features
- Real-time updates across all devices
- Simultaneous editing support
- Global accessibility

## 💰 Cost Breakdown

### Free Tier (Perfect for Academic Use)
- **Hosting:** Free (550 hours/month)
- **Database:** Free (10,000 rows)
- **SSL Certificate:** Free
- **Automatic Backups:** Included

### Paid Options (If Needed)
- **Custom Domain:** Free (just DNS configuration)
- **More Database Space:** $9/month
- **Always-on Hosting:** $7/month

## 🆘 Troubleshooting

### Common Issues

**1. Database Connection Error**
```bash
# Check if PostgreSQL addon is attached
heroku addons

# View database URL
heroku config:get DATABASE_URL
```

**2. 503 Service Unavailable**
```bash
# Check application logs
heroku logs --tail

# Restart application
heroku restart
```

**3. Changes Not Appearing**
```bash
# Ensure you've committed and pushed changes
git add .
git commit -m "Update description"
git push heroku main
```

## 🎉 Success Checklist

After deployment, verify:
- [ ] Main page loads at your Heroku URL
- [ ] User registration works with HSE emails
- [ ] Forum messages sync across devices
- [ ] Articles can be created and edited
- [ ] All sections function properly
- [ ] Database persists data between sessions

## 📱 Mobile Compatibility

Your wiki is fully responsive and works on:
- Desktop computers
- Tablets
- Smartphones
- Any modern web browser

## 🌟 Advanced Features

### Analytics (Optional)
Add Google Analytics to track usage:
1. Get tracking code from Google Analytics
2. Add to `index.html` header
3. Monitor student engagement

### Backup Strategy
Heroku automatically backs up your database, but you can also:
```bash
# Manual backup
heroku pg:backups:capture

# Download backup
heroku pg:backups:download
```

---

**🎓 Your HSE Contemporary Media Research Wiki is now accessible to students worldwide!**

Share the URL with your students and start building your collaborative knowledge base.
