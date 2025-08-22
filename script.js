// FALLBACK VERSION - Works without server (localStorage only)
// This is a temporary solution until you set up XAMPP
// Replace script.js with this file if you want to test basic functionality

// Global state management
let currentUser = null;
let articles = JSON.parse(localStorage.getItem('wikiArticles')) || {};
let forumMessages = JSON.parse(localStorage.getItem('forumMessages')) || [];
let currentSection = null;
let currentParentSection = null;
let editingArticleId = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadStoredData();
    initializeCusdis();
});

// Initialize application
function initializeApp() {
    // Check if user is logged in
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateAuthUI();
    }
    
    // Initialize sections
    if (!articles.professors) articles.professors = [];
    if (!articles.courses) articles.courses = [];
    if (!articles.blog) articles.blog = [];
    if (!articles.reviews) articles.reviews = [];
    
    renderAllSections();
    
    // Show warning about fallback mode
    showNotification('⚠️ FALLBACK MODE: Using localStorage. Install XAMPP for real-time collaboration!');
}

// Setup event listeners
function setupEventListeners() {
    // Authentication
    document.getElementById('login-btn').addEventListener('click', () => showModal('login-modal'));
    document.getElementById('register-btn').addEventListener('click', () => showModal('register-modal'));
    document.getElementById('logout-btn').addEventListener('click', logout);
    
    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('article-form').addEventListener('submit', handleArticleSubmit);
    document.getElementById('course-subsection-form').addEventListener('submit', handleCourseSubsection);
    
    // AI Chat
    document.getElementById('send-btn').addEventListener('click', handleAIChat);
    document.getElementById('chat-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAIChat();
        }
    });
    
    // Forum
    document.getElementById('forum-send-btn').addEventListener('click', handleForumMessage);
    document.getElementById('forum-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleForumMessage();
        }
    });
    
    // Add section buttons
    document.querySelectorAll('.add-section-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            openEditor(section);
        });
    });
    
    // Modal close buttons
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Authentication functions (localStorage version)
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    // Validate HSE email format
    if (!email.endsWith('@edu.hse.ru')) {
        alert('Please use a valid HSE email address (xxx@edu.hse.ru)');
        return;
    }
    
    // Simple authentication simulation
    const users = JSON.parse(localStorage.getItem('registeredUsers')) || {};
    if (users[email] && users[email].password === password) {
        currentUser = users[email];
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateAuthUI();
        hideModal('login-modal');
        showNotification('Welcome back, ' + currentUser.name + '! (Fallback mode - data not synced)');
    } else {
        alert('Invalid email or password');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    
    // Validate HSE email format
    if (!email.endsWith('@edu.hse.ru')) {
        alert('Please use a valid HSE email address (xxx@edu.hse.ru)');
        return;
    }
    
    // Store user data
    const users = JSON.parse(localStorage.getItem('registeredUsers')) || {};
    users[email] = { name, email, password, role };
    localStorage.setItem('registeredUsers', JSON.stringify(users));
    
    // Auto-login after registration
    currentUser = users[email];
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateAuthUI();
    hideModal('register-modal');
    showNotification('Registration successful! Welcome, ' + name + '! (Fallback mode)');
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateAuthUI();
    showNotification('Logged out successfully');
}

