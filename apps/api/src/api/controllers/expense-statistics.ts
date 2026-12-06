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
      const data = result.data;
      let projected: unknown = null;
      if (data && 'categories' in data) {
        projected = {
          currency: data.currency,
          categories: data.categories.map(({ label, amount, chfAmount }) => ({
            label, amount, ...(chfAmount === undefined ? {} : { chfAmount }),
          })),
        };
      } else if (data && 'points' in data) {
        projected = {
          currency: data.currency,
          total: data.total,
          ...(data.chf ? { chf: { total: data.chf.total, ...(data.chf.core === undefined ? {} : { core: data.chf.core }), ...(data.chf.ticketsAndHotels === undefined ? {} : { ticketsAndHotels: data.chf.ticketsAndHotels }) } } : {}),
          ...(data.chfPoints ? { chfPoints: data.chfPoints.map(({ key, amount }) => ({ key, amount })) } : {}),
          points: data.points.map(({ key, amount }) => ({ key, amount })),
        };
      }
      return reply.send({
        availableYears: result.availableYears,
        year: result.year,
        period: result.period,
        data: projected,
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
