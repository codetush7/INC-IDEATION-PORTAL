-- Member 4: planned targets, realised benefits, rewards
CREATE TABLE value_metrics (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, period NVARCHAR(10) NOT NULL,
  planned_savings DECIMAL(15,2) DEFAULT 0, planned_hours DECIMAL(11,2) DEFAULT 0);
CREATE TABLE benefit_records (
  id NVARCHAR(36) PRIMARY KEY, metric_id NVARCHAR(36) NOT NULL, actual_savings DECIMAL(15,2) DEFAULT 0,
  actual_hours DECIMAL(11,2) DEFAULT 0, revenue DECIMAL(15,2) DEFAULT 0, customers INTEGER DEFAULT 0,
  customer_impact NVARCHAR(500), evidence NVARCHAR(1000), recorded_by NVARCHAR(36), verified_by NVARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE rewards (
  id NVARCHAR(36) PRIMARY KEY, user_id NVARCHAR(36) NOT NULL, points INTEGER NOT NULL, reason NVARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE kudos (
  id NVARCHAR(36) PRIMARY KEY, from_user NVARCHAR(36), to_user NVARCHAR(36), message NVARCHAR(300),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
