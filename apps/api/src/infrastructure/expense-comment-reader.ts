import type { Rectangle } from '../application/ports/workbook.js';
import type { CellComment, CommentPost, EditTarget, ExpenseCommentReader } from '../application/ports/expense-cell-edit.js';
import { SheetsAccessError } from '../application/ports/sheets-access.js';
const unavailable=():never=>{throw new SheetsAccessError('unavailable');};
function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))return unavailable();return value as Record<string,unknown>;}
function array(value:unknown,max=256):unknown[]{if(!Array.isArray(value)||value.length>max)return unavailable();return value;}
function text(value:unknown,max:number,empty=false):string{if(typeof value!=='string'||value.length>max||(!empty&&!value))return unavailable();return value;}
function id(value:unknown):string{const result=text(value,512);if([...result].some(c=>c.charCodeAt(0)<=32||c.charCodeAt(0)===127))return unavailable();return result;}
function index(value:unknown,max=10000000):number{if(!Number.isSafeInteger(value)||Number(value)<0||Number(value)>max)return unavailable();return Number(value);}
function post(value:unknown):CommentPost {
  const raw=object(value),author=raw.author===undefined?{}:object(raw.author);
  return {id:id(raw.postId),content:text(raw.content??'',8192,true),authorIsCaller:author.me===true,createdAt:text(raw.createTime??'',64,true),updatedAt:text(raw.updateTime??'',64,true),deleted:raw.deleted===true,action:text(raw.commentAction??'',64,true)};
}
export class GoogleExpenseCommentReader implements ExpenseCommentReader {
  constructor(private readonly request:typeof fetch=fetch) {}
  async read(target:EditTarget,token:string):Promise<CellComment[]> {
    return this.readRectangle(target.spreadsheetId,target.sheetTitle,target.sheetId,{startRow:target.row,endRow:target.row,startColumn:target.column,endColumn:target.column},token);
  }
  async readRectangle(spreadsheetId:string,sheetTitle:string,sheetId:number,rectangle:Rectangle,token:string):Promise<CellComment[]> {
    try {
      const target={spreadsheetId,sheetTitle,sheetId};
      if(!/^[A-Za-z0-9_-]{10,200}$/.test(target.spreadsheetId)||!token||/\s/.test(token)||!target.sheetTitle||target.sheetTitle.length>100||[...target.sheetTitle].some(c=>c.charCodeAt(0)<32))return unavailable();
      const {startRow,endRow,startColumn,endColumn}=rectangle;
      if(index(startRow)<1||index(endRow)<startRow||index(startColumn,18278)<1||index(endColumn,18278)<startColumn||(endRow-startRow+1)*(endColumn-startColumn+1)>20000)return unavailable();index(target.sheetId,2147483647);
      const letters=(value:number):string=>{let column='',n=value;while(n>0){column=String.fromCharCode(65+(n-1)%26)+column;n=Math.floor((n-1)/26);}return column;};
      const url=new URL(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(target.spreadsheetId)}`);
      url.searchParams.set('commentsViewMode','COMMENTS_VIEW_MODE_INCLUDED');
      url.searchParams.set('ranges',`'${target.sheetTitle.replaceAll("'","''")}'!${letters(startColumn)}${startRow}:${letters(endColumn)}${endRow}`);
      url.searchParams.set('includeGridData','false');
      url.searchParams.set('fields','commentsViewMode,sheets(properties(sheetId,title),commentAnchors(anchorId,range)),comments(commentId,anchorId,status,headPost(postId,content,author(me),createTime,updateTime,deleted,commentAction),replies(postId,content,author(me),createTime,updateTime,deleted,commentAction))');
      const response=await this.request(url.toString(),{method:'GET',redirect:'error',headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(15000)});
      if(response.status!==200){await response.body?.cancel();throw new SheetsAccessError(response.status===401?'reconnect_required':[403,404].includes(response.status)?'access_denied':'unavailable');}
      if(!response.body||Number(response.headers.get('content-length'))>2*1024*1024)return unavailable();
      const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0;
      try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2*1024*1024){await reader.cancel();return unavailable();}chunks.push(value);}}finally{reader.releaseLock();}
      const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
      const body=object(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
      if(body.commentsViewMode!=='COMMENTS_VIEW_MODE_INCLUDED')return unavailable();
      const sheets=array(body.sheets,1);if(sheets.length!==1)return unavailable();const sheet=object(sheets[0]),properties=object(sheet.properties);
      if((properties.sheetId??0)!==target.sheetId||properties.title!==target.sheetTitle)return unavailable();
      const anchors=new Map<string,CellComment['range']>();
      for(const item of array(sheet.commentAnchors??[],128)) {
        const anchor=object(item),key=id(anchor.anchorId),range=object(anchor.range);
        const normalized={sheetId:index(range.sheetId??0,2147483647),startRow:index(range.startRowIndex??0)+1,endRow:index(range.endRowIndex),startColumn:index(range.startColumnIndex??0,18278)+1,endColumn:index(range.endColumnIndex,18278)};
        if(anchors.has(key)||normalized.startRow>normalized.endRow||normalized.startColumn>normalized.endColumn||normalized.sheetId!==target.sheetId)return unavailable();anchors.set(key,normalized);
      }
      const seen=new Set<string>(),result:CellComment[]=[];let posts=0;
      for(const item of array(body.comments??[],128)) {
        const raw=object(item),key=id(raw.commentId),anchorId=id(raw.anchorId),range=anchors.get(anchorId);
        if(!range||seen.has(key))return unavailable();seen.add(key);
        const replies=array(raw.replies??[]).map(post);posts+=1+replies.length;if(posts>512)return unavailable();
        const head=post(raw.headPost);if(new Set([head.id,...replies.map(p=>p.id)]).size!==1+replies.length)return unavailable();
        result.push({id:key,anchorId,range,status:text(raw.status??'',64,true),head,replies});
      }
      if(new Set(result.map(item=>item.anchorId)).size!==anchors.size)return unavailable();
      return result;
    }catch(error){if(error instanceof SheetsAccessError)throw error;return unavailable();}
  }
}
