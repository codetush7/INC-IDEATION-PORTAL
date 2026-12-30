-- Shared: users, roles, notifications. Runs on SAP HANA (and SQLite locally).
CREATE TABLE users (
  id NVARCHAR(36) PRIMARY KEY, email NVARCHAR(255) NOT NULL UNIQUE, name NVARCHAR(120) NOT NULL,
  department NVARCHAR(80), job_title NVARCHAR(80), skills NVARCHAR(500), is_expert INTEGER DEFAULT 0,
  password_hash NVARCHAR(100) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE roles (user_id NVARCHAR(36) NOT NULL, role_name NVARCHAR(20) NOT NULL, PRIMARY KEY (user_id, role_name));
CREATE TABLE notifications (
  id NVARCHAR(36) PRIMARY KEY, user_id NVARCHAR(36) NOT NULL, message NVARCHAR(500), link NVARCHAR(200),
  is_read INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
