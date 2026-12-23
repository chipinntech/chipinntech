import './ops.css';

export default function PhoneSignIn({ email, password, onEmail, onPassword, onSubmit, onGoogle, busy, error, onExit }) {
  return (
    <div className="op op-signin">
      <img src="/assets/chipinn-logo-on-dark.png" alt="ChipInn" width="146" height="24" />
      <h1>Ops Console</h1>
      <p>Sign in to see your products, money and orders.</p>
      <button type="button" className="op-btn white" onClick={onGoogle} disabled={busy}>Continue with Google</button>
      <span className="op-or">or</span>
      <form className="op-form" onSubmit={onSubmit}>
        <div>
          <label htmlFor="op-email">Email</label>
          <input id="op-email" type="email" autoComplete="username" required value={email} onChange={(e) => onEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="op-password">Password</label>
          <input id="op-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => onPassword(e.target.value)} />
        </div>
        {error && <p className="op-error" role="alert">{error}</p>}
        <button type="submit" className="op-btn" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
      <button type="button" className="op-link" onClick={onExit}>Back to website</button>
    </div>
  );
}
