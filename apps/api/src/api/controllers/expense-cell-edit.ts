import type {FastifyReply,FastifyRequest} from 'fastify';
import {EditError} from '../../application/ports/expense-cell-edit.js';
import type {EditFailure,EditSnapshot,ExpenseCellEditOperations} from '../../application/ports/expense-cell-edit.js';
import {MappingError} from '../../application/expense-context.js';
import {SheetsAccessError} from '../../application/ports/sheets-access.js';
const statuses:Record<EditFailure,number>={invalid_request:400,invalid_amount:400,invalid_comment:400,invalid_formula:400,unsupported_edit:409,cell_changed:409,proposal_changed:409,empty_target:409,writes_unavailable:503,access_denied:403,invalid_deduction:400,unsupported_deduction:409,deduction_changed:409};
function snapshotDto(value:EditSnapshot):EditSnapshot {
  return {date:value.date,categoryId:value.categoryId,categoryLabel:value.categoryLabel,storageCurrency:value.storageCurrency,currencies:[...value.currencies],
    currentCell:{formula:value.currentCell.formula,scalarValue:value.currentCell.scalarValue,calculatedTotal:value.currentCell.calculatedTotal,error:value.currentCell.error},
    editor:value.editor.mode==='custom'?{mode:'custom',source:value.editor.source}:{mode:'structured',rows:value.editor.rows.map(row=>({amount:row.amount,currency:row.currency}))},
    comment:{state:value.comment.state,text:value.comment.text,...(value.comment.reason?{reason:value.comment.reason}:{})},expectedVersion:value.expectedVersion,canEdit:value.canEdit,...(value.deduction?{deduction:value.deduction.state==='linked'?{state:'linked',categoryId:value.deduction.categoryId}:{state:value.deduction.state}}:{})};
}
export function expenseCellEditController(operations:ExpenseCellEditOperations,method:keyof ExpenseCellEditOperations) {
  return async(request:FastifyRequest,reply:FastifyReply)=>{
    const body=request.body,keys=['date','categoryId',...(method==='snapshot'?[]:['expectedVersion','replacement','comment','deduction']),...(method==='save'?['proposalVersion']:[])];
    if(Object.keys(request.query as object).length||!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(key=>!keys.includes(key)))return reply.code(400).send({error:{code:'invalid_request'}});
    try {
      const subject=request.verifiedSession?.subject??'';
      if(method==='snapshot')return reply.send(snapshotDto(await operations.snapshot(subject,body)));
      if(method==='preview'){const value=await operations.preview(subject,body),d=value.deduction;return reply.send({snapshot:snapshotDto(value.snapshot),proposedFormula:value.proposedFormula,proposedComment:value.proposedComment,commentAction:value.commentAction,hasChanges:value.hasChanges,canSave:value.canSave,proposalVersion:value.proposalVersion,...(d?{deduction:{state:d.state,categoryId:d.categoryId,label:d.label,date:d.date,currency:d.currency,observation:d.observation.status==='recorded'?{status:'recorded',amount:d.observation.amount}:{status:d.observation.status}}}:{})});}
      const value=await operations.save(subject,body);
      const status=value.expense==='unknown'||value.comment==='unknown'?202:value.expense==='not_saved'||value.expense==='unchanged'&&value.comment==='failed'?503:value.expense==='unchanged'&&value.comment==='not_requested'?200:201;
      return reply.code(status).send({expense:value.expense,comment:value.comment,...(value.code?{code:value.code}:{})});
    }catch(error) {
      if(error instanceof EditError){const reasons=['syntax','reference','function','limit','nonfinite','precedent','division_by_zero','round_places','comment_readonly'];return reply.code(statuses[error.code]).send({error:{code:error.code,...(error.reason&&reasons.includes(error.reason)?{reason:error.reason}:{})}});}
      if(error instanceof MappingError)return reply.code(error.code==='access_denied'?403:error.code==='invalid_date'?400:['year_not_configured','month_not_configured'].includes(error.code)?404:error.code==='mapping_invalid'?409:503).send({error:{code:error.code}});
      if(error instanceof SheetsAccessError)return reply.code(error.code==='access_denied'?403:503).send({error:{code:error.code==='unavailable'?'sheets_unavailable':error.code}});
      throw error;
    }
  };
}
