import type { SheetCell } from './ports/workbook.js';
import { editReferences, validateEditFormula } from './edit-expression.js';
export interface DeductionDependencyNode { key:string; sheet:string; row:number; column:number; kind:'category'|'rate' }
export class DeductionDependencyError extends Error { constructor(){super('unsupported_deduction');} }
export async function inspectDeductionDependencies(formula:string,sheet:string,self:string,allowed:Map<string,DeductionDependencyNode>,read:(node:DeductionDependencyNode)=>Promise<SheetCell|undefined>):Promise<unknown[]> {
 const visited=new Map<string,{node:DeductionDependencyNode;cell:SheetCell|null;value:number}>(),active=new Set<string>();
 async function visit(key:string,depth:number):Promise<number>{
  if(depth>64||key===self||active.has(key))throw new DeductionDependencyError();
  const existing=visited.get(key);if(existing)return existing.value;
  const node=allowed.get(key);if(!node||visited.size+active.size>=200)throw new DeductionDependencyError();
  active.add(key);const cell=await read(node);
  if(cell&&(cell.row!==node.row||cell.column!==node.column||cell.error))throw new DeductionDependencyError();
  const blank=!cell||!cell.formula&&(cell.value===null||cell.value==='');
  if(blank&&node.kind==='rate')throw new DeductionDependencyError();
  const value=blank?0:cell?.value;if(typeof value!=='number'||!Number.isFinite(value)||node.kind==='rate'&&value<=0)throw new DeductionDependencyError();
  if(cell?.formula){const references=editReferences(cell.formula,node.sheet),values=new Map<string,number>();for(const ref of references)values.set(ref.key,await visit(ref.key,depth+1));validateEditFormula(cell.formula,node.sheet,new Set(allowed.keys()),values,key);}
  active.delete(key);visited.set(key,{node,cell:cell??null,value});return value;
 }
 const references=editReferences(formula,sheet),values=new Map<string,number>();for(const ref of references)values.set(ref.key,await visit(ref.key,1));
 validateEditFormula(formula,sheet,new Set(allowed.keys()),values,self);
 return [...visited.values()].sort((a,b)=>a.node.key.localeCompare(b.node.key));
}
