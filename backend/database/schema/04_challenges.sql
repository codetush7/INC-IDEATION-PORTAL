-- Member 3: challenges and collaboration
CREATE TABLE challenges (
  id NVARCHAR(36) PRIMARY KEY, title NVARCHAR(150) NOT NULL, description NVARCHAR(2000), theme NVARCHAR(80),
  sponsor_id NVARCHAR(36), closes_on DATE, reward NVARCHAR(200));
CREATE TABLE challenge_participants (challenge_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL, PRIMARY KEY (challenge_id, user_id));
CREATE TABLE challenge_submissions (challenge_id NVARCHAR(36) NOT NULL, idea_id NVARCHAR(36) NOT NULL, PRIMARY KEY (idea_id));
CREATE TABLE collaboration_requests (
  id NVARCHAR(36) PRIMARY KEY, idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL, skills NVARCHAR(300),
  message NVARCHAR(1000), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE collaborators (
  request_id NVARCHAR(36), idea_id NVARCHAR(36) NOT NULL, user_id NVARCHAR(36) NOT NULL,
  message NVARCHAR(1000), status NVARCHAR(10) NOT NULL, PRIMARY KEY (idea_id, user_id));
