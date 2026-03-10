import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { successResponse } from '../utils/response.js';

export default async function familyRoutes(fastify: FastifyInstance) {
  // Create family
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const { name } = request.body as { name: string };
    
    // Generate invite code
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    // Create family
    const result = await fastify.pg.query(
      `INSERT INTO families (name, invite_code, created_by)
       VALUES ($1, $2, $3)
       RETURNING *`,
      // @ts-ignore
      [name, inviteCode, request.user.userId]
    );
    
    const family = result.rows[0];
    
    // Update user's family_id
    await fastify.pg.query(
      `UPDATE users SET family_id = $1 WHERE id = $2`,
      // @ts-ignore
      [family.id, request.user.userId]
    );
    
    return successResponse(reply, { family }, undefined, 201);
  });

  // Get my family
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    // @ts-ignore
    const { familyId } = request.user;
    
    if (!familyId) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'No family found' },
      });
    }
    
    const result = await fastify.pg.query(
      `SELECT * FROM families WHERE id = $1`,
      [familyId]
    );
    
    if (result.rows.length === 0) {
      return reply.code(404).send({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Family not found' },
      });
    }
    
    return successResponse(reply, { family: result.rows[0] });
  });
}
