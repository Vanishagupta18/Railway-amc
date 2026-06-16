'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Eye, EyeOff, Train, AlertCircle, Loader2,
  Lock, Mail, ShieldCheck, User, Wrench,
} from 'lucide-react';
import type { UserRole } from '@/types/auth';

/* ── Role config ─────────────────────────────────────────── */
const ROLES: {
  value: UserRole;
  label: string;
  sub: string;
  Icon: React.ElementType;
}[] = [
  { value: 'admin',      label: 'Admin',      sub: 'System Administrator', Icon: ShieldCheck },
  { value: 'user',       label: 'User',       sub: 'Railway Staff',        Icon: User        },
  { value: 'technician', label: 'Technician', sub: 'AMC Field Technician', Icon: Wrench      },
];

const ACCENT: Record<UserRole, {
  activeBg: string; activeText: string; activeBorder: string; dot: string;
}> = {
  admin:      { activeBg: '#EFF6FF', activeText: '#1D4ED8', activeBorder: '#3B82F6', dot: '#3B82F6' },
  user:       { activeBg: '#F0FDF4', activeText: '#15803D', activeBorder: '#22C55E', dot: '#22C55E' },
  technician: { activeBg: '#FFF7ED', activeText: '#B45309', activeBorder: '#F59E0B', dot: '#F59E0B' },
};

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    display: 'block',
    width: '100%',
    height: 40,
    paddingLeft: '2.5rem',
    paddingRight: '0.875rem',
    border: `1px solid ${hasError ? '#DC2626' : '#D1D5DB'}`,
    borderRadius: 6,
    fontSize: '0.875rem',
    color: '#111827',
    background: '#FFFFFF',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  };
}

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole]         = useState<UserRole>('user');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading]   = useState(false);

  const a = ACCENT[role];

  function validate(): boolean {
    const errs: { email?: string; password?: string } = {};
    const t = email.trim();
    if (!t)                                          errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) errs.email = 'Enter a valid email address';
    if (!password) errs.password = 'Password is required';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim(), password, role }),
      });
      const json = await res.json();
      if (!res.ok) { setServerError(json.message || 'Login failed. Please try again.'); return; }
      router.push(json.data.redirect);
      router.refresh();
    } catch {
      setServerError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  /* ── JSX ──────────────────────────────────────────────── */
  return (
    <div style={{ minHeight: '100vh', background: '#F0F4F8', display: 'flex', flexDirection: 'column' }}>

      {/* Header stripe */}
      <div style={{ background: '#0F4C81', borderBottom: '3px solid #F59E0B', flexShrink: 0 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', height: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 36, height: 36, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Train size={18} color="#F59E0B" />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.25 }}>North Central Railway</div>
              <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>DRM Office · Agra Division</div>
            </div>
          </div>
          <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.6875rem' }}>Ministry of Railways · Government of India</div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Title */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>
              AMC Complaint Management System
            </h1>
            <p style={{ margin: '0.375rem 0 0', fontSize: '0.8125rem', color: '#64748B' }}>
              Select your role and sign in to continue
            </p>
          </div>

          {/* ── Role toggle ── */}
          <div style={{ marginBottom: '1.25rem' }}>
            <p style={{ margin: '0 0 0.5rem', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748B', textAlign: 'center' }}>
              Select Role
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.5rem' }}>
              {ROLES.map(({ value, label, sub, Icon }) => {
                const isActive = role === value;
                const ac       = ACCENT[value];
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => { setRole(value); setServerError(''); }}
                    suppressHydrationWarning
                    style={{
                      padding:         '0.75rem 0.5rem 0.625rem',
                      background:      isActive ? ac.activeBg : '#FFFFFF',
                      border:          `1.5px solid ${isActive ? ac.activeBorder : '#D1D5DB'}`,
                      borderRadius:    8,
                      cursor:          'pointer',
                      display:         'flex',
                      flexDirection:   'column',
                      alignItems:      'center',
                      gap:             '0.3rem',
                      transition:      'border-color 0.15s, background 0.15s',
                      outline:         'none',
                      boxShadow:       isActive ? `0 0 0 3px ${ac.activeBorder}22` : 'none',
                      width:           '100%',
                    }}
                  >
                    <span style={{ color: isActive ? ac.activeText : '#9CA3AF', display: 'flex', alignItems: 'center' }}>
                      <Icon size={18} />
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isActive ? ac.activeText : '#374151', lineHeight: 1.2 }}>
                      {label}
                    </span>
                    <span style={{ fontSize: '0.5625rem', color: isActive ? ac.activeText : '#9CA3AF', textAlign: 'center', lineHeight: 1.3 }}>
                      {sub}
                    </span>
                    {isActive && (
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: ac.dot, marginTop: '0.1rem', display: 'block' }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Card ── */}
          <div style={{ background: '#FFFFFF', border: '1px solid #D1D5DB', borderRadius: 8, boxShadow: '0 2px 12px rgba(15,76,129,0.07)', overflow: 'hidden' }}>

            {/* Gradient accent bar — keyed to role so React re-renders it on switch */}
            <div
              key={role}
              style={{ height: 4, background: `linear-gradient(90deg, #0F4C81, ${a.activeBorder})` }}
            />

            <div style={{ padding: '1.5rem 1.75rem' }}>

              {/* "Signing in as" context pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', padding: '0.5rem 0.75rem', background: a.activeBg, border: `1px solid ${a.activeBorder}`, borderRadius: 6 }}>
                <Lock size={13} color={a.activeText} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: '0.8125rem', color: a.activeText, fontWeight: 600 }}>
                  Signing in as <strong>{ROLES.find(r => r.value === role)?.label}</strong>
                  {' '}— {ROLES.find(r => r.value === role)?.sub}
                </span>
              </div>

              {/* Server error alert */}
              {serverError && (
                <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', padding: '0.75rem', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 6, marginBottom: '1.125rem' }}>
                  <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: '0.8125rem', color: '#991B1B', lineHeight: 1.4 }}>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>

                {/* Email field */}
                <div style={{ marginBottom: '1rem' }}>
                  <label
                    htmlFor="login-email"
                    style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#374151', marginBottom: '0.375rem' }}
                  >
                    Email Address
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); setFieldErrors(p => ({ ...p, email: '' })); }}
                      placeholder="employee@ncr.railnet.gov.in"
                      disabled={loading}
                      autoComplete="email"
                      suppressHydrationWarning
                      style={inputStyle(!!fieldErrors.email)}
                    />
                  </div>
                  {fieldErrors.email && (
                    <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.3rem', fontSize: '0.6875rem', color: '#DC2626' }}>
                      <AlertCircle size={11} />{fieldErrors.email}
                    </div>
                  )}
                </div>

                {/* Password field */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label
                    htmlFor="login-password"
                    style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#374151', marginBottom: '0.375rem' }}
                  >
                    Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="login-password"
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })); }}
                      placeholder="Enter your password"
                      disabled={loading}
                      autoComplete="current-password"
                      suppressHydrationWarning
                      style={{ ...inputStyle(!!fieldErrors.password), paddingRight: '2.75rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw(p => !p)}
                      suppressHydrationWarning
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', display: 'flex', alignItems: 'center', padding: 2 }}
                    >
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.3rem', fontSize: '0.6875rem', color: '#DC2626' }}>
                      <AlertCircle size={11} />{fieldErrors.password}
                    </div>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  suppressHydrationWarning
                  style={{
                    width: '100%', height: 42,
                    background:    loading ? '#94A3B8' : '#0F4C81',
                    color:         '#fff',
                    border:        'none',
                    borderRadius:  6,
                    fontSize:      '0.9rem',
                    fontWeight:    700,
                    cursor:        loading ? 'not-allowed' : 'pointer',
                    display:       'flex',
                    alignItems:    'center',
                    justifyContent:'center',
                    gap:           '0.5rem',
                    transition:    'background 0.15s',
                    fontFamily:    'inherit',
                  }}
                >
                  {loading
                    ? <><Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />Signing In…</>
                    : `Sign In as ${ROLES.find(r => r.value === role)?.label}`
                  }
                </button>
              </form>

              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #F1F5F9', textAlign: 'center', fontSize: '0.8125rem', color: '#64748B' }}>
                No account?{' '}
                <Link href="/register" style={{ color: '#0F4C81', fontWeight: 600, textDecoration: 'none' }}>
                  Register Here
                </Link>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <p style={{ margin: '1.25rem 0 0', padding: '0.75rem 1rem', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 6, textAlign: 'center', fontSize: '0.6875rem', color: '#92400E', lineHeight: 1.5 }}>
            ⚠️ Authorised personnel only. Unauthorised access is a disciplinary offence under Railway Service Rules.
          </p>
        </div>
      </div>

      {/* Footer — year is static to avoid SSR/client mismatch */}
      <div style={{ background: '#0F172A', borderTop: '1px solid #1E293B', padding: '0.625rem 1.5rem', textAlign: 'center', flexShrink: 0 }}>
        <p style={{ margin: 0, fontSize: '0.6875rem', color: '#475569' }}>
          © 2025 North Central Railway — DRM Office, Agra Division &nbsp;|&nbsp; AMC CMS v2.0
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}