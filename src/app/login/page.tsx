'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push('/');
        router.refresh();
      } else {
        setErrorMsg(data.error || 'Error al iniciar sesión');
      }
    } catch (error) {
      setErrorMsg('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100%' }}>
      <div className="login-container" style={{
        width: '100%',
        maxWidth: '420px',
        background: 'rgba(10, 12, 28, 0.7)',
        backdropFilter: 'blur(20px)',
        padding: '40px',
        borderRadius: '24px',
        boxShadow: '0 0 40px rgba(0, 240, 255, 0.1)',
        border: '1px solid rgba(0, 240, 255, 0.2)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
      
      {/* Holographic background glow */}
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle at 50% 50%, rgba(188, 19, 254, 0.1), transparent 60%)',
        zIndex: -1,
        pointerEvents: 'none',
        animation: 'pulse-glow 5s infinite alternate'
      }}></div>

      <div style={{
        background: 'linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-purple) 100%)',
        width: '64px',
        height: '64px',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '20px',
        boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)'
      }}>
        <span style={{ fontSize: '32px' }}>🚀</span>
      </div>

      <h1 style={{ 
        fontSize: '24px', 
        fontWeight: 800, 
        color: 'var(--accent-blue)', 
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        textShadow: '0 0 10px var(--accent-blue-glow)'
      }}>Acceso al Sistema</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Identificación Requerida</p>

      {errorMsg && (
        <div style={{
          width: '100%',
          padding: '12px',
          background: 'rgba(255, 0, 60, 0.1)',
          color: 'var(--accent-danger)',
          border: '1px solid rgba(255, 0, 60, 0.3)',
          borderRadius: '8px',
          fontSize: '14px',
          marginBottom: '20px',
          textAlign: 'center',
          fontWeight: 600,
          textShadow: '0 0 10px rgba(255, 0, 60, 0.5)'
        }}>
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleLogin} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ position: 'relative' }}>
          <Mail size={20} color="var(--accent-blue)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', filter: 'drop-shadow(0 0 5px var(--accent-blue))' }} />
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '14px 16px 14px 48px',
              borderRadius: '12px',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              background: 'rgba(0, 0, 0, 0.5)',
              fontSize: '15px',
              outline: 'none',
              transition: 'all 0.3s ease',
              color: '#fff',
              fontFamily: 'monospace'
            }}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <Lock size={20} color="var(--accent-blue)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', filter: 'drop-shadow(0 0 5px var(--accent-blue))' }} />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '14px 16px 14px 48px',
              borderRadius: '12px',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              background: 'rgba(0, 0, 0, 0.5)',
              fontSize: '15px',
              outline: 'none',
              transition: 'all 0.3s ease',
              color: '#fff',
              fontFamily: 'monospace'
            }}
          />
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          style={{
            marginTop: '8px',
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(90deg, var(--accent-blue) 0%, var(--accent-purple) 100%)',
            color: '#000',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 800,
            cursor: isLoading ? 'default' : 'pointer',
            opacity: isLoading ? 0.7 : 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '0 0 20px rgba(188, 19, 254, 0.4)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }}
        >
          {isLoading ? <Loader2 size={24} className="lucide-spin" style={{ animation: 'spin 1s linear infinite' }} /> : 'Iniciar Sesión'}
        </button>
      </form>

      <div style={{ marginTop: '24px', fontSize: '12px', color: 'var(--text-secondary)', fontFamily: 'monospace', opacity: 0.5 }}>
        Sistema de Ventas &copy; 2026 // v3.0
      </div>
    </div>
    </div>
  );
}
