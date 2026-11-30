import type { FastifyInstance } from 'fastify';
import { statisticsController } from '../controllers/expense-statistics.js';
import type { StatisticsQuery } from '../../application/expense-statistics.js';
export function registerStatisticsRoute(app: FastifyInstance, query?: StatisticsQuery) {
  app.get('/api/expense-statistics', { exposeHeadRoute: false }, statisticsController(query));
}
