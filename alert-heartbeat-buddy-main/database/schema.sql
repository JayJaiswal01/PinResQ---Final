-- PinResQ Database Schema
CREATE DATABASE IF NOT EXISTS pinresq;
USE pinresq;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id BINARY(16) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
    id BINARY(16) PRIMARY KEY,
    user_id BINARY(16),
    user_name VARCHAR(255),
    type VARCHAR(50) NOT NULL,
    description TEXT,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    location_label VARCHAR(255),
    assigned_to_id BINARY(16),
    assigned_to_name VARCHAR(255),
    assigned_to_role VARCHAR(20),
    assigned_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reports_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
);
