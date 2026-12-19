import type { FastifyInstance } from 'fastify';
import type { ExpenseOverviewQuery } from '../../application/expense-overview.js';
import { expenseOverviewController } from '../controllers/expense-overview.js';
export function registerExpenseOverviewRoute(app: FastifyInstance, query?: ExpenseOverviewQuery) {
 app.get('/api/expense-overview', { exposeHeadRoute: false, schema: { querystring: { type: 'object', required: ['month'], additionalProperties: true, properties: { month: { type: 'string', pattern: '^(19[0-9]{2}|[2-9][0-9]{3})-(0[1-9]|1[0-2])$' } } } } }, expenseOverviewController(query));
}
