import {expect,test} from 'vitest';
import {latestEditComment} from '../../src/application/edit-comments.js';
import type {CellComment,EditTarget} from '../../src/application/ports/expense-cell-edit.js';
const target:EditTarget={spreadsheetId:'synthetic-workbook-id',sheetId:0,sheetTitle:'Synthetic',row:16,column:3};
function thread(id:string,time:string):CellComment{return {id,anchorId:'anchor-'+id,range:{sheetId:0,startRow:16,endRow:16,startColumn:3,endColumn:3},status:'OPEN',head:{id:'post-'+id,content:'Synthetic '+id,authorIsCaller:true,createdAt:time,updatedAt:time,deleted:false,action:''},replies:[]};}
const early='2026-11-01T10:00:00.000000001Z',late='2026-11-01T10:00:00.000000002Z';
test('complete absence allows a first optional comment',()=>expect(latestEditComment([],target).view).toEqual({state:'none',text:null}));
test('newest head by full creation timestamp wins, not provider order, edit time or replies',()=>{
 const old=thread('old',early),recent=thread('new',late);old.head.updatedAt='2026-11-28T10:00:00Z';old.replies=[{...old.head,id:'reply',createdAt:'2026-11-29T10:00:00Z'}];
 expect(latestEditComment([recent,old],target)).toEqual({view:{state:'editable',text:'Synthetic new'},selected:recent});
 expect(latestEditComment([old,recent],target).selected?.id).toBe('new');
});
test.each(['tie','missing','resolved','deleted','other-author','overlap'])('latest %s cannot fall back to an older editable head',state=>{
 const old=thread('old',early),recent=thread('new',late);
 if(state==='tie')old.head.createdAt=late;
 if(state==='missing')recent.head.createdAt='';
 if(state==='resolved')recent.status='RESOLVED';
 if(state==='deleted')recent.head.deleted=true;
 if(state==='other-author')recent.head.authorIsCaller=false;
 if(state==='overlap')recent.range.endColumn=4;
 expect(latestEditComment([old,recent],target).view.state).toBe('readonly');
});
test('an unrelated anchor cannot be substituted for the exact cell',()=>{
 const unrelated=thread('other',late);unrelated.range.startRow=unrelated.range.endRow=17;
 expect(latestEditComment([unrelated],target).view.state).toBe('none');
});
