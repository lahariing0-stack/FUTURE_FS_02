-- Create Database
CREATE DATABASE IF NOT EXISTS mini_crm;

USE mini_crm;

CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE leads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    source VARCHAR(50),
    status ENUM(
        'New',
        'Contacted',
        'Converted'
    ) DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lead_id INT NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_lead
    FOREIGN KEY (lead_id)
    REFERENCES leads(id)
    ON DELETE CASCADE
);

INSERT INTO leads
(name, email, phone, source, status)
VALUES
(
    'John Doe',
    'john@example.com',
    '9876543210',
    'Website',
    'New'
),
(
    'Sarah Smith',
    'sarah@example.com',
    '9876543211',
    'Facebook Ad',
    'Contacted'
);

INSERT INTO admins
(email, password)
VALUES
(
    'admin@gmail.com',
    '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi6M6H8fJfQ6jJzK4R9J8W1zj6eWz2y'
);