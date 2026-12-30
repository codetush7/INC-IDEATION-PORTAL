-- Member 2
CREATE TABLE idea_reviews (
  idea_id NVARCHAR(36) NOT NULL, reviewer_id NVARCHAR(36) NOT NULL, due_date DATE,
  score INTEGER, note NVARCHAR(2000), PRIMARY KEY (idea_id, reviewer_id));
CREATE TABLE review_scores (
  idea_id NVARCHAR(36) NOT NULL, reviewer_id NVARCHAR(36) NOT NULL, criterion NVARCHAR(30) NOT NULL,
  rating INTEGER NOT NULL, PRIMARY KEY (idea_id, reviewer_id, criterion));
CREATE TABLE workflow_history (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36), action NVARCHAR(80),
  note NVARCHAR(2000), status NVARCHAR(20), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
