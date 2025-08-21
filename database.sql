-- HSE Contemporary Media Research Wiki Database Schema
-- Run this SQL to create the database structure

CREATE DATABASE IF NOT EXISTS hse_wiki CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hse_wiki;

-- Users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'staff') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Articles table
CREATE TABLE articles (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    author_email VARCHAR(255) NOT NULL,
    section ENUM('professors', 'courses', 'blog', 'reviews') NOT NULL,
    parent_id VARCHAR(50) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Forum messages table
CREATE TABLE forum_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    author_email VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_articles_section ON articles(section);
CREATE INDEX idx_articles_parent ON articles(parent_id);
CREATE INDEX idx_articles_author ON articles(author_email);
CREATE INDEX idx_forum_created ON forum_messages(created_at);

-- Insert sample data for testing
INSERT INTO users (name, email, password, role) VALUES 
('Test Student', 'student@edu.hse.ru', 'password123', 'student'),
('Test Staff', 'staff@edu.hse.ru', 'password123', 'staff');

INSERT INTO articles (id, title, content, author_name, author_email, section) VALUES 
('sample1', 'Welcome to HSE Contemporary Media Research', 'This is a sample article about our program. The Contemporary Media Research program offers cutting-edge courses in digital media, journalism, and communications research.', 'Test Staff', 'staff@edu.hse.ru', 'blog'),
('sample2', 'Dr. John Smith - Media Theory Professor', 'Dr. John Smith is a leading expert in media theory and digital communications. He has published extensively on the impact of social media on contemporary journalism.', 'Test Staff', 'staff@edu.hse.ru', 'professors');

INSERT INTO forum_messages (content, author_name, author_email) VALUES 
('Welcome to the HSE Contemporary Media Research forum! Feel free to ask questions and share your thoughts.', 'Test Staff', 'staff@edu.hse.ru'),
('Looking forward to collaborating with everyone this semester!', 'Test Student', 'student@edu.hse.ru');
