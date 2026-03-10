import Fastify from 'fastify';
import cors from '@fastify/cors';
import postgres from '@fastify/postgres';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

import { config } from './config/index.js';
import { errorHandler } from './plugins/error-handler.js';
import { authenticate } from './plugins/auth.js';

// Import routes
import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import reviewRoutes from './routes/reviews.js';
import statsRoutes from './routes/stats.js';
import familyRoutes from './routes/families.js';

const app = Fastify({
  logger: {
    level: config.server.nodeEnv === 'production' ? 'info' : 'debug',
    transport: config.server.nodeEnv !== 'production' ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
      },
    } : undefined,
  },
});

// Register plugins
await app.register(cors, {
  origin: true,
  credentials: true,
});

await app.register(jwt, {
  secret: config.jwt.secret,
});

await app.register(postgres, {
  connectionString: config.db.url,
  max: 20, // Connection pool size
});

// Swagger documentation
await app.register(swagger, {
  openapi: {
    info: {
      title: 'Family Bookshelf API',
      description: 'API for managing family book collections',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
});

await app.register(swaggerUi, {
  routePrefix: '/documentation',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: false,
  },
});

// Error handling
await app.register(errorHandler);

// Authentication middleware
await app.register(authenticate);

// Health check
app.get('/api/health', async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  };
});

// Register routes
app.register(authRoutes, { prefix: '/api/auth' });
app.register(bookRoutes, { prefix: '/api/books' });
app.register(reviewRoutes, { prefix: '/api' });
app.register(statsRoutes, { prefix: '/api/stats' });
app.register(familyRoutes, { prefix: '/api/families' });

// Start server
try {
  await app.listen({ port: config.server.port, host: config.server.host });
  console.log(`🚀 Server running at http://${config.server.host}:${config.server.port}`);
  console.log(`📚 API Documentation: http://${config.server.host}:${config.server.port}/documentation`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

export default app;
