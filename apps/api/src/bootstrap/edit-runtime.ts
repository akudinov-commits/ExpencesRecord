import {OAuth2Client} from 'google-auth-library';
import {ExpenseCellEdit} from '../application/expense-cell-edit.js';
import type {EditDependencies} from '../application/expense-cell-edit.js';
import type {MappingConfiguration} from '../application/ports/workbook.js';
import {SheetsAccessError} from '../application/ports/sheets-access.js';
import {GoogleSheetsCredentials} from '../infrastructure/sheets-access.js';
import {GoogleSheetReader} from '../infrastructure/sheet-reader.js';
import {GoogleExpenseCommentReader} from '../infrastructure/expense-comment-reader.js';
import {GoogleExpenseWriter} from '../infrastructure/expense-writer.js';
import {expenseFingerprint} from '../infrastructure/expense-fingerprint.js';
import {systemClock} from '../infrastructure/auth-crypto.js';
import {MappingConfigurationError,parseMappingConfiguration} from './mapping-config.js';
import type {AuthRuntimeConfiguration} from './auth-config.js';
export function createExpenseCellEditOperations(environment:NodeJS.ProcessEnv,auth:Pick<AuthRuntimeConfiguration,'allowedSubject'|'secondAllowedSubject'|'clientId'|'clientSecret'>,dependencies:Partial<EditDependencies>={}) {
  const raw=environment.EXPENSE_WORKBOOKS_JSON;let loaded=false,configuration:MappingConfiguration|null=null;
  const mapping=dependencies.mapping??{get:()=>{if(!loaded){try{configuration=parseMappingConfiguration({EXPENSE_WORKBOOKS_JSON:raw});}catch(error){if(!(error instanceof MappingConfigurationError))throw error;configuration=null;}loaded=true;}return configuration;}};
  function credentials(permission:'read'|'write') {
    const token=environment[permission==='read'?'GOOGLE_SHEETS_REFRESH_TOKEN':'GOOGLE_SHEETS_WRITE_REFRESH_TOKEN']?.trim();let adapter:GoogleSheetsCredentials|undefined;
    return {get:async()=>{if(!token)throw new SheetsAccessError('reconnect_required');adapter??=new GoogleSheetsCredentials(new OAuth2Client({clientId:auth.clientId,clientSecret:auth.clientSecret,transporterOptions:{timeout:10000,retry:false}}),{clientId:auth.clientId,refreshToken:token,permission},systemClock);return adapter.get();}};
  }
  return new ExpenseCellEdit({allowedSubject:auth.allowedSubject,secondAllowedSubject:auth.secondAllowedSubject,writesEnabled:environment.EXPENSE_WRITES_ENABLED==='true'&&(!!dependencies.writeCredentials||!!environment.GOOGLE_SHEETS_WRITE_REFRESH_TOKEN?.trim())},{mapping,reader:dependencies.reader??new GoogleSheetReader(),comments:dependencies.comments??new GoogleExpenseCommentReader(),writer:dependencies.writer??new GoogleExpenseWriter(),fingerprint:dependencies.fingerprint??expenseFingerprint,readCredentials:dependencies.readCredentials??credentials('read'),writeCredentials:dependencies.writeCredentials??credentials('write')});
}
