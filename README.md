# HSE Contemporary Media Research - Wiki Website

A comprehensive wiki platform for the Higher School of Economics' Contemporary Media Research program.

## Features

### 🏠 Homepage
- **Centered AI Assistant**: Ask questions about the program, professors, and courses
- **Navigation Sidebar**: Access all sections from the right side

### 👨‍🏫 Professors Section
- Create and edit professor profiles
- Wikipedia-style article editing
- Only students and staff can contribute

### 📚 Courses Section
- Hierarchical structure: Courses → Subsections → Sub-subsections
- "Main topics" organization for course content
- Detailed course information and syllabi

### 🤖 Built-in AI Assistant
- 24/7 availability for all users (including guests)
- Trained on program data
- Interactive chat interface

### 📰 Blog Section
- Program news and announcements
- Article creation by students and staff
- Chronological organization

### ⭐ Reviews Section
- Student feedback on courses and professors
- Only HSE students and staff can contribute
- Personal experiences and recommendations

### 💬 Forum
- Real-time discussion platform
- Open to all users (including guests)
- Live chat functionality

## User Authentication

### Account Types
- **Students**: xxx@edu.hse.ru email format
- **Staff**: xxx@edu.hse.ru email format
- **Guests**: Read-only access to content and AI

### Permissions
- **Reading & AI**: Available to everyone
- **Article Writing**: Students and staff only
- **Reviews**: HSE students and staff only
- **Forum**: All users including guests

## Color Palette

- **Primary Yellow**: #FFD166 (Accents and highlights)
- **Base White**: #FFFFFF (Background)
- **Companion Blue**: #073B4C (Text and headers)
- **Accent Pink**: #EF476F (Section buttons)
- **Accent Turquoise**: #06D6A0 (Action buttons)

## Getting Started

### Quick Installation
1. **Download all files** to your web server directory
2. **Setup database** - Import `database.sql` into MySQL
3. **Configure** - Edit `config/database.php` with your database credentials
4. **Test setup** - Visit `setup.php` to verify installation
5. **Start using** - Open `index.html` and register with HSE email

📖 **Detailed Instructions**: See [INSTALLATION.md](INSTALLATION.md) for complete setup guide

### First Use
1. Register with an HSE email address (xxx@edu.hse.ru)
2. Choose your role (Student or Staff)
3. Start contributing to the wiki!

### Article Editing Guidelines
The platform follows Wikipedia editing principles:
- Use clear, encyclopedic language
- Provide reliable sources when possible
- Maintain neutral point of view
- Structure content with headings and sections
- Use proper formatting (bold, italic, lists, links)

## Technical Details

### Browser Compatibility
- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

### Data Storage
- **Real-time MySQL database** for centralized data storage
- **Cross-device synchronization** - see changes instantly on all devices
- **Multi-user collaboration** - multiple users can contribute simultaneously
- **Persistent data** - survives browser sessions and computer restarts

### Responsive Design
- Mobile-friendly interface
- Adaptive layout for all screen sizes
- Touch-optimized controls

## File Structure

```
HSE_Media_Wiki/
├── index.html              # Main webpage
├── styles.css              # Styling and layout
├── script.js               # Interactive functionality (now with real-time sync)
├── database.sql            # Database schema and sample data
├── setup.php               # Installation verification tool
├── config/
│   └── database.php        # Database configuration
├── api/
│   ├── auth.php           # User authentication endpoints
│   ├── articles.php       # Article management endpoints
│   └── forum.php          # Forum message endpoints
├── README.md              # This documentation
└── INSTALLATION.md        # Detailed setup instructions
```

## Features Overview

### Article Management
- Create, edit, and view articles
- Rich text formatting toolbar
- Author attribution and timestamps
- Edit permissions based on user role

### Course Structure
- **Courses**: Top-level course categories
- **Subsections**: Course subdivisions
- **Sub-subsections**: Detailed topic areas ("Main topics")

### AI Integration
- Context-aware responses about the program
- Instant answers to common questions
- Simulated conversation interface

### Forum System
- Real-time message posting
- User identification for registered users
- Guest participation allowed
- Message persistence

## Usage Tips

### For Students
1. Register with your HSE email
2. Explore existing content before creating new articles
3. Use the AI assistant for quick information
4. Participate in forum discussions
5. Leave reviews for courses you've taken

### For Staff
1. Create comprehensive professor profiles
2. Maintain up-to-date course information
3. Post program news in the blog section
4. Monitor and moderate content quality

### For Guests
1. Browse all content freely
2. Use the AI assistant for information
3. Participate in forum discussions
4. Consider registering for full access

## Best Practices

### Content Creation
- Write clear, informative titles
- Use proper grammar and spelling
- Include relevant details and examples
- Format content for easy reading
- Update information regularly

### Community Guidelines
- Be respectful in all interactions
- Provide constructive feedback
- Fact-check information before posting
- Report inappropriate content
- Help maintain content quality

## Support

For technical issues or questions about the platform:
1. Use the AI assistant for quick help
2. Post questions in the forum
3. Contact program administrators
4. Refer to this documentation

## Future Enhancements

Potential improvements for future versions:
- Image upload functionality
- Advanced search capabilities
- Email notifications
- Content versioning
- Export/import features
- Integration with HSE systems

---

**Note**: This is a demo implementation. For production use, consider implementing:
- Server-side authentication
- Database storage
- Real AI integration
- Security measures
- Backup systems
