import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from '../services/auth.js';
import { validate } from '../plugins/validate.js';
import { registerSchema, loginSchema, createFamilySchema, joinFamilySchema } from '../types/schemas.js';
import { successResponse } from '../utils/response.js';
import { requireFamily } from '../plugins/auth.js';

export default async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify);

  // Register
  fastify.post(
    '/register',
    { preHandler: validate({ body: registerSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, password, nickname } = request.body as any;
      
      const user = await authService.register(username, password, nickname);
      
      return successResponse(reply, { user }, undefined, 201);
    }
  );

  // Login
  fastify.post(
    '/login',
    { preHandler: validate({ body: loginSchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { username, password } = request.body as any;
      
      const { user, token } = await authService.login(username, password);
      
      return successResponse(reply, { user, token });
    }
  );

  // Get current user
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    // @ts-ignore
    const result = await fastify.pg.query(
      `SELECT u.id, u.username, u.nickname, u.avatar_url, u.created_at,
              f.id as family_id, f.name as family_name, f.invite_code
       FROM users u
       LEFT JOIN families f ON u.family_id = f.id
       WHERE u.id = $1`,
      // @ts-ignore
      [request.user.userId]
    );
    
    if (result.rows.length === 0) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found' },
      });
    }
    
    return successResponse(reply, result.rows[0]);
  });

  // Create family
  fastify.post(
    '/families',
    { preHandler: validate({ body: createFamilySchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { name } = request.body as any;
      // @ts-ignore
      const family = await authService.createFamily(name, request.user.userId);
      
      return successResponse(reply, { family }, undefined, 201);
    }
  );

  // Join family
  fastify.post(
    '/families/join',
    { preHandler: validate({ body: joinFamilySchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { invite_code } = request.body as any;
      // @ts-ignore
      const family = await authService.joinFamily(request.user.userId, invite_code);
      
      return successResponse(reply, { family });
    }
  );

  // Get family members
  fastify.get('/families/:id/members', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { id } = request.params as { id: string };
    const familyId = parseInt(id);
    
    // @ts-ignore
    // Check if user belongs to this family
    if (request.user.familyId !== familyId) {
      return reply.code(403).send({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Access denied' },
      });
    }
    
    const members = await authService.getFamilyMembers(familyId);
    
    return successResponse(reply, { members });
  });

  // Refresh token
  fastify.post('/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const token = await fastify.jwt.sign({
      // @ts-ignore
      userId: request.user.userId,
      // @ts-ignore
      username: request.user.username,
      // @ts-ignore
      familyId: request.user.familyId,
    });
    
    return successResponse(reply, { token });
  });
}
