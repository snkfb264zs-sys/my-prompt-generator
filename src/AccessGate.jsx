import { useState } from 'react';

export default function AccessGate({ children }) {
  const [password, setPassword] = useState('');
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await response.json();

      if (response.ok && data.authenticated === true) {
        setAllowed(true);
        setPassword('');
      } else {
        setError('Access denied. Try again.');
      }
    } catch {
      setError('Connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  if (allowed) return children;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#0c0b16',
      color: 'white',
      fontFamily: 'system-ui',
      padding: 20
    }}>
      <form onSubmit={login} style={{
        width: '100%',
        maxWidth: 380,
        padding: 32,
        boxSizing: 'border-box',
        background: '#191629',
        border: '1px solid #33284d',
        borderRadius: 24
      }}>
        <h1>AETHER AI</h1>
        <p style={{color:'#aaa'}}>
          Private Creative Studio
        </p>
        <input
          type="password"
          placeholder="Access password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{
            width:'100%',
            boxSizing:'border-box',
            padding:14,
            borderRadius:12,
            border:'1px solid #44365e',
            background:'#100e1c',
            color:'white'
          }}
        />
        <button disabled={loading} style={{
          width:'100%',
          padding:14,
          marginTop:16,
          border:0,
          borderRadius:12,
          background:'#7955e8',
          color:'white',
          fontWeight:600
        }}>
          {loading ? 'Verifying...' : 'Enter Studio'}
        </button>
        {error && <p style={{color:'#ff7777'}}>{error}</p>}
      </form>
    </div>
  );
}
