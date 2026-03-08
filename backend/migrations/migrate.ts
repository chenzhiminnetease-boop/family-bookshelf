import { Pool } from 'pg';
import { config } from '../src/config';

const migrations = [
  // 创建 families 表
  `
  CREATE TABLE IF NOT EXISTS families (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    invite_code VARCHAR(20) UNIQUE NOT NULL,
    created_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  // 创建 users 表
  `
  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(100),
    avatar_url TEXT,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  // 添加外键约束
  `
  ALTER TABLE families 
    DROP CONSTRAINT IF EXISTS fk_families_created_by,
    ADD CONSTRAINT fk_families_created_by 
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;
  `,
  // 创建 books 表
  `
  CREATE TABLE IF NOT EXISTS books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    isbn VARCHAR(20),
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    publisher VARCHAR(255),
    cover_url TEXT,
    description TEXT,
    added_by UUID REFERENCES users(id) ON DELETE SET NULL,
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  // 创建 user_books 表
  `
  CREATE TABLE IF NOT EXISTS user_books (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    book_id UUID REFERENCES books(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'to_read' CHECK (status IN ('to_read', 'reading', 'finished')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    started_at TIMESTAMP WITH TIME ZONE,
    finished_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, book_id)
  );
  `,
  // 创建 reviews 表
  `
  CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id UUID REFERENCES books(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  );
  `,
  // 创建索引
  `
  CREATE INDEX IF NOT EXISTS idx_users_family_id ON users(family_id);
  CREATE INDEX IF NOT EXISTS idx_books_family_id ON books(family_id);
  CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn);
  CREATE INDEX IF NOT EXISTS idx_user_books_user_id ON user_books(user_id);
  CREATE INDEX IF NOT EXISTS idx_user_books_book_id ON user_books(book_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_book_id ON reviews(book_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);
  `
];

async function migrate() {
  const pool = new Pool({
    host: process.env.DB_HOST || config.db.host,
    port: parseInt(process.env.DB_PORT || String(config.db.port)),
    database: process.env.DB_NAME || config.db.name,
    user: process.env.DB_USER || config.db.user,
    password: process.env.DB_PASSWORD || config.db.password,
  });

  try {
    console.log('🚀 开始执行数据库迁移...');
    
    for (let i = 0; i < migrations.length; i++) {
      console.log(`执行迁移 ${i + 1}/${migrations.length}...`);
      await pool.query(migrations[i]);
    }
    
    console.log('✅ 数据库迁移完成！');
  } catch (error) {
    console.error('❌ 迁移失败:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
