import { ArrowRight, CheckCircle2, LockKeyhole, Layers3 } from 'lucide-react';
import { useState } from 'react';

type Props = {
  onLogin: (username: string, password: string) => void;
  loading: boolean;
  error: string;
};

export default function LoginScreen({ onLogin, loading, error }: Props) {
  const [username, setUsername] = useState('viewer');
  const [password, setPassword] = useState('AsterloomViewer!2026');

  return (
    <main className="login-shell">
      <section className="login-showcase">
        <div className="login-brand">
          <span className="asterloom-mark" aria-hidden="true"><i/><i/><i/><b>A</b></span>
          <span className="login-wordmark">ASTERLOOM <b>27</b></span>
          <small>OPERATIONS, WITH INTENTION</small>
        </div>
        <div className="showcase-copy">
          <span className="showcase-kicker">A MORE CONNECTED WAY TO DELIVER</span>
          <h1>Less chasing.<br /><em>More forward.</em></h1>
          <p>A considered operations workspace for small teams that need a clearer view of client work, delivery and the next decision.</p>
          <div className="showcase-points">
            <span><CheckCircle2 size={16} /> Project delivery and milestones</span>
            <span><CheckCircle2 size={16} /> Client and task visibility</span>
            <span><CheckCircle2 size={16} /> Practical reporting and exports</span>
          </div>
        </div>
        <div className="showcase-footer"><span>INDEPENDENT PORTFOLIO PRODUCT</span><span>ASTERLOOM 27  -  2026</span></div>
      </section>
      <section className="login-form-side">
        <div className="login-form-wrap">
          <div className="login-mobile-brand"><span className="asterloom-mark" aria-hidden="true"><i/><i/><i/><b>A</b></span><span className="login-wordmark">ASTERLOOM <b>27</b></span></div>
          <div className="login-form-heading">
            <div className="login-icon"><Layers3 size={19} /></div>
            <span>PUBLIC READ-ONLY DEMO</span>
            <h2>Explore the workspace.</h2>
            <p>Explore the working product prototype with a protected, read-only sample workspace.</p>
          </div>
          <form onSubmit={event => { event.preventDefault(); onLogin(username, password); }}>
            <label htmlFor="login-username">Username</label>
            <div className="login-input-wrap"><span>@</span><input id="login-username" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required /></div>
            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrap"><LockKeyhole size={15} /><input id="login-password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></div>
            {error && <div className="login-error" role="alert">{error}</div>}
            <button className="login-submit" disabled={loading}>{loading ? 'Signing in…' : <>Open demo workspace <ArrowRight size={16} /></>}</button>
          </form>
          <div className="demo-credentials">
            <div><b>Public portfolio access</b><span>Read-only sample records  -  No registration</span></div>
            <button type="button" onClick={() => { setUsername('viewer'); setPassword('AsterloomViewer!2026'); }}>Use sample account</button>
          </div>
          <div className="login-privacy"><LockKeyhole size={13} /> Demo access only. Do not enter private or customer data.</div>
        </div>
      </section>
    </main>
  );
}
