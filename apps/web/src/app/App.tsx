import type { ApiResult } from '../api/expenses.js';
import type { OverviewResult } from '../api/expense-overview.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createAuthClient } from '../api/auth.js';
import type { AuthClient, SessionResult } from '../api/auth.js';
import { createExpenseClient } from '../api/expenses.js';
import type { ExpenseClient } from '../api/expenses.js';
import { ExpenseScreen } from '../features/expenses/ExpenseScreen.js';
import type { ExpenseNavigation } from '../features/expenses/ExpenseScreen.js';
import { AppNavigation } from '../ui/AppNavigation.js';
import { Notice, Status } from '../ui/components.js';
import { browserAppearanceSetting } from '../features/options/appearance.js';

const defaultClient = createAuthClient();
const defaultExpenseClient = createExpenseClient();
type View = SessionResult | { state: 'loading' };
function callbackMessage(): string {
  switch (new URLSearchParams(window.location.search).get('auth')) {
    case 'denied': return 'This Google account does not have access.';
    case 'failed': return 'Sign-in was not completed. Try again.';
    case 'unavailable': return 'Google sign-in is temporarily unavailable. Try again.';
    default: return '';
  }
}

export default function App({ client = defaultClient, expenseClient = defaultExpenseClient, overviewReader }: { client?: AuthClient; expenseClient?: ExpenseClient; overviewReader?: (month: string) => Promise<ApiResult<OverviewResult>> }) {
  const [view, setView] = useState<View>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState(callbackMessage);
  const [alertOccurrence, setAlertOccurrence] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [expenseBusy, setExpenseBusy] = useState(false);
  const busy = useRef(false); const logoutPending = useRef(false); const navigation = useRef<ExpenseNavigation>(null); const [homeCurrent, setHomeCurrent] = useState(true);
  const onBusyChange = useCallback((value: boolean) => { busy.current = value; setExpenseBusy(value); }, []);
  const [initialAppearance] = useState(() => browserAppearanceSetting().read());
  useEffect(() => { document.documentElement.dataset.theme = initialAppearance; }, [initialAppearance]);
  useEffect(() => {
    let active = true;
    void client.session().then((result) => { if (active) setView(result); });
    return () => { active = false; };
  }, [client, attempt]);

  async function logout() {
    if (view.state !== 'allowed' || busy.current) return;
    busy.current = true; logoutPending.current = true;
    setSigningOut(true);
    const result = await client.logout(view.csrfToken);
    busy.current = false; logoutPending.current = false;
    setSigningOut(false);
    if (result === 'failed') { setAlertOccurrence(value=>value+1); setMessage('Could not sign out. Try again.'); return; }
    setMessage(result === 'expired' ? 'Your sign-in expired. Sign in again.' : '');
    setView({ state: 'signed-out' });
  }
  const alert = view.state === 'denied' ? 'This Google account does not have access.'
    : view.state === 'unavailable' ? 'Could not check your sign-in. Try again.' : message;

  if (view.state === 'allowed') return <main className="expense-shell"><AppNavigation homeCurrent={homeCurrent} disabled={expenseBusy||signingOut} onHome={()=>{if(!busy.current)navigation.current?.home();}} actions={[{label:'Settings',icon:'settings',onSelect:()=>{if(!busy.current)navigation.current?.settings();}},{label:'Statistics',icon:'statistics',onSelect:()=>{if(!busy.current)navigation.current?.statistics();}},{label:'Expense overview',icon:'overview',onSelect:()=>{if(!busy.current)navigation.current?.overview();}},{label:'Sign out',icon:'exit',separated:true,onSelect:()=>{void logout();}},{label:'About',icon:'info',compact:true,onSelect:()=>{if(!busy.current)navigation.current?.about();}}]} />
    {signingOut&&<Status busy>Signing out…</Status>}{alert&&<Notice occurrence={alertOccurrence} tone="error">{alert}</Notice>}<ExpenseScreen ref={navigation} {...(overviewReader ? { overviewReader } : {})} client={expenseClient} csrfToken={view.csrfToken} onBusyChange={onBusyChange} externalBlocked={busy} logoutPending={logoutPending} locked={signingOut} onHomeCurrentChange={setHomeCurrent} /></main>;

  return (
    <main className="shell">
      <section className="intro" aria-labelledby="app-title">
        <img className="brand-mark" src="/icons/receipt-192.png" alt="" />
        <h1 id="app-title">ExpencesRecord</h1>
        <p>Keep track of everyday spending.</p>
        <div className="auth-panel">
          {view.state === 'loading' ? <Status busy>Checking your sign-in…</Status> : <>
            {alert && <Notice occurrence={alertOccurrence} tone="error">{alert}</Notice>}
            {view.state === 'unavailable' ? <button type="button" onClick={() => { setView({ state: 'loading' }); setAttempt((value) => value + 1); }}>Try again</button>
              : <><p>Sign in with your Google account to continue.</p><a className="primary-action" href="/api/auth/login">Sign in with Google</a></>}
          </>}
        </div>
        <nav className="public-links" aria-label="Information">
          <a href="/about.html">About</a>
          <a href="/privacy.html">Privacy Policy</a>
          <a href="/terms.html">Terms of Use</a>
        </nav>
      </section>
    </main>
  );
}
