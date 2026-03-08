-- 家庭书架数据库初始化

-- 家庭表
CREATE TABLE IF NOT EXISTS families (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    invite_code VARCHAR(10) UNIQUE NOT NULL,
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50),
    avatar_url TEXT,
    family_id INTEGER REFERENCES families(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 图书表
CREATE TABLE IF NOT EXISTS books (
    id SERIAL PRIMARY KEY,
    isbn VARCHAR(20) UNIQUE,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    publisher VARCHAR(100),
    cover TEXT,
    description TEXT,
    family_id INTEGER NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    added_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 用户图书关系表（阅读列表）
CREATE TABLE IF NOT EXISTS user_books (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'to_read', -- to_read, reading, finished
    progress INTEGER DEFAULT 0, -- 0-100
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, book_id)
);

-- 书评表
CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, book_id) -- 每个用户每本书只能有一条评论
);

-- ============ 基础索引 ============

-- 家庭相关索引
CREATE INDEX idx_books_family ON books(family_id);
CREATE INDEX idx_books_added_by ON books(added_by);
CREATE INDEX idx_users_family ON users(family_id);

-- 用户图书相关索引
CREATE INDEX idx_user_books_user ON user_books(user_id);
CREATE INDEX idx_user_books_book ON user_books(book_id);
CREATE INDEX idx_user_books_status ON user_books(status);
CREATE INDEX idx_user_books_user_status ON user_books(user_id, status);

-- 书评相关索引
CREATE INDEX idx_reviews_book ON reviews(book_id);
CREATE INDEX idx_reviews_user ON reviews(user_id);
CREATE INDEX idx_reviews_created ON reviews(created_at DESC);

-- ============ 性能优化索引 ============

-- 图书查询优化（支持家庭内按时间排序）
CREATE INDEX idx_books_family_created ON books(family_id, created_at DESC);

-- 搜索优化（标题和作者）
CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author);

-- 状态变更时间索引（用于统计）
CREATE INDEX idx_user_books_started ON user_books(started_at) WHERE started_at IS NOT NULL;
CREATE INDEX idx_user_books_finished ON user_books(finished_at) WHERE finished_at IS NOT NULL;

-- 邀请码快速查询
CREATE INDEX idx_families_invite ON families(invite_code);

-- 用户名快速查询
CREATE INDEX idx_users_username ON users(username);

-- 书评联合索引
CREATE INDEX idx_reviews_book_created ON reviews(book_id, created_at DESC);
CREATE INDEX idx_reviews_user_created ON reviews(user_id, created_at DESC);

-- ============ 触发器 ============

-- 自动更新时间戳
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 应用到相关表
DROP TRIGGER IF EXISTS update_user_books_updated_at ON user_books;
CREATE TRIGGER update_user_books_updated_at
    BEFORE UPDATE ON user_books
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_reviews_updated_at ON reviews;
CREATE TRIGGER update_reviews_updated_at
    BEFORE UPDATE ON reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
