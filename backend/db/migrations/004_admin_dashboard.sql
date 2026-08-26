ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'user';

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username);

INSERT INTO users (username, full_name, phone, preferred_language, password_hash, role)
VALUES ('admin', 'mHealth Administrator', 'admin', 'en', '$2b$12$CI7SeQaxK4x.54LM46YU4OttNxUqoBRHL6m05BaMe.H5G2tvWsGuS', 'admin')
ON CONFLICT (username) DO UPDATE SET role = 'admin', password_hash = EXCLUDED.password_hash;