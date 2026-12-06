import type { FastifyReply, FastifyRequest } from 'fastify';
import type { StatisticsQuery } from '../../application/expense-statistics.js';
import { MappingError } from '../../application/expense-context.js';

export function statisticsController(query?: StatisticsQuery) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const q = request.query as Record<string, unknown>;
    if (
      (Object.keys(q).length !== 2 && Object.keys(q).length !== 3)
      || (q.view !== undefined && q.view !== 'category')
      || Object.keys(q).some(key => !['year', 'period', 'view'].includes(key))
      || typeof q.year !== 'string' || !/^\d{4}$/.test(q.year)
      || typeof q.period !== 'string' || !/^(0[1-9]|1[0-2]|year)$/.test(q.period)
    ) {
      return reply.code(400).send({ error: { code: 'invalid_request' } });
    }
    if (!query) {
      return reply.code(503).send({ error: { code: 'statistics_unavailable' } });
    }
    try {
      const subject = request.verifiedSession?.subject ?? '';
      const result = q.view === 'category'
        ? await query.execute(subject, Number(q.year), q.period, 'category')
        : await query.execute(subject, Number(q.year), q.period);
      return reply.send({
        availableYears: result.availableYears,
        year: result.year,
        period: result.period,
        data: result.data && 'categories' in result.data ? {
          currency: result.data.currency,
          categories: result.data.categories.map(({ label, amount, chfAmount }) => ({
            label, amount, ...(chfAmount === undefined ? {} : { chfAmount }),
          })),
        } : result.data ? {
          currency: result.data.currency,
          total: result.data.total,
          ...(result.data.chf ? { chf: { total: result.data.chf.total, ...(result.data.chf.core === undefined ? {} : { core: result.data.chf.core }), ...(result.data.chf.ticketsAndHotels === undefined ? {} : { ticketsAndHotels: result.data.chf.ticketsAndHotels }) } } : {}),
          ...(result.data.chfPoints ? { chfPoints: result.data.chfPoints.map(({ key, amount }) => ({ key, amount })) } : {}),
          points: result.data.points.map(({ key, amount }) => ({ key, amount })),
        } : null,
      });
    } catch (error) {
      if (!(error instanceof MappingError)) {
        throw error;
      }
      const status = error.code === 'invalid_date' ? 400 : error.code === 'access_denied' ? 403 : error.code === 'mapping_invalid' ? 409 : 503;
      return reply.code(status).send({ error: { code: error.code } });
    }
  };
}
