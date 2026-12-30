-- Member 3: PoCs and reusable assets
CREATE TABLE experiments (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, hypothesis NVARCHAR(1000), success_criteria NVARCHAR(1000),
  prototype_url NVARCHAR(500), findings NVARCHAR(2000), progress INTEGER DEFAULT 0, outcome NVARCHAR(10) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE reusable_assets (
  id NVARCHAR(36) PRIMARY KEY, name NVARCHAR(150) NOT NULL, asset_type NVARCHAR(40), description NVARCHAR(1000),
  url NVARCHAR(500), tags NVARCHAR(300), owner_id NVARCHAR(36), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE asset_reuses (asset_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL, PRIMARY KEY (asset_id, user_id));
