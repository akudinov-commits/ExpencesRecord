import type { FastifyReply, FastifyRequest } from 'fastify';
import { MappingError } from '../../application/expense-context.js';
import type { MappingFailure } from '../../application/expense-context.js';
import type { ExpenseOverviewQuery } from '../../application/expense-overview.js';
const statuses: Record<MappingFailure, number> = { invalid_date: 400, year_not_configured: 404, month_not_configured: 404, mapping_invalid: 409, mapping_unavailable: 503, reconnect_required: 503, sheets_unavailable: 503, access_denied: 403 };
export function expenseOverviewController(query?: ExpenseOverviewQuery) {
 return async (request: FastifyRequest<{ Querystring: { month: string } }>, reply: FastifyReply) => {
  if (Object.keys(request.query).length !== 1) return reply.code(400).send({ error: { code: 'invalid_request' } });
  if (!query) return reply.code(503).send({ error: { code: 'mapping_unavailable' } });
  try {
   const result = await query.execute(request.verifiedSession?.subject ?? '', request.query.month);
   return reply.send({ ...(result.commentsStatus === undefined ? {} : { commentsStatus: result.commentsStatus }), month: result.month, categories: result.categories.map(({ id, label, currency }) => ({ id, label, currency })), rows: result.rows.map(({ date, mapped, cells }) => ({ date, mapped, cells: cells.map(c => ({ ...(c.status === 'recorded' ? { status: c.status, amount: c.amount } : { status: c.status }), ...(result.commentsStatus === 'available' && mapped && Array.isArray(c.comments) && c.comments.length && c.comments.every(text => typeof text === 'string') ? { comments: c.comments.map(text => text) } : {}) })) })), totals: result.totals.map(t => t.status === 'available' ? { status: t.status, amount: t.amount, currency: t.currency } : { status: t.status }) });
  } catch (error) { if (!(error instanceof MappingError)) throw error; return reply.code(statuses[error.code]).send({ error: { code: error.code } }); }
 };
}
