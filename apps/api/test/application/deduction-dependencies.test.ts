import {expect,test,vi} from 'vitest';
import {inspectDeductionDependencies} from '../../src/application/deduction-dependencies.js';
import {referenceKey} from '../../src/application/edit-expression.js';
const sheet='Synthetic', key=(column:number,row=12)=>referenceKey(sheet,row,column);
const allowed=new Map([[key(14),{key:key(14),sheet,row:12,column:14,kind:'category' as const}],[key(15),{key:key(15),sheet,row:12,column:15,kind:'category' as const}],[key(6,39),{key:key(6,39),sheet,row:39,column:6,kind:'rate' as const}]]);
test('accepts true blank category as zero while observing it',async()=>{
 const read=vi.fn(async()=>undefined);const result=await inspectDeductionDependencies('=100-N12',sheet,key(3),allowed,read);expect(result).toHaveLength(1);expect(read).toHaveBeenCalledOnce();
});
test('rejects transitive cycles and error or blank rate precedents',async()=>{
 await expect(inspectDeductionDependencies('=100-N12',sheet,key(3),allowed,async node=>node.column===14?{row:12,column:14,value:1,formula:'=O12'}:{row:12,column:15,value:1,formula:'=N12'})).rejects.toThrow();
 await expect(inspectDeductionDependencies('=100-N12*F39',sheet,key(3),allowed,async node=>node.column===14?{row:12,column:14,value:0}:undefined)).rejects.toThrow();
});
test('rejects unsupported dependencies and excessive depth without silently treating them as zero',async()=>{
 await expect(inspectDeductionDependencies('=N12',sheet,key(3),allowed,async()=>({row:12,column:14,value:1,formula:'=INDIRECT(1)'}))).rejects.toThrow();
 const nodes=new Map(Array.from({length:65},(_,i)=>{const row=i+1,k=key(14,row);return [k,{key:k,sheet,row,column:14,kind:'category' as const}];}));
 await expect(inspectDeductionDependencies('=N1',sheet,key(3),nodes,async node=>({row:node.row,column:14,value:1,formula:node.row<65?`=N${node.row+1}`:'=1'}))).rejects.toThrow();
});
test('rejects a dependency graph over 200 distinct cells',async()=>{
 const nodes=new Map(Array.from({length:201},(_,i)=>{const row=i+1,k=key(14,row);return [k,{key:k,sheet,row,column:14,kind:'category' as const}];}));
 await expect(inspectDeductionDependencies('=N1',sheet,key(3),nodes,async node=>{const children=[node.row*2,node.row*2+1].filter(row=>row<=201);return {row:node.row,column:14,value:1,formula:children.length?'='+children.map(row=>`N${row}`).join('+'):'=1'};})).rejects.toThrow();
});
