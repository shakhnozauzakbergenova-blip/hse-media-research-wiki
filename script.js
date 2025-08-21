// Global state management
let currentUser = null;
let articles = {};
let forumMessages = [];
let currentSection = null;
let currentParentSection = null;
let editingArticleId = null;

// API base URL - adjust this if your server is on a different URL
const API_BASE = window.location.origin + window.location.pathname.replace('/index.html', '') + '/api';

// Real-time sync intervals
let forumSyncInterval = null;
let articlesSyncInterval = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadStoredData();
});

// Initialize application
function initializeApp() {
    // Check if user is logged in
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateAuthUI();
    }
    
    // Load data from server
    loadAllArticles();
    loadForumMessages();
    
    // Start real-time sync
    startRealTimeSync();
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

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'login',
                email: email,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateAuthUI();
            hideModal('login-modal');
            showNotification('Welcome back, ' + currentUser.name + '!');
            
            // Reload data after login
            loadAllArticles();
            loadForumMessages();
        } else {
            alert(data.error || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Connection error. Please check if the server is running.');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'register',
                name: name,
                email: email,
                password: password,
                role: role
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateAuthUI();
            hideModal('register-modal');
            showNotification('Registration successful! Welcome, ' + name + '!');
            
            // Load data after registration
            loadAllArticles();
            loadForumMessages();
        } else {
            alert(data.error || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Connection error. Please check if the server is running.');
    }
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

// Article management functions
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

async function handleArticleSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('article-title').value;
    const content = document.getElementById('article-content').value;
    
    if (!title.trim() || !content.trim()) {
        alert('Please fill in both title and content');
        return;
    }
    
    if (!currentUser) {
        alert('Please log in to create articles');
        return;
    }
    
    const articleData = {
        id: editingArticleId || generateId(),
        title: title.trim(),
        content: content.trim(),
        author_name: currentUser.name,
        author_email: currentUser.email,
        section: currentSection,
        parent_id: currentParentSection
    };
    
    try {
        let response;
        if (editingArticleId) {
            // Update existing article
            response = await fetch(`${API_BASE}/articles.php`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(articleData)
            });
        } else {
            // Create new article
            response = await fetch(`${API_BASE}/articles.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(articleData)
            });
        }
        
        const data = await response.json();
        
        if (data.success) {
            hideModal('editor-modal');
            showNotification(data.message || 'Article saved successfully!');
            
            // Reset form
            document.getElementById('article-form').reset();
            editingArticleId = null;
            currentParentSection = null;
            
            // Reload articles
            loadAllArticles();
        } else {
            alert(data.error || 'Failed to save article');
        }
    } catch (error) {
        console.error('Article save error:', error);
        alert('Connection error. Please check if the server is running.');
    }
}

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
    showNotification('Course section created successfully!');
    
    document.getElementById('course-subsection-form').reset();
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

// Forum functionality
function openForum() {
    showModal('forum-modal');
    loadForumMessages();
}

async function handleForumMessage() {
    const input = document.getElementById('forum-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    try {
        const response = await fetch(`${API_BASE}/forum.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                content: message,
                author_name: currentUser ? currentUser.name : 'Guest',
                author_email: currentUser ? currentUser.email : null
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            input.value = '';
            // Refresh messages to show the new one
            loadForumMessages();
        } else {
            alert(data.error || 'Failed to post message');
        }
    } catch (error) {
        console.error('Forum message error:', error);
        alert('Connection error. Please check if the server is running.');
    }
}

function renderForumMessages() {
    const container = document.getElementById('forum-messages');
    container.innerHTML = '<div class="system-message">Welcome to the Contemporary Media Research Forum! Start a conversation.</div>';
    
    forumMessages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'forum-message';
        
        messageDiv.innerHTML = `
            <div class="forum-message-header">
                <span class="forum-message-author">${msg.author_name}</span>
                <span class="forum-message-time">${formatDate(msg.timestamp)}</span>
            </div>
            <div class="forum-message-content">${escapeHtml(msg.content)}</div>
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
        <div class="subsection-title">${escapeHtml(article.title)}</div>
        <div class="subsection-meta">By ${escapeHtml(article.author_name)} • ${formatDate(article.date)}</div>
    `;
    
    // For courses, add sub-subsections
    if (sectionName === 'courses' && article.subSections && article.subSections.length > 0) {
        content += '<div class="sub-subsections">';
        article.subSections.forEach(subSection => {
            content += `
                <div class="sub-subsection-item" onclick="event.stopPropagation(); viewArticle('${subSection.id}')">
                    <div class="subsection-title">${escapeHtml(subSection.title)}</div>
                    <div class="subsection-meta">Main topics • By ${escapeHtml(subSection.author_name)}</div>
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

function viewArticle(articleId) {
    const article = findArticleById(articleId);
    if (!article) return;
    
    document.getElementById('view-article-title').textContent = article.title;
    document.getElementById('view-article-author').textContent = `By ${article.author_name}`;
    document.getElementById('view-article-date').textContent = formatDate(article.date);
    document.getElementById('view-article-content').innerHTML = formatArticleContent(article.content);
    
    const editBtn = document.getElementById('edit-article-btn');
    if (currentUser && (currentUser.email === article.author_email || currentUser.role === 'staff')) {
        editBtn.classList.remove('hidden');
        editBtn.onclick = () => {
            hideModal('article-view-modal');
            openEditor(article.section, article.id, article.parent_id);
        };
    } else {
        editBtn.classList.add('hidden');
    }
    
    showModal('article-view-modal');
}

// Utility functions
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

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function hideModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showNotification(message) {
    // Simple notification system
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent3-turquoise);
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Server data loading functions
async function loadAllArticles() {
    try {
        const response = await fetch(`${API_BASE}/articles.php`);
        const data = await response.json();
        
        if (data.success) {
            articles = data.articles;
            renderAllSections();
        } else {
            console.error('Failed to load articles:', data.error);
        }
    } catch (error) {
        console.error('Error loading articles:', error);
    }
}

async function loadForumMessages() {
    try {
        const response = await fetch(`${API_BASE}/forum.php`);
        const data = await response.json();
        
        if (data.success) {
            forumMessages = data.messages;
            if (document.getElementById('forum-modal').style.display === 'block') {
                renderForumMessages();
            }
        } else {
            console.error('Failed to load forum messages:', data.error);
        }
    } catch (error) {
        console.error('Error loading forum messages:', error);
    }
}

// Real-time synchronization
function startRealTimeSync() {
    // Sync forum messages every 3 seconds
    forumSyncInterval = setInterval(() => {
        if (document.getElementById('forum-modal').style.display === 'block') {
            loadForumMessages();
        }
    }, 3000);
    
    // Sync articles every 10 seconds
    articlesSyncInterval = setInterval(() => {
        loadAllArticles();
    }, 10000);
}

function stopRealTimeSync() {
    if (forumSyncInterval) {
        clearInterval(forumSyncInterval);
        forumSyncInterval = null;
    }
    if (articlesSyncInterval) {
        clearInterval(articlesSyncInterval);
        articlesSyncInterval = null;
    }
}

// Utility function for escaping HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Legacy functions - kept for compatibility but updated to use server
function saveData() {
    // No longer needed - data is saved to server
    console.log('Data saved to server');
}

function loadStoredData() {
    // No longer needed - data is loaded from server
    console.log('Data loaded from server');
}

// Text formatting functions for editor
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

// Course subsection handling
document.addEventListener('DOMContentLoaded', function() {
    // Add course subsection button handler
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-section-btn') && e.target.getAttribute('data-section') === 'courses') {
            if (!currentUser) {
                alert('Please log in to create course sections');
                return;
            }
            showModal('course-subsection-modal');
        }
    });
});
