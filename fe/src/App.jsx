import { useState } from 'react';
import './index.css';

const pages = [
  { label: 'Dashboard', file: 'index.html' },
  { label: 'Data Fasilitas', file: 'data-pltn.html' },
  { label: 'Pemantauan', file: 'pemantauan.html' },
  { label: 'Laporan', file: 'laporan.html' },
];
const apiBase = 'http://localhost:3000/api';

export default function App() {
  const [page, setPage] = useState('index.html');
  const [token, setToken] = useState(() => sessionStorage.getItem('nucleo_access_token'));
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = { email: form.get('email'), password: form.get('password') };
    if (register) payload.name = form.get('name');
    try {
      const response = await fetch(`${apiBase}/auth/${register ? 'register' : 'login'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(Array.isArray(result.message) ? result.message.join(' ') : result.message || 'Tidak dapat masuk.');
      sessionStorage.setItem('nucleo_access_token', result.accessToken);
      setToken(result.accessToken);
    } catch (err) { setError(err.message || 'Backend tidak dapat dihubungi.'); }
    finally { setBusy(false); }
  }

  function logout() { sessionStorage.removeItem('nucleo_access_token'); setToken(null); }

  return (
    <main className="app-shell">
      {!token ? <section className="auth-screen">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-mark">N</div>
          <p className="auth-eyebrow">NUCLEOMONITOR · PORTAL</p>
          <h1>{register ? 'Buat akun' : 'Selamat datang'}</h1>
          <p className="auth-copy">{register ? 'Daftar untuk mengakses pemantauan dan laporan.' : 'Masuk untuk mengakses dashboard pemantauan.'}</p>
          {register && <label>Nama<input name="name" autoComplete="name" minLength="2" maxLength="80" required /></label>}
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength="8" maxLength="128" required /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={busy}>{busy ? 'Memproses…' : register ? 'Daftar' : 'Masuk'}</button>
          <p className="auth-switch">{register ? 'Sudah punya akun?' : 'Belum punya akun?'} <button type="button" onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Masuk' : 'Daftar sekarang'}</button></p>
        </form>
      </section> : <>
        <header className="app-toolbar">
          <div className="toolbar-brand"><span>N</span><strong>NucleoMonitor</strong></div>
          <nav className="page-tabs" aria-label="Navigasi utama">
            {pages.map((item) => <button key={item.file} className={`page-tab ${page === item.file ? 'active' : ''}`} onClick={() => setPage(item.file)}>{item.label}</button>)}
          </nav>
          <button className="logout-button" onClick={logout}>Keluar</button>
        </header>
        <iframe key={page} className="page-frame" title={pages.find((item) => item.file === page)?.label ?? 'NucleoMonitor'} src={`/pages/${page}`} />
      </>}
    </main>
  );
}
