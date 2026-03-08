import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { StatsService } from '../services/stats.js';
import { validate } from '../plugins/validate.js';
import { statsQuerySchema } from '../types/schemas.js';
import { successResponse } from '../utils/response.js';
import { requireFamily } from '../plugins/auth.js';

export default async function statsRoutes(fastify: FastifyInstance) {
  const statsService = new StatsService(fastify);

  // Get family dashboard stats
  fastify.get(
    '/family',
    { preHandler: validate({ query: statsQuerySchema }) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      // @ts-ignore
      if (!request.user) {
        return reply.code(401).send({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        });
      }
      
      const { family_id, period } = request.query as { family_id: number; period: string };
      
      // @ts-ignore
      // Check if user belongs to the requested family
      if (request.user.familyId !== family_id) {
        return reply.code(403).send({
          success: false,
          error: { code: 'FORBIDDEN', message: 'Access denied' },
        });
      }
      
      const stats = await statsService.getFamilyStats(family_id, period);
      
      return successResponse(reply, stats);
    }
  );

  // Get user personal stats
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    // @ts-ignore
    const stats = await statsService.getUserStats(request.user.userId);
    
    return successResponse(reply, stats);
  });

  // Get reading leaderboard
  fastify.get('/leaderboard', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    const { period = 'month' } = request.query as { period?: string };
    
    // @ts-ignore
    const result = await fastify.pg.query(
      `SELECT 
        u.id,
        u.nickname,
        u.avatar_url,
        COUNT(ub.id) as books_finished
       FROM users u
       LEFT JOIN user_books ub ON u.id = ub.user_id AND ub.status = 'finished'
         AND ub.finished_at >= CASE 
           WHEN $2 = 'week' THEN NOW() - INTERVAL '7 days'
           WHEN $2 = 'month' THEN NOW() - INTERVAL '1 month'
           WHEN $2 = 'year' THEN NOW() - INTERVAL '1 year'
           ELSE NOW() - INTERVAL '1 month'
         END
       WHERE u.family_id = $1
       GROUP BY u.id, u.nickname, u.avatar_url
       ORDER BY books_finished DESC
       LIMIT 10`,
      // @ts-ignore
      [request.user.familyId, period]
    );
    
    return successResponse(reply, { leaderboard: result.rows });
  });

  // Get recently added books
  fastify.get('/recent-books', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    const { limit = '5' } = request.query as { limit?: string };
    
    // @ts-ignore
    const result = await fastify.pg.query(
      `SELECT 
        b.*,
        u.nickname as added_by_name
       FROM books b
       JOIN users u ON b.added_by = u.id
       WHERE b.family_id = $1
       ORDER BY b.created_at DESC
       LIMIT $2`,
      // @ts-ignore
      [request.user.familyId, parseInt(limit)]
    );
    
    return successResponse(reply, { books: result.rows });
  });

  // Get reading progress distribution
  fastify.get('/progress-distribution', async (request: FastifyRequest, reply: FastifyReply) => {
    // @ts-ignore
    if (!request.user) {
      return reply.code(401).send({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }
    
    const hasFamily = await requireFamily(request, reply);
    if (!hasFamily) return;
    
    // @ts-ignore
    const result = await fastify.pg.query(
      `SELECT 
        CASE 
          WHEN progress = 0 THEN '未开始'
          WHEN progress < 25 THEN '刚开始(1-24%)'
          WHEN progress < 50 THEN '进行中(25-49%)'
          WHEN progress < 75 THEN '过半了(50-74%)'
          WHEN progress < 100 THEN '快读完(75-99%)'
          ELSE '已读完'
        END as range,
        COUNT(*) as count
       FROM user_books ub
       JOIN books b ON ub.book_id = b.id
       WHERE b.family_id = $1
       GROUP BY 
        CASE 
          WHEN progress = 0 THEN '未开始'
          WHEN progress < 25 THEN '刚开始(1-24%)'
          WHEN progress < 50 THEN '进行中(25-49%)'
          WHEN progress < 75 THEN '过半了(50-74%)'
          WHEN progress < 100 THEN '快读完(75-99%)'
          ELSE '已读完'
        END
       ORDER BY 
        CASE 
          WHEN MIN(progress) = 0 THEN 1
          WHEN MIN(progress) < 25 THEN 2
          WHEN MIN(progress) < 50 THEN 3
          WHEN MIN(progress) < 75 THEN 4
          WHEN MIN(progress) < 100 THEN 5
          ELSE 6
        END`,
      // @ts-ignore
      [request.user.familyId]
    );
    
    return successResponse(reply, { distribution: result.rows });
  });
}
