import type { CellComment, EditCommentView, EditTarget } from './ports/expense-cell-edit.js';
function timestamp(value:string):bigint|null {
  const match=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,9}))?Z$/.exec(value);if(!match)return null;
  const millis=Date.parse(match[1]+'Z');if(!Number.isFinite(millis)||new Date(millis).toISOString().slice(0,19)!==match[1])return null;
  return BigInt(millis)*1000000n+BigInt((match[2]??'').padEnd(9,'0'));
}
export function latestEditComment(comments:CellComment[],target:EditTarget):{view:EditCommentView;selected?:CellComment} {
  const relevant=comments.filter(c=>c.range.sheetId===target.sheetId&&c.range.startRow<=target.row&&c.range.endRow>=target.row&&c.range.startColumn<=target.column&&c.range.endColumn>=target.column);
  if(!relevant.length)return {view:{state:'none',text:null}};
  const blocked=(reason:string,text:string|null=null)=>({view:{state:'readonly' as const,text,reason}});
  if(relevant.some(c=>c.range.startRow!==target.row||c.range.endRow!==target.row||c.range.startColumn!==target.column||c.range.endColumn!==target.column))return blocked('shared_anchor');
  const ordered=relevant.map(comment=>({comment,time:timestamp(comment.head.createdAt)}));
  if(ordered.some(item=>item.time===null))return blocked('ambiguous_latest');
  ordered.sort((a,b)=>a.time!>b.time!?-1:a.time!<b.time!?1:0);
  if(ordered.length>1&&ordered[0]!.time===ordered[1]!.time)return blocked('ambiguous_latest');
  const selected=ordered[0]!.comment;
  if(selected.status!=='OPEN'||selected.head.deleted||!selected.head.authorIsCaller)return blocked('comment_readonly',selected.head.content);
  return {view:{state:'editable',text:selected.head.content},selected};
}
