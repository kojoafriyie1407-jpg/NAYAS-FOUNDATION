-- Nayas Foundation Database Schema
-- Create this database in MySQL to store applicant and donation data

-- Create database
CREATE DATABASE IF NOT EXISTS nayas_foundation;
USE nayas_foundation;

-- Applicants table (for victims applying for assistance)
CREATE TABLE IF NOT EXISTS applicants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    dob DATE NOT NULL,
    medical_condition TEXT NOT NULL,
    amount_needed DECIMAL(15, 2) NOT NULL,
    hospital VARCHAR(255),
    bank_details TEXT,
    medical_report VARCHAR(255),
    status ENUM('pending', 'approved', 'rejected', 'funded') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_email (email)
);

-- Donations table (track donations received)
CREATE TABLE IF NOT EXISTS donations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    donor_name VARCHAR(255),
    donor_email VARCHAR(255),
    amount DECIMAL(15, 2) NOT NULL,
    payment_method ENUM('momo', 'bank', 'crypto', 'other') NOT NULL,
    transaction_ref VARCHAR(255),
    status ENUM('pending', 'completed', 'failed') DEFAULT 'completed',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_payment_method (payment_method),
    INDEX idx_created_at (created_at)
);

-- Projects table (for gallery management)
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('medical', 'community', 'outreach') DEFAULT 'medical',
    image_url VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category (category)
);

-- Sample data for testing
INSERT INTO projects (title, description, category) VALUES
('Free Heart Screenings', 'Community heart health screenings and early detection programs.', 'medical'),
('Mobile Medical Camps', 'Reaching underserved areas with cardiac care services.', 'medical'),
('Patient Support Groups', 'Emotional support and resources for patients and families.', 'community'),
('Awareness Campaigns', 'Educating communities about heart health and prevention.', 'outreach'),
('Equipment Donation', 'Providing hospitals with life-saving cardiac equipment.', 'medical'),
('Recovery Nutrition Program', 'Providing heart-healthy meals to recovering patients.', 'community');

-- User/admin table (for future admin panel)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'viewer') DEFAULT 'viewer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    INDEX idx_role (role)
);
