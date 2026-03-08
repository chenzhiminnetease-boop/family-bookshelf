import type { FastifyInstance } from 'fastify';
import type { User, Family, JwtPayload } from '../types/index.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { config } from '../config/index.js';
import { throwNotFound } from '../plugins/error-handler.js';

// Use fastify-jwt for token generation
async function generateToken(payload: JwtPayload, fastify: FastifyInstance): Promise<string> {
  return fastify.jwt.sign(payload);
}

export class AuthService {
  constructor(private fastify: FastifyInstance) {}

  async register(username: string, password: string, nickname?: string): Promise<User> {
    const passwordHash = await hashPassword(password);
    
    const result = await this.fastify.pg.query(
      `INSERT INTO users (username, password_hash, nickname) 
       VALUES ($1, $2, $3) RETURNING id, username, nickname, avatar_url, family_id, created_at`,
      [username, passwordHash, nickname || null]
    );
    
    return result.rows[0];
  }

  async login(username: string, password: string): Promise<{ user: User; token: string }> {
    const result = await this.fastify.pg.query(
      `SELECT id, username, password_hash, nickname, avatar_url, family_id, created_at 
       FROM users WHERE username = $1`,
      [username]
    );
    
    if (result.rows.length === 0) {
      throwNotFound('User not found');
    }
    
    const user = result.rows[0];
    const isValid = await comparePassword(password, user.password_hash);
    
    if (!isValid) {
      const error: any = new Error('Invalid password');
      error.code = 'FORBIDDEN';
      throw error;
    }
    
    // Generate JWT
    const payload: JwtPayload = {
      userId: user.id,
      username: user.username,
      familyId: user.family_id,
    };
    
    const token = await generateToken(payload, this.fastify);
    
    // Remove password_hash from response
    delete user.password_hash;
    
    return { user, token };
  }

  async createFamily(name: string, createdBy: number): Promise<Family> {
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const result = await this.fastify.pg.query(
      `INSERT INTO families (name, invite_code, created_by) 
       VALUES ($1, $2, $3) RETURNING *`,
      [name, inviteCode, createdBy]
    );
    
    const family = result.rows[0];
    
    // Update user's family_id
    await this.fastify.pg.query(
      'UPDATE users SET family_id = $1 WHERE id = $2',
      [family.id, createdBy]
    );
    
    return family;
  }

  async joinFamily(userId: number, inviteCode: string): Promise<Family> {
    const familyResult = await this.fastify.pg.query(
      'SELECT * FROM families WHERE invite_code = $1',
      [inviteCode.toUpperCase()]
    );
    
    if (familyResult.rows.length === 0) {
      throwNotFound('Invalid invite code');
    }
    
    const family = familyResult.rows[0];
    
    await this.fastify.pg.query(
      'UPDATE users SET family_id = $1 WHERE id = $2',
      [family.id, userId]
    );
    
    return family;
  }

  async getFamilyMembers(familyId: number): Promise<Partial<User>[]> {
    const result = await this.fastify.pg.query(
      `SELECT id, username, nickname, avatar_url, created_at 
       FROM users WHERE family_id = $1`,
      [familyId]
    );
    
    return result.rows;
  }
}
