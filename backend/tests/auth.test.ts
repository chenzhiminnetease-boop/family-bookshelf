import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp, createTestUser, generateToken } from './setup.js';
import { hashPassword } from '../src/utils/password.js';

describe('Auth Routes', () => {
  let app: any;
  let testUser: any;

  beforeAll(async () => {
    app = await buildApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username: `newuser_${Date.now()}`,
          password: 'password123',
          nickname: 'New User',
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.user).toHaveProperty('id');
      expect(body.data.user.username).toBeDefined();
    });

    it('should fail with invalid data', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/register',
        payload: {
          username: 'ab', // Too short
          password: '123', // Too short
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
      expect(body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      // Create a test user with known password
      const passwordHash = await hashPassword('testpassword');
      testUser = await app.pg.query(
        `INSERT INTO users (username, password_hash, nickname) 
         VALUES ($1, $2, $3) RETURNING *`,
        [`logintest_${Date.now()}`, passwordHash, 'Login Test']
      );
      testUser = testUser.rows[0];
    });

    it('should login with valid credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: testUser.username,
          password: 'testpassword',
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.token).toBeDefined();
      expect(body.data.user.username).toBe(testUser.username);
    });

    it('should fail with invalid password', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: {
          username: testUser.username,
          password: 'wrongpassword',
        },
      });

      expect(response.statusCode).toBe(403);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(false);
    });
  });
});
