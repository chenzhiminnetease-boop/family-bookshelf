import { test, expect, describe, beforeAll, afterAll } from 'vitest';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import postgres from '@fastify/postgres';
import jwt from '@fastify/jwt';
import { config } from '../src/config/index.js';

// Test database configuration
const TEST_DB_URL = process.env.TEST_DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/family_bookshelf_test';

export async function buildApp() {
  const app = Fastify({
    logger: false, // Disable logging in tests
  });

  await app.register(cors, { origin: true });
  await app.register(jwt, { secret: config.jwt.secret });
  await app.register(postgres, { connectionString: TEST_DB_URL });

  return app;
}

export async function createTestUser(app: any) {
  const result = await app.pg.query(
    `INSERT INTO users (username, password_hash, nickname) 
     VALUES ($1, $2, $3) RETURNING *`,
    [`testuser_${Date.now()}`, 'hashedpassword', 'Test User']
  );
  return result.rows[0];
}

export async function createTestFamily(app: any, createdBy: number) {
  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const result = await app.pg.query(
    `INSERT INTO families (name, invite_code, created_by) 
     VALUES ($1, $2, $3) RETURNING *`,
    ['Test Family', inviteCode, createdBy]
  );
  
  await app.pg.query('UPDATE users SET family_id = $1 WHERE id = $2', [result.rows[0].id, createdBy]);
  
  return result.rows[0];
}

export async function createTestBook(app: any, familyId: number, addedBy: number) {
  const result = await app.pg.query(
    `INSERT INTO books (isbn, title, author, family_id, added_by) 
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [`ISBN_${Date.now()}`, 'Test Book', 'Test Author', familyId, addedBy]
  );
  return result.rows[0];
}

export function generateToken(app: any, payload: any) {
  return app.jwt.sign(payload);
}