function updateAuthUI() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (currentUser) {
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        userName.textContent = currentUser.name;
        
        // Show/hide add buttons based on authentication
        document.querySelectorAll('.add-section-btn').forEach(btn => {
            btn.style.display = 'block';
        });
    } else {
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
        
        // Hide add buttons for guests
        document.querySelectorAll('.add-section-btn').forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

// Article management functions (localStorage version)
function openEditor(section, articleId = null, parentId = null) {
    if (!currentUser) {
        alert('Please log in to create or edit articles');
        return;
    }
    
    // Check permissions for reviews section
    if (section === 'reviews' && currentUser.role !== 'student' && currentUser.role !== 'staff') {
        alert('Only HSE students and staff can write reviews');
        return;
    }
    
    currentSection = section;
    currentParentSection = parentId;
    editingArticleId = articleId;
    
    const modal = document.getElementById('editor-modal');
    const title = document.getElementById('editor-title');
    const articleTitle = document.getElementById('article-title');
    const articleContent = document.getElementById('article-content');
    
    if (articleId) {
        // Editing existing article
        const article = findArticleById(articleId);
        if (article) {
            title.textContent = 'Edit Article';
            articleTitle.value = article.title;
            articleContent.value = article.content;
        }
    } else {
        // Creating new article
        title.textContent = `Add ${section.charAt(0).toUpperCase() + section.slice(1)} Article`;
        articleTitle.value = '';
        articleContent.value = '';
    }
    
    showModal('editor-modal');
}

function handleArticleSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('article-title').value;
    const content = document.getElementById('article-content').value;
    
    if (!title.trim() || !content.trim()) {
        alert('Please fill in both title and content');
        return;
    }
    
    const articleData = {
        id: editingArticleId || generateId(),
        title: title.trim(),
        content: content.trim(),
        author: currentUser.name,
        authorEmail: currentUser.email,
        date: new Date().toISOString(),
        section: currentSection,
        parentId: currentParentSection
    };
    
    if (editingArticleId) {
        // Update existing article
        updateArticle(articleData);
    } else {
        // Create new article
        if (currentParentSection) {
            // This is a sub-subsection for courses
            if (!articles[currentSection]) articles[currentSection] = [];
            const parentIndex = articles[currentSection].findIndex(item => item.id === currentParentSection);
            if (parentIndex !== -1) {
                if (!articles[currentSection][parentIndex].subSections) {
                    articles[currentSection][parentIndex].subSections = [];
                }
                articles[currentSection][parentIndex].subSections.push(articleData);
            }
        } else {
            // Regular article
            if (!articles[currentSection]) articles[currentSection] = [];
            articles[currentSection].push(articleData);
        }
    }
    
    saveData();
    renderSection(currentSection);
    hideModal('editor-modal');
    showNotification('Article saved locally! (Install XAMPP for real-time sync)');
    
    // Reset form
    document.getElementById('article-form').reset();
    editingArticleId = null;
    currentParentSection = null;
}

// AI Chat functionality
function handleAIChat() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addChatMessage(message, 'user');
    input.value = '';
    
    // Simulate AI response
    setTimeout(() => {
        const response = generateAIResponse(message);
        addChatMessage(response, 'bot');
    }, 1000);
}

