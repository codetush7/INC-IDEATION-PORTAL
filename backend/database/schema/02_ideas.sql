-- Member 1
CREATE TABLE idea_categories (name NVARCHAR(50) PRIMARY KEY, sort_order INTEGER);
INSERT INTO idea_categories VALUES ('Automation', 1);
INSERT INTO idea_categories VALUES ('AI / GenAI', 2);
INSERT INTO idea_categories VALUES ('Process improvement', 3);
INSERT INTO idea_categories VALUES ('Accelerator / asset', 4);
INSERT INTO idea_categories VALUES ('New offering', 5);
INSERT INTO idea_categories VALUES ('Customer experience', 6);
CREATE TABLE ideas (
  id NVARCHAR(36) PRIMARY KEY, idea_no NVARCHAR(20) NOT NULL UNIQUE, title NVARCHAR(150) NOT NULL,
  problem NCLOB, solution NCLOB, benefits NCLOB, category NVARCHAR(50), idea_type NVARCHAR(30),
  business_unit NVARCHAR(100), customer NVARCHAR(100), tags NVARCHAR(300), benefit_type NVARCHAR(40),
  estimated_value DECIMAL(15,2) DEFAULT 0, estimated_hours DECIMAL(11,2) DEFAULT 0, effort NVARCHAR(1),
  skills_needed NVARCHAR(300), risks NCLOB, status NVARCHAR(20) NOT NULL, author_id NVARCHAR(36) NOT NULL,
  sponsor_id NVARCHAR(36), lead_id NVARCHAR(36), start_date DATE, target_date DATE,
  progress INTEGER DEFAULT 0, health NVARCHAR(10) DEFAULT 'On track',
  submitted_at TIMESTAMP, decided_at TIMESTAMP, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE idea_votes (idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL, PRIMARY KEY (idea_id, user_id));
CREATE TABLE idea_followers (idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL, PRIMARY KEY (idea_id, user_id));
CREATE TABLE idea_comments (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL,
  body NVARCHAR(2000), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE idea_attachments (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, file_name NVARCHAR(200), mime_type NVARCHAR(100),
  file_size INTEGER, content BLOB, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
