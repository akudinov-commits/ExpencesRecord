import {GoogleSheetReader} from '../../src/infrastructure/sheet-reader.js';
import {expect,test,vi} from 'vitest';
import {GoogleExpenseCommentReader} from '../../src/infrastructure/expense-comment-reader.js';
import {GoogleExpenseWriter} from '../../src/infrastructure/expense-writer.js';
const target={spreadsheetId:'synthetic-workbook-id',sheetId:0,sheetTitle:'Synthetic January',row:16,column:3};
const payload={commentsViewMode:'COMMENTS_VIEW_MODE_INCLUDED',sheets:[{properties:{sheetId:0,title:target.sheetTitle},commentAnchors:[{anchorId:'anchor',range:{sheetId:0,startRowIndex:15,endRowIndex:16,startColumnIndex:2,endColumnIndex:3}}]}],comments:[{commentId:'thread',anchorId:'anchor',status:'OPEN',headPost:{postId:'head',content:'Synthetic text',author:{me:true},createTime:'2026-11-01T10:00:00Z',updateTime:'2026-11-02T10:00:00Z'},replies:[{postId:'reply',content:'Earlier reply',author:{me:false},createTime:'2026-11-02T10:00:00Z',updateTime:'2026-11-02T10:00:00Z'}]}]};
test('reads bounded native comments and normalizes raw anchors/heads/replies without choosing latest',async()=>{
 const request=vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(payload)));
 const result=await new GoogleExpenseCommentReader(request).read(target,'synthetic-token');
 expect(result).toEqual([{id:'thread',anchorId:'anchor',range:{sheetId:0,startRow:16,endRow:16,startColumn:3,endColumn:3},status:'OPEN',head:{id:'head',content:'Synthetic text',authorIsCaller:true,createdAt:'2026-11-01T10:00:00Z',updatedAt:'2026-11-02T10:00:00Z',deleted:false,action:''},replies:[{id:'reply',content:'Earlier reply',authorIsCaller:false,createdAt:'2026-11-02T10:00:00Z',updatedAt:'2026-11-02T10:00:00Z',deleted:false,action:''}]}]);
 const url=new URL(String(request.mock.calls[0]![0]));expect(url.searchParams.get('ranges')).toBe("'Synthetic January'!C16:C16");expect(url.searchParams.get('commentsViewMode')).toBe('COMMENTS_VIEW_MODE_INCLUDED');
 expect(request.mock.calls[0]![1]).toMatchObject({method:'GET',redirect:'error'});
});
test.each(['omitted','bad-anchor','bad-post','oversized','http','unanchored','duplicates'])('unreadable %s cannot masquerade as absence',async state=>{
 const body=structuredClone(payload);if(state==='omitted')body.commentsViewMode='COMMENTS_VIEW_MODE_OMITTED';
 if(state==='bad-anchor')body.sheets[0]!.commentAnchors[0]!.range.endRowIndex=0;
 if(state==='bad-post')body.comments[0]!.headPost.postId='';
 if(state==='unanchored')body.comments[0]!.anchorId='missing';
 if(state==='duplicates')body.comments.push(structuredClone(body.comments[0]!));
 const request=vi.fn<typeof fetch>().mockResolvedValue(new Response(state==='oversized'?'x'.repeat(2*1024*1024+1):JSON.stringify(body),{status:state==='http'?403:200}));
 await expect(new GoogleExpenseCommentReader(request).read(target,'synthetic-token')).rejects.toHaveProperty('code');expect(request).toHaveBeenCalledOnce();
});
test.each(['ALL_SAVED','ALL_FAILED_UNKNOWN_REASON','NO_UPDATES_REQUESTED'] as const)('updates only exact approved head; independent status %s',async state=>{
 const request=vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({spreadsheetId:target.spreadsheetId,replies:[{}],commentUpdateState:state})));
 const result=await new GoogleExpenseWriter(request).execute({...target,commentUpdate:{commentId:'thread',postId:'head',content:'Edited synthetic text'}},'synthetic-token');
 expect(result).toEqual({expense:'unchanged',comment:state==='ALL_SAVED'?'saved':state==='ALL_FAILED_UNKNOWN_REASON'?'failed':'unknown'});
 expect(JSON.parse(String(request.mock.calls[0]![1]?.body))).toEqual({requests:[{updateCommentPost:{commentId:'thread',postId:'head',content:'Edited synthetic text'}}]});
});
test('insert and update are mutually exclusive; unknown update is never replayed',async()=>{
 const request=vi.fn<typeof fetch>().mockRejectedValue(new Error('private-marker'));
 const writer=new GoogleExpenseWriter(request),commentUpdate={commentId:'thread',postId:'head',content:'text'};
 await writer.execute({...target,comment:'new',commentUpdate},'synthetic-token');expect(request).not.toHaveBeenCalled();
 expect(await writer.execute({...target,commentUpdate},'synthetic-token')).toMatchObject({expense:'unchanged',comment:'unknown'});expect(request).toHaveBeenCalledOnce();
});

test('sheet reader requests one bounded rectangle of native comments',async()=>{
 const request=vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(payload)));
 const reader=new GoogleSheetReader(request);
 const result=await reader.readComments(target.spreadsheetId,target.sheetTitle,target.sheetId,{startRow:15,endRow:17,startColumn:2,endColumn:4},'synthetic-token');
 expect(result).toHaveLength(1);expect(request).toHaveBeenCalledOnce();
 const url=new URL(String(request.mock.calls[0]![0]));
 expect(url.searchParams.get('ranges')).toBe("'Synthetic January'!B15:D17");
 expect(url.searchParams.get('commentsViewMode')).toBe('COMMENTS_VIEW_MODE_INCLUDED');
});


test.each([
 {startRow:0,endRow:1,startColumn:1,endColumn:1},
 {startRow:1,endRow:201,startColumn:1,endColumn:100},
 {startRow:2,endRow:1,startColumn:1,endColumn:1},
 {startRow:1,endRow:1,startColumn:1,endColumn:18279},
])('rejects invalid comment rectangle before any request: %j',async rectangle=>{
 const request=vi.fn<typeof fetch>();
 await expect(new GoogleSheetReader(request).readComments(target.spreadsheetId,target.sheetTitle,target.sheetId,rectangle,'synthetic-token')).rejects.toHaveProperty('code','unavailable');
 expect(request).not.toHaveBeenCalled();
});
