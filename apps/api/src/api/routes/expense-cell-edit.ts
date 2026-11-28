import type {FastifyInstance} from 'fastify';
import type {ExpenseCellEditOperations} from '../../application/ports/expense-cell-edit.js';
import {expenseCellEditController} from '../controllers/expense-cell-edit.js';
export function registerExpenseCellEditRoutes(app:FastifyInstance,operations:ExpenseCellEditOperations) {
  for(const [path,method] of [['/api/expenses/edit/snapshot','snapshot'],['/api/expenses/edit/preview','preview'],['/api/expenses/edit','save']] as const)app.post(path,{bodyLimit:16384},expenseCellEditController(operations,method));
}