function addChatMessage(message, sender) {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `${sender}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateAIResponse(userMessage) {
    const responses = {
        'professors': 'I can help you find information about our professors. You can view professor profiles in the Professors section where you\'ll find details about their research, courses, and contact information.',
        'courses': 'Our Contemporary Media Research program offers various courses covering digital media, journalism, communications, and research methods. Check the Courses section for detailed syllabi and schedules.',
        'program': 'The Contemporary Media Research program at HSE is an English-language program focusing on modern media landscape, digital communications, and research methodologies.',
        'contact': 'For specific contact information, please check the Professors section or reach out through our forum where students and faculty interact.',
        'default': 'I\'m here to help you with information about the Contemporary Media Research program. You can ask me about professors, courses, program details, or any other questions you might have!'
    };
    
    const message = userMessage.toLowerCase();
    for (const [key, response] of Object.entries(responses)) {
        if (message.includes(key)) {
            return response;
        }
    }
    
    return responses.default;
}

// Forum functionality (localStorage version)
function openForum() {
    showModal('forum-modal');
    renderForumMessages();
}

function handleForumMessage() {
    const input = document.getElementById('forum-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    const messageData = {
        id: generateId(),
        content: message,
        author: currentUser ? currentUser.name : 'Guest',
        authorEmail: currentUser ? currentUser.email : null,
        timestamp: new Date().toISOString()
    };
    
    forumMessages.push(messageData);
    localStorage.setItem('forumMessages', JSON.stringify(forumMessages));
    
    input.value = '';
    renderForumMessages();
    showNotification('Message posted locally! (Install XAMPP for real-time sync)');
}

function renderForumMessages() {
    const container = document.getElementById('forum-messages');
    container.innerHTML = '<div class="system-message">⚠️ FALLBACK MODE: Messages are stored locally only. Install XAMPP for real-time collaboration!</div>';
    
    forumMessages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'forum-message';
        
        messageDiv.innerHTML = `
            <div class="forum-message-header">
                <span class="forum-message-author">${msg.author}</span>
                <span class="forum-message-time">${formatDate(msg.timestamp)}</span>
            </div>
            <div class="forum-message-content">${msg.content}</div>
        `;
        
        container.appendChild(messageDiv);
    });
    
    container.scrollTop = container.scrollHeight;
}

// Rendering functions
function renderAllSections() {
    renderSection('professors');
    renderSection('courses');
    renderSection('blog');
    renderSection('reviews');
}

function renderSection(sectionName) {
    const container = document.getElementById(`${sectionName}-list`);
    if (!container) return;
    
    container.innerHTML = '';
    
    const sectionArticles = articles[sectionName] || [];
    
    sectionArticles.forEach(article => {
        const articleElement = createArticleElement(article, sectionName);
        container.appendChild(articleElement);
    });
}

function createArticleElement(article, sectionName) {
    const div = document.createElement('div');
    div.className = 'subsection-item';
    div.onclick = () => viewArticle(article.id);
    
    let content = `
        <div class="subsection-title">${article.title}</div>
        <div class="subsection-meta">By ${article.author} • ${formatDate(article.date)}</div>
    `;
    
    // For courses, add sub-subsections
    if (sectionName === 'courses' && article.subSections && article.subSections.length > 0) {
        content += '<div class="sub-subsections">';
        article.subSections.forEach(subSection => {
            content += `
                <div class="sub-subsection-item" onclick="event.stopPropagation(); viewArticle('${subSection.id}')">
                    <div class="subsection-title">${subSection.title}</div>
                    <div class="subsection-meta">Main topics • By ${subSection.author}</div>
                </div>
            `;
        });
        
        if (currentUser) {
            content += `<button class="add-subsection-btn" onclick="event.stopPropagation(); openEditor('courses', null, '${article.id}')">+ Add Sub-topic</button>`;
        }
        
        content += '</div>';
    }
    
    div.innerHTML = content;
    return div;
}

// Utility functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showNotification(message) {
    // Enhanced notification for fallback mode
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent2-pink);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 3000;
        max-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function saveData() {
    localStorage.setItem('wikiArticles', JSON.stringify(articles));
}

function loadStoredData() {
    const storedArticles = localStorage.getItem('wikiArticles');
    if (storedArticles) {
        articles = JSON.parse(storedArticles);
    }
    
    const storedMessages = localStorage.getItem('forumMessages');
    if (storedMessages) {
        forumMessages = JSON.parse(storedMessages);
    }
}

// Include other utility functions from original script...
function findArticleById(id) {
    for (const section of Object.values(articles)) {
        for (const article of section) {
            if (article.id === id) return article;
            if (article.subSections) {
                for (const subArticle of article.subSections) {
                    if (subArticle.id === id) return subArticle;
                }
            }
        }
    }
    return null;
}

function viewArticle(articleId) {
    const article = findArticleById(articleId);
    if (!article) return;
    
    document.getElementById('view-article-title').textContent = article.title;
    document.getElementById('view-article-author').textContent = `By ${article.author}`;
    document.getElementById('view-article-date').textContent = formatDate(article.date);
    document.getElementById('view-article-content').innerHTML = formatArticleContent(article.content);
    // Wire per-article Cusdis thread
    mountCusdisForArticle(article);
    
    const editBtn = document.getElementById('edit-article-btn');
    if (currentUser && (currentUser.email === article.authorEmail || currentUser.role === 'staff')) {
        editBtn.classList.remove('hidden');
        editBtn.onclick = () => {
            hideModal('article-view-modal');
            openEditor(article.section, article.id, article.parentId);
        };
    } else {
        editBtn.classList.add('hidden');
    }
    
    showModal('article-view-modal');
}

function formatArticleContent(content) {
    // Simple formatting for article content
    return content
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/^/, '<p>')
        .replace(/$/, '</p>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

// Additional required functions...
function handleCourseSubsection(e) {
    e.preventDefault();
    if (!currentUser) {
        alert('Please log in to create course sections');
        return;
    }
    
    const title = document.getElementById('subsection-title').value;
    if (!title.trim()) {
        alert('Please enter a subsection title');
        return;
    }
    
    const subsectionData = {
        id: generateId(),
        title: title.trim(),
        author: currentUser.name,
        date: new Date().toISOString(),
        section: 'courses',
        subSections: []
    };
    
    if (!articles.courses) articles.courses = [];
    articles.courses.push(subsectionData);
    
    saveData();
    renderSection('courses');
    hideModal('course-subsection-modal');
    showNotification('Course section created locally!');
    
    document.getElementById('course-subsection-form').reset();
}

function updateArticle(updatedArticle) {
    for (const sectionName of Object.keys(articles)) {
        const section = articles[sectionName];
        for (let i = 0; i < section.length; i++) {
            if (section[i].id === updatedArticle.id) {
                section[i] = updatedArticle;
                return;
            }
            if (section[i].subSections) {
                for (let j = 0; j < section[i].subSections.length; j++) {
                    if (section[i].subSections[j].id === updatedArticle.id) {
                        section[i].subSections[j] = updatedArticle;
                        return;
                    }
                }
            }
        }
    }
}

// Text formatting functions
function formatText(command) {
    const textarea = document.getElementById('article-content');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    let formattedText = '';
    switch (command) {
        case 'bold':
            formattedText = `**${selectedText}**`;
            break;
        case 'italic':
            formattedText = `*${selectedText}*`;
            break;
        case 'underline':
            formattedText = `__${selectedText}__`;
            break;
    }
    
    textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
    textarea.focus();
}

function insertLink() {
    const url = prompt('Enter URL:');
    const text = prompt('Enter link text:');
    if (url && text) {
        const textarea = document.getElementById('article-content');
        const start = textarea.selectionStart;
        const link = `[${text}](${url})`;
        textarea.value = textarea.value.substring(0, start) + link + textarea.value.substring(start);
        textarea.focus();
    }
}

function insertList() {
    const textarea = document.getElementById('article-content');
    const start = textarea.selectionStart;
    const listItem = '\n- ';
    textarea.value = textarea.value.substring(0, start) + listItem + textarea.value.substring(start);
    textarea.focus();
}

function closeEditor() {
    hideModal('editor-modal');
    document.getElementById('article-form').reset();
    editingArticleId = null;
    currentParentSection = null;
}

// =================
// Cusdis integration
// =================
function initializeCusdis() {
    const appId = (window.PUBLIC_CONFIG && window.PUBLIC_CONFIG.CUSDIS_APP_ID) || '';
    const globalThread = document.getElementById('cusdis_thread');
    if (globalThread) {
        if (appId) globalThread.setAttribute('data-app-id', appId);
        refreshCusdis(globalThread);
    }
}

function mountCusdisForArticle(article) {
    const appId = (window.PUBLIC_CONFIG && window.PUBLIC_CONFIG.CUSDIS_APP_ID) || '';
    const thread = document.getElementById('cusdis_thread_article');
    if (!thread) return;
    const pageId = `article-${article.id}`;
    thread.setAttribute('data-page-id', pageId);
    thread.setAttribute('data-page-url', `/${article.section}/${article.id}`);
    thread.setAttribute('data-page-title', article.title);
    if (appId) thread.setAttribute('data-app-id', appId);
    refreshCusdis(thread);
}

function refreshCusdis(container) {
    // If Cusdis script is loaded, use its render API; else rely on auto-render
    const w = window;
    try {
        if (w.CUSDIS && typeof w.CUSDIS.renderTo === 'function') {
            w.CUSDIS.renderTo(container);
        } else if (w.renderCusdis) {
            w.renderCusdis();
        }
    } catch (e) {
        // No-op on failure; widget will attempt auto-initialize
    }
}
