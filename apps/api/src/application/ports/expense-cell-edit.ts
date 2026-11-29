import type { DeductionObservation, ExpenseOutcome } from './expenses.js';
export type EditFailure = 'invalid_request' | 'invalid_amount' | 'invalid_comment' | 'invalid_formula' | 'unsupported_edit' | 'cell_changed' | 'proposal_changed' | 'empty_target' | 'writes_unavailable' | 'access_denied' | 'invalid_deduction' | 'unsupported_deduction' | 'deduction_changed';
export class EditError extends Error { constructor(public readonly code: EditFailure, public readonly reason?: string) { super(code); } }
export interface EditRow { amount: string; currency: string }
export type EditReplacement = { mode: 'unchanged' } | { mode: 'structured'; rows: EditRow[] } | { mode: 'custom'; formula: string };
export type EditCommentCommand = { mode: 'unchanged' } | { mode: 'set'; text: string };
export interface EditTarget { spreadsheetId: string; sheetId: number; row: number; column: number; sheetTitle: string }
export interface CommentPost { id: string; content: string; authorIsCaller: boolean; createdAt: string; updatedAt: string; deleted: boolean; action: string }
export interface CellComment { id: string; anchorId: string; range: { sheetId: number; startRow: number; endRow: number; startColumn: number; endColumn: number }; status: string; head: CommentPost; replies: CommentPost[] }
export interface ExpenseCommentReader { read(target: EditTarget, accessToken: string): Promise<CellComment[]> }
export interface EditCommentView { state: 'none' | 'editable' | 'readonly'; text: string | null; reason?: string }
export interface EditSnapshot {
  deduction?:{state:'none'}|{state:'linked';categoryId:string}|{state:'custom'};
  date: string; categoryId: string; categoryLabel: string; storageCurrency: string; currencies: string[];
  currentCell: { formula: string | null; scalarValue: string | number | boolean | null; calculatedTotal: number | null; error: string | null };
  editor: { mode: 'structured'; rows: EditRow[] } | { mode: 'custom'; source: string };
  comment: EditCommentView; expectedVersion: string; canEdit: boolean;
}
export interface EditCommand { date: string; categoryId: string; expectedVersion: string; replacement: EditReplacement; comment: EditCommentCommand; deduction?:{mode:'set';categoryId:string}|{mode:'remove'} }
export interface EditPreview {
  deduction?:DeductionObservation;
  snapshot: EditSnapshot; proposedFormula: string | null; proposedComment: string | null; commentAction: 'unchanged' | 'create' | 'update';
  hasChanges: boolean; canSave: boolean; proposalVersion: string;
}
export interface ExpenseCellEditOperations {
  snapshot(subject: string, input: unknown): Promise<EditSnapshot>;
  preview(subject: string, input: unknown): Promise<EditPreview>;
  save(subject: string, input: unknown): Promise<ExpenseOutcome>;
}
