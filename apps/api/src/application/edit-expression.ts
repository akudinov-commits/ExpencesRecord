import { EditError } from './ports/expense-cell-edit.js';
import type { EditRow } from './ports/expense-cell-edit.js';
import type { CurrencyBinding, SheetCell } from './ports/workbook.js';
import { buildExpenseTerm } from './expense-formula.js';
export interface FormulaReference { key: string; sheet: string; row: number; column: number }
type Node = { kind: 'number'; raw: string } | { kind: 'ref'; ref: FormulaReference } | { kind: 'unary'; op: string; child: Node } | { kind: 'binary'; op: string; left: Node; right: Node } | { kind: 'call'; name: string; args: Node[] };
type Token = { kind: 'number' | 'ref' | 'name' | 'symbol' | 'end'; raw: string; ref?: FormulaReference };
const invalid = (reason='syntax'): never => { throw new EditError('invalid_formula',reason); };
export function referenceKey(sheet: string, row: number, column: number): string { return `${sheet.toLowerCase()}!${column}:${row}`; }
class Parser {
  private position=1; private count=0; private token:Token;
  constructor(private readonly source:string,private readonly sheet:string) {
    if(!source.startsWith('=')||source.length>8000||source.length<2)invalid();
    this.token=this.next();
  }
  private reference(raw:string,sheet:string):Token {
    const match=/^\$?([A-Za-z]{1,3})\$?([1-9]\d{0,7})$/.exec(raw);if(!match||!sheet||sheet.length>100||sheet.includes('[')||sheet.includes(']')||[...sheet].some(c=>c.charCodeAt(0)<32))return invalid('reference');
    const column=[...match[1]!.toUpperCase()].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0),row=Number(match[2]);
    if(column>18278||row>10000000)return invalid('reference');
    return {kind:'ref',raw,ref:{key:referenceKey(sheet,row,column),sheet,row,column}};
  }
  private next():Token {
    while(this.position<this.source.length&&/\s/.test(this.source[this.position]!))this.position++;
    if(this.position>=this.source.length)return {kind:'end',raw:''};
    if(++this.count>2048)return invalid('limit');
    const rest=this.source.slice(this.position);
    if('+-*/(),'.includes(rest[0]!)){this.position++;return {kind:'symbol',raw:rest[0]!};}
    const numeric=/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest);
    if(numeric){this.position+=numeric[0].length;if(!Number.isFinite(Number(numeric[0])))return invalid('nonfinite');return {kind:'number',raw:numeric[0]};}
    const qualified=/^(?:'((?:[^']|'')+)'|([\p{L}_][\p{L}\p{N}_]*))!([$A-Za-z][$A-Za-z0-9]*)/u.exec(rest);
    if(qualified){this.position+=qualified[0].length;return this.reference(qualified[3]!, (qualified[1]??qualified[2]!).replaceAll("''","'"));}
    const ref=/^\$?[A-Za-z]{1,3}\$?[1-9]\d{0,7}/.exec(rest);
    if(ref){this.position+=ref[0].length;return this.reference(ref[0],this.sheet);}
    const name=/^[A-Za-z_]+/.exec(rest);
    if(name){this.position+=name[0].length;return {kind:'name',raw:name[0].toUpperCase()};}
    return invalid();
  }
  private advance():Token {const result=this.token;this.token=this.next();return result;}
  private at(value:string):boolean{return this.token.kind==='symbol'&&this.token.raw===value;}
  private atom(depth:number):Node {
    if(depth>32)return invalid('limit');
    if(this.at('+')||this.at('-')){const op=this.advance().raw;return {kind:'unary',op,child:this.atom(depth+1)};}
    if(this.at('(')){this.advance();const result=this.sum(depth+1);if(!this.at(')'))return invalid();this.advance();return result;}
    if(this.token.kind==='number')return {kind:'number',raw:this.advance().raw};
    if(this.token.kind==='ref')return {kind:'ref',ref:this.advance().ref!};
    if(this.token.kind==='name') {
      const name=this.advance().raw;if(!['SUM','ROUND'].includes(name)||!this.at('('))return invalid('function');
      this.advance();const args=[this.sum(depth+1)];
      while(this.at(',')){this.advance();args.push(this.sum(depth+1));if(args.length>20)return invalid('limit');}
      if(!this.at(')')||(name==='ROUND'&&args.length>2))return invalid();this.advance();
      return {kind:'call',name,args};
    }
    return invalid();
  }
  private product(depth:number):Node {let left=this.atom(depth);while(this.at('*')||this.at('/')){const op=this.advance().raw;left={kind:'binary',op,left,right:this.atom(depth)};}return left;}
  private sum(depth:number):Node {let left=this.product(depth);while(this.at('+')||this.at('-')){const op=this.advance().raw;left={kind:'binary',op,left,right:this.product(depth)};}return left;}
  parse():Node {const result=this.sum(0);if(this.token.kind!=='end')return invalid();return result;}
}
function refs(node:Node,result=new Map<string,FormulaReference>()):Map<string,FormulaReference> {
  if(node.kind==='ref')result.set(node.ref.key,node.ref);
  if(node.kind==='unary')refs(node.child,result);
  if(node.kind==='binary'){refs(node.left,result);refs(node.right,result);}
  if(node.kind==='call')node.args.forEach(arg=>refs(arg,result));
  if(result.size>64)invalid('limit');return result;
}
export function editReferences(formula:string,sheet:string):FormulaReference[]{return [...refs(new Parser(formula,sheet).parse()).values()];}
export function validateEditFormula(formula:string,sheet:string,allowed:Set<string>,values:Map<string,number>,self:string):void {
  const root=new Parser(formula,sheet).parse();refs(root);
  function evaluate(node:Node):number {
    let value:number;
    if(node.kind==='number')value=Number(node.raw);
    else if(node.kind==='ref') {
      if(node.ref.key===self||!allowed.has(node.ref.key))return invalid('reference');
      const actual=values.get(node.ref.key);if(actual===undefined||!Number.isFinite(actual))return invalid('precedent');value=actual;
    } else if(node.kind==='unary')value=(node.op==='-'?-1:1)*evaluate(node.child);
    else if(node.kind==='binary') {
      const left=evaluate(node.left),right=evaluate(node.right);if(node.op==='/'&&right===0)return invalid('division_by_zero');
      value=node.op==='+'?left+right:node.op==='-'?left-right:node.op==='*'?left*right:left/right;
    } else {
      const args=node.args.map(evaluate);
      if(node.name==='SUM')value=args.reduce((a,b)=>a+b,0);
      else {const places=args[1]??0;if(!Number.isInteger(places)||Math.abs(places)>6)return invalid('round_places');value=Math.sign(args[0]!)*Math.round(Math.abs(args[0]!)*10**places)/10**places;}
    }
    if(!Number.isFinite(value))return invalid('nonfinite');return value;
  }
  evaluate(root);
}
function editAmount(raw:string):string {
  if(raw.length>32||!/^\d+(?:\.\d{1,6})?$/.test(raw))throw new EditError('invalid_amount');
  const [integer='',fraction='']=raw.split('.');const whole=integer.replace(/^0+(?=\d)/,'');if(whole.length>9)throw new EditError('invalid_amount');
  const decimal=fraction.replace(/0+$/,'');return whole+(decimal?'.'+decimal:'');
}
function term(amount:string,input:CurrencyBinding,storage:CurrencyBinding,sheet:string):string {
  const normalized=editAmount(amount);
  return normalized==='0'?buildExpenseTerm('1',input,storage,sheet).replace('1','0'):buildExpenseTerm(normalized,input,storage,sheet);
}
export function buildEditFormula(rows:EditRow[],currencies:CurrencyBinding[],storage:string,sheet:string):string {
  if(!rows.length||rows.length>20)throw new EditError('invalid_amount');
  const native=currencies.find(c=>c.code===storage);if(!native)throw new EditError('unsupported_edit');
  const formula='='+rows.map(row=>{const input=currencies.find(c=>c.code===row.currency);if(!input)throw new EditError('invalid_amount');return `(${term(row.amount,input,native,sheet)})`;}).join('+');
  if(formula.length>8000)return invalid('limit');return formula;
}
function shape(node:Node):string {
  if(node.kind==='number')return '#';if(node.kind==='ref')return node.ref.key;
  if(node.kind==='unary'&&node.op==='+')return shape(node.child);
  if(node.kind==='binary')return `${node.op}(${shape(node.left)},${shape(node.right)})`;
  return '?';
}
function expand(node:Node):Node[] {
  if(node.kind==='binary'&&node.op==='+')return [...expand(node.left),...expand(node.right)];
  if(node.kind==='binary'&&['*','/'].includes(node.op)) {
    const left=expand(node.left),right=node.op==='*'?expand(node.right):[node.right];
    if(left.length*right.length>20)return invalid('limit');return left.flatMap(a=>right.map(b=>({kind:'binary' as const,op:node.op,left:a,right:b})));
  }
  return [node];
}
function numbers(node:Node):string[]{if(node.kind==='number')return [node.raw];if(node.kind==='binary')return [...numbers(node.left),...numbers(node.right)];if(node.kind==='unary'&&node.op==='+')return numbers(node.child);return [];}
export function recognizeEditRows(cell:SheetCell,currencies:CurrencyBinding[],storage:string,sheet:string):EditRow[]|null {
  try {
    if(cell.error)return null;
    const source=cell.formula??(typeof cell.value==='number'?`=${cell.value}`:'');if(!source)return null;
    const root=new Parser(source,sheet).parse();const parts=expand(root);if(!parts.length||parts.length>20)return null;
    const native=currencies.find(c=>c.code===storage);if(!native)return null;
    const rows:EditRow[]=[];
    for(const part of parts) {
      const values=numbers(part);if(values.length!==1)return null;const amount=values[0]!;editAmount(amount);
      const matching=currencies.filter(currency=>shape(new Parser('='+buildExpenseTerm('1',currency,native,sheet),sheet).parse())===shape(part));
      if(matching.length!==1)return null;rows.push({amount,currency:matching[0]!.code});
    }
    return rows;
  }catch(error){if(error instanceof EditError||error instanceof Error&&error.message==='unsupported_formula')return null;throw error;}
}
