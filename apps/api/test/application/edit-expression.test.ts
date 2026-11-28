import { expect, test } from 'vitest';
import { buildEditFormula, editReferences, recognizeEditRows, validateEditFormula } from '../../src/application/edit-expression.js';
import type { CurrencyBinding } from '../../src/application/ports/workbook.js';
const sheet='Synthetic January';
const currencies: CurrencyBinding[]=[{code:'KZT',rate:null},{code:'AED',rate:{sheetTitle:sheet,row:39,column:6,operation:'multiply'}},{code:'UAH',rate:{sheetTitle:sheet,row:38,column:6,operation:'multiply'}}];
const key=(row=39,column=6)=>`${sheet.toLowerCase()}!${column}:${row}`;
function validate(formula:string) { return validateEditFormula(formula,sheet,new Set([key(),key(38)]),new Map([[key(),7],[key(38),2]]),key(16,3)); }
test('recognizes ordered native and FX rows without inferring historical numeric rates',()=>{
 expect(recognizeEditRows({row:16,column:3,value:201,formula:'=12+13+14*F39'},currencies,'KZT',sheet)).toEqual([{amount:'12',currency:'KZT'},{amount:'13',currency:'KZT'},{amount:'14',currency:'AED'}]);
 expect(recognizeEditRows({row:16,column:3,value:105,formula:'=(5+10)*$F$39'},currencies,'KZT',sheet)).toEqual([{amount:'5',currency:'AED'},{amount:'10',currency:'AED'}]);
 expect(recognizeEditRows({row:16,column:3,value:0},currencies,'KZT',sheet)).toEqual([{amount:'0',currency:'KZT'}]);
 expect(recognizeEditRows({row:16,column:3,value:25,formula:'=(5*$F$39)/$F$38'},currencies,'UAH',sheet)).toEqual([{amount:'5',currency:'AED'}]);
});
test.each(['=(12+13)*F39-5','=ROUND(12,2)','=5*7','=5+1e2','=-5','=5*F40','=(100+5','=SUM(A1:A9)'])('leaves %s as exact custom content',formula=>{
 expect(recognizeEditRows({row:16,column:3,value:5,formula},currencies,'KZT',sheet)).toBeNull();
});
test('ambiguous mapped rates remain custom instead of guessing a currency',()=>{
 expect(recognizeEditRows({row:16,column:3,value:35,formula:'=5*F39'},[...currencies,{code:'USD',rate:currencies[1]!.rate}],'KZT',sheet)).toBeNull();
});
test('builds complete mixed/native-storage terms, including zero, without changing Add positivity',()=>{
 expect(buildEditFormula([{amount:'0',currency:'KZT'},{amount:'10.50',currency:'AED'}],currencies,'KZT',sheet)).toBe('=(0)+(10.5*$F$39)');
 expect(buildEditFormula([{amount:'5',currency:'AED'}],currencies,'UAH',sheet)).toBe('=((5*$F$39)/$F$38)');
});
test('extracts normalized configured-sheet single-cell references without merging text',()=>{
 expect(editReferences("=SUM(5,'Synthetic January'!$F$39)/F38",sheet)).toEqual([{key:key(),sheet,row:39,column:6},{key:key(38),sheet,row:38,column:6}]);
});
test.each(['=12+13+14*F39','=ROUND(SUM(5,10)*F39,2)','=1e2 / (F39+1)','=ROUND(-125,-1)','=0','=SUM(1,2,3)'])('validates complete permitted custom %s',formula=>expect(()=>validate(formula)).not.toThrow());
test.each(['=(100+5','=5/0','=SUM()','=ROUND(5,1.5)','=ROUND(5,7)','=IMPORTDATA("x")','=SUM(A1:A9)','=F40','=C16','=1e309','=SUM(1,,2)','=1&2','=1=1','=5;6',"='[book]Tab'!F39",'='+ '('.repeat(34)+'1'+')'.repeat(34)])('rejects unsafe/malformed %s before writes',formula=>expect(()=>validate(formula)).toThrow());
test('rejects unavailable precedents, excessive references and non-finite intermediates',()=>{
 expect(()=>validateEditFormula('=F39',sheet,new Set([key()]),new Map(),key(16,3))).toThrow();
 expect(()=>validate('=1e308*1e308')).toThrow();
 expect(()=>editReferences('='+Array.from({length:65},(_,i)=>`F${i+1}`).join('+'),sheet)).toThrow();
});
