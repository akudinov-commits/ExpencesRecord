import {expect,test} from 'vitest';
import {recognizeDeduction} from '../../src/application/edit-expression.js';
import type {CurrencyBinding} from '../../src/application/ports/workbook.js';
const categories=[{id:'primary',column:3},{id:'alcohol',column:14},{id:'other',column:15}];
test('recognizes a single same-day whole-cell subtraction independent of reference spelling',()=>{
 for(const formula of ['=100-N12',"=100-'Synthetic'!$N$12"])expect(recognizeDeduction(formula,'Synthetic',12,categories)).toEqual({state:'linked',categoryId:'alcohol',base:'=100'});
});
test('does not recognize duplicate or scaled deductions as manageable',()=>{
 for(const formula of ['=100-N12-N12','=(100-N12)*F39','=100-N12-O12'])expect(recognizeDeduction(formula,'Synthetic',12,categories)).toEqual({state:'custom'});
});
test('classifies a numeric expense without a link as none',()=>expect(recognizeDeduction('=(100)+(25)','Synthetic',12,categories)).toEqual({state:'none'}));
test('recognizes configured currency conversion and rejects unknown base references',()=>{
 const currencies:CurrencyBinding[]=[{code:'KZT',rate:null},{code:'AED',rate:{sheetTitle:'Synthetic',row:39,column:6,operation:'multiply'}}];
 const mapped=[{id:'primary',column:3,storageCurrency:'KZT'},{id:'alcohol',column:14,storageCurrency:'AED'}];
 expect(recognizeDeduction('=100-(N12*F39)','Synthetic',12,mapped,currencies,'KZT')).toEqual({state:'linked',categoryId:'alcohol',base:'=100'});
 expect(recognizeDeduction('=100+Z12-N12','Synthetic',12,mapped,currencies,'AED')).toEqual({state:'custom'});
});
test('recognizes a deduction embedded within wrapped additive terms without losing the base',()=>{
 expect(recognizeDeduction('=(100-N12)+(25)','Synthetic',12,categories)).toEqual({state:'linked',categoryId:'alcohol',base:'=(100)+(25)'});
 expect(recognizeDeduction("=100-N12-'Synthetic'!$N$12",'Synthetic',12,categories)).toEqual({state:'custom'});
});
