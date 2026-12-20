import App from '../app/App.js';
import type { AuthClient } from '../api/auth.js';
import type { ExpenseClient } from '../api/expenses.js';
import type { OverviewResult } from '../api/expense-overview.js';
const extraCategories = Array.from({ length: 10 }, (_, i) => ({ id: 'gallery-' + (i + 1), label: 'Synthetic category ' + (i + 1) }));
const auth: AuthClient = { session: async () => ({ state: 'allowed', csrfToken: 'synthetic' }), logout: async () => 'signed-out' };
const expenses: ExpenseClient = { context: async date => ({ state: 'ok', value: { date, baseCurrency: 'KZT', categories: [{ id: 'supermarket', label: 'Supermarket' }, { id: 'electronics', label: 'Electronics' }, { id: 'category-x', label: 'Taxi' }, ...extraCategories], currencies: [{ code: 'KZT' }] } }), preview: async () => ({ state: 'error', code: 'unavailable' }), save: async () => ({ state: 'error', code: 'unavailable' }), comment: async () => ({ state: 'error', code: 'unavailable' }) };
async function read(month: string) {
 const year = Number(month.slice(0, 4)), number = Number(month.slice(5, 7)), days = new Date(Date.UTC(year, number, 0)).getUTCDate();
 const value: OverviewResult = { commentsStatus: 'available', month, categories: [{ id: 'supermarket', label: 'Supermarket', currency: 'KZT' }, { id: 'electronics', label: 'Electronics', currency: 'KZT' }, { id: 'category-x', label: 'Taxi', currency: 'KZT' }, ...extraCategories.map(category => ({ ...category, currency: 'KZT' }))], rows: Array.from({ length: days }, (_, index) => ({ date: `${month}-${String(index + 1).padStart(2, '0')}`, mapped: true, cells: [{ status: 'recorded', amount: (index + 1) * 1250, ...(index === 0 ? { comments: ['Synthetic grocery note', 'A synthetic reply'] } : {}) }, { status: 'empty', ...(index === 1 ? { comments: ['Comment on an empty cell'] } : {}) }, { status: 'recorded', amount: index * 50, ...(index === 2 ? { comments: ['Synthetic taxi note'] } : {}) }, ...extraCategories.map(() => ({ status: 'empty' as const }))] })), totals: [{ status: 'available', amount: 145950, currency: 'KZT' }, { status: 'available', amount: 50000, currency: 'KZT' }, { status: 'unavailable' }, ...extraCategories.map(() => ({ status: 'unavailable' as const }))] };
 return { state: 'ok' as const, value };
}
export function MonthViewGallery() { return <App client={auth} expenseClient={expenses} overviewReader={read}/>; }
