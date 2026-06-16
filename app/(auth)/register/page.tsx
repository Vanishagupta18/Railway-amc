'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Eye, EyeOff, Train, AlertCircle, Loader2,
  User, Mail, Phone, Lock, ShieldCheck, Wrench,
  IdCard, CheckCircle2,
} from 'lucide-react';
import { DEPARTMENTS } from '@/lib/auth';
import type { UserRole } from '@/types/auth';

/* ── Role config ─────────────────────────────────────────── */
const ROLES: { value: UserRole; label: string; sub: string; Icon: React.ElementType }[] = [
  { value: 'admin',      label: 'Admin',      sub: 'System Administrator', Icon: ShieldCheck },
  { value: 'user',       label: 'User',       sub: 'Railway Staff',        Icon: User        },
  { value: 'technician', label: 'Technician', sub: 'AMC Field Technician', Icon: Wrench      },
];

const ACCENT: Record<UserRole, { activeBg: string; activeText: string; activeBorder: string; dot: string }> = {
  admin:      { activeBg: '#EFF6FF', activeText: '#1D4ED8', activeBorder: '#3B82F6', dot: '#3B82F6' },
  user:       { activeBg: '#F0FDF4', activeText: '#15803D', activeBorder: '#22C55E', dot: '#22C55E' },
  technician: { activeBg: '#FFF7ED', activeText: '#B45309', activeBorder: '#F59E0B', dot: '#F59E0B' },
};

/* ── Types ───────────────────────────────────────────────── */
type FieldErrors = Partial<Record<
  'name' | 'employee_id' | 'department' | 'email' | 'mobile' | 'password', string
>>;

/* ── Tiny shared components ──────────────────────────────── */
function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.3rem', fontSize: '0.6875rem', color: '#DC2626' }}>
      <AlertCircle size={11} />{msg}
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0F4C81', margin: '1.125rem 0 0.75rem', paddingBottom: '0.35rem', borderBottom: '2px solid #DBEAFE' }}>
      {children}
    </div>
  );
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} style={{ display: 'block', fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#374151', marginBottom: '0.35rem' }}>
      {children}
    </label>
  );
}

function baseInputStyle(hasError: boolean): React.CSSProperties {
  return {
    display: 'block', width: '100%', height: 38,
    paddingLeft: '2.375rem', paddingRight: '0.75rem',
    border: `1px solid ${hasError ? '#DC2626' : '#D1D5DB'}`,
    borderRadius: 6, fontSize: '0.875rem', color: '#111827',
    background: '#FFFFFF', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'inherit', transition: 'border-color 0.12s',
  };
}

/* Password strength meter */
function PwStrength({ pw }: { pw: string }) {
  if (!pw) return null;
  const checks = [
    { ok: pw.length >= 8,    label: '8+ chars'  },
    { ok: /[A-Z]/.test(pw), label: 'Uppercase' },
    { ok: /[a-z]/.test(pw), label: 'Lowercase' },
    { ok: /[0-9]/.test(pw), label: 'Number'    },
  ];
  const score = checks.filter(c => c.ok).length;
  const bar   = ['', '#DC2626', '#F59E0B', '#F59E0B', '#16A34A'];
  const text  = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return (
    <div style={{ marginTop: '0.5rem' }}>
      <div style={{ display: 'flex', gap: 3, marginBottom: '0.35rem' }}>
        {[1,2,3,4].map(i => (
          <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i <= score ? bar[score] : '#E5E7EB', transition: 'background 0.2s' }} />
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          {checks.map(c => (
            <span key={c.label} style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.5625rem', color: c.ok ? '#16A34A' : '#9CA3AF' }}>
              <CheckCircle2 size={9} />{c.label}
            </span>
          ))}
        </div>
        {score > 0 && <span style={{ fontSize: '0.6rem', fontWeight: 700, color: bar[score] }}>{text[score]}</span>}
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */
export default function RegisterPage() {
  const router = useRouter();

  const [role,     setRole]     = useState<UserRole>('user');
  const [name,     setName]     = useState('');
  const [empId,    setEmpId]    = useState('');
  const [dept,     setDept]     = useState('');
  const [email,    setEmail]    = useState('');
  const [mobile,   setMobile]   = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState('');
  const [loading,  setLoading]  = useState(false);

  const a = ACCENT[role];

  function clearErr(f: keyof FieldErrors) {
    setFieldErrors(p => ({ ...p, [f]: '' }));
  }

  function validate(): boolean {
    const errs: FieldErrors = {};
    if (!name.trim())                      errs.name        = 'Full name is required';
    else if (name.trim().length < 3)       errs.name        = 'Name must be at least 3 characters';
    else if (!/^[a-zA-Z\s.'-]+$/.test(name)) errs.name     = 'Name contains invalid characters';

    if (!empId.trim())                        errs.employee_id = 'Employee ID is required';
    else if (!/^[A-Z0-9/_-]{4,20}$/i.test(empId)) errs.employee_id = 'Enter a valid Employee ID (4–20 chars)';

    if (!dept)                             errs.department  = 'Select a department';

    const et = email.trim();
    if (!et)                               errs.email       = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(et)) errs.email = 'Enter a valid email address';

    if (!mobile)                           errs.mobile      = 'Mobile number is required';
    else if (!/^[6-9]\d{9}$/.test(mobile)) errs.mobile     = 'Enter a valid 10-digit mobile number';

    if (!password)                         errs.password    = 'Password is required';
    else if (password.length < 8)          errs.password    = 'Minimum 8 characters required';
    else if (!/[A-Z]/.test(password))      errs.password    = 'Must contain an uppercase letter';
    else if (!/[a-z]/.test(password))      errs.password    = 'Must contain a lowercase letter';
    else if (!/[0-9]/.test(password))      errs.password    = 'Must contain a number';

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          name:        name.trim(),
          employee_id: empId.trim().toUpperCase(),
          department:  dept,
          email:       email.trim(),
          mobile,
          password,
          role,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) {
          const mapped: FieldErrors = {};
          for (const [k, v] of Object.entries(json.errors)) {
            mapped[k as keyof FieldErrors] = (v as string[])[0];
          }
          setFieldErrors(mapped);
        } else {
          setServerError(json.message || 'Registration failed. Please try again.');
        }
        return;
      }
      router.push(json.data.redirect);
      router.refresh();
    } catch {
      setServerError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  /* ── JSX ─────────────────────────────────────────────── */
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
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '2rem 1rem 2.5rem' }}>
        <div style={{ width: '100%', maxWidth: 520 }}>

          {/* Title */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.01em' }}>
              New Account Registration
            </h1>
            <p style={{ margin: '0.375rem 0 0', fontSize: '0.8125rem', color: '#64748B' }}>
              AMC Complaint Management System · North Central Railway
            </p>
          </div>

          {/* ── Role toggle ── */}
          <div style={{ marginBottom: '1.25rem' }}>
            <p style={{ margin: '0 0 0.5rem', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: '#64748B', textAlign: 'center' }}>
              Select Account Role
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
                      padding:       '0.75rem 0.5rem 0.625rem',
                      background:    isActive ? ac.activeBg : '#FFFFFF',
                      border:        `1.5px solid ${isActive ? ac.activeBorder : '#D1D5DB'}`,
                      borderRadius:  8,
                      cursor:        'pointer',
                      display:       'flex',
                      flexDirection: 'column',
                      alignItems:    'center',
                      gap:           '0.3rem',
                      transition:    'border-color 0.15s, background 0.15s',
                      outline:       'none',
                      boxShadow:     isActive ? `0 0 0 3px ${ac.activeBorder}22` : 'none',
                      width:         '100%',
                    }}
                  >
                    <span style={{ color: isActive ? ac.activeText : '#9CA3AF', display: 'flex', alignItems: 'center' }}>
                      <Icon size={18} />
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isActive ? ac.activeText : '#374151' }}>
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

          {/* ── Form card ── */}
          <div style={{ background: '#FFFFFF', border: '1px solid #D1D5DB', borderRadius: 8, boxShadow: '0 2px 12px rgba(15,76,129,0.07)', overflow: 'hidden' }}>

            {/* Gradient accent bar */}
            <div key={role} style={{ height: 4, background: `linear-gradient(90deg, #0F4C81, ${a.activeBorder})` }} />

            <div style={{ padding: '1.5rem 1.75rem' }}>

              {/* Context pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: a.activeBg, border: `1px solid ${a.activeBorder}`, borderRadius: 6, marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.8125rem', color: a.activeText, fontWeight: 600 }}>
                  Registering as: <strong>{ROLES.find(r => r.value === role)?.label}</strong>
                  {' '}— {ROLES.find(r => r.value === role)?.sub}
                </span>
              </div>

              {/* Server error */}
              {serverError && (
                <div role="alert" style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', padding: '0.75rem', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 6, marginTop: '1rem' }}>
                  <AlertCircle size={15} color="#DC2626" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: '0.8125rem', color: '#991B1B', lineHeight: 1.4 }}>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>

                {/* ── Section: Personal ── */}
                <SectionHeading>Personal Information</SectionHeading>

                {/* Name */}
                <div style={{ marginBottom: '0.875rem' }}>
                  <FieldLabel htmlFor="reg-name">Full Name</FieldLabel>
                  <div style={{ position: 'relative' }}>
                    <User size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="reg-name"
                      type="text"
                      value={name}
                      onChange={e => { setName(e.target.value); clearErr('name'); }}
                      placeholder="e.g. Rajesh Kumar Sharma"
                      disabled={loading}
                      autoComplete="name"
                      suppressHydrationWarning
                      style={baseInputStyle(!!fieldErrors.name)}
                    />
                  </div>
                  <FieldError msg={fieldErrors.name} />
                </div>

                {/* Employee ID + Department row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.875rem' }}>

                  {/* Employee ID */}
                  <div>
                    <FieldLabel htmlFor="reg-empid">Employee ID</FieldLabel>
                    <div style={{ position: 'relative' }}>
                      <IdCard size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input
                        id="reg-empid"
                        type="text"
                        value={empId}
                        onChange={e => { setEmpId(e.target.value.toUpperCase()); clearErr('employee_id'); }}
                        placeholder="NCR/AGC/001"
                        disabled={loading}
                        autoComplete="off"
                        suppressHydrationWarning
                        style={{ ...baseInputStyle(!!fieldErrors.employee_id), textTransform: 'uppercase' }}
                      />
                    </div>
                    <FieldError msg={fieldErrors.employee_id} />
                  </div>

                  {/* Department */}
                  <div>
                    <FieldLabel htmlFor="reg-dept">Department</FieldLabel>
                    <select
                      id="reg-dept"
                      value={dept}
                      onChange={e => { setDept(e.target.value); clearErr('department'); }}
                      disabled={loading}
                      suppressHydrationWarning
                      style={{
                        display: 'block', width: '100%', height: 38,
                        padding: '0 2rem 0 0.75rem',
                        border: `1px solid ${fieldErrors.department ? '#DC2626' : '#D1D5DB'}`,
                        borderRadius: 6, fontSize: '0.875rem',
                        color: dept ? '#111827' : '#9CA3AF',
                        background: `#FFFFFF url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%236B7280' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E") no-repeat right 0.75rem center`,
                        appearance: 'none', outline: 'none',
                        boxSizing: 'border-box', fontFamily: 'inherit', cursor: 'pointer',
                      }}
                    >
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <FieldError msg={fieldErrors.department} />
                  </div>
                </div>

                {/* ── Section: Contact ── */}
                <SectionHeading>Contact Details</SectionHeading>

                {/* Email */}
                <div style={{ marginBottom: '0.875rem' }}>
                  <FieldLabel htmlFor="reg-email">Official Email Address</FieldLabel>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="reg-email"
                      type="email"
                      value={email}
                      onChange={e => { setEmail(e.target.value); clearErr('email'); }}
                      placeholder="employee@ncr.railnet.gov.in"
                      disabled={loading}
                      autoComplete="email"
                      suppressHydrationWarning
                      style={baseInputStyle(!!fieldErrors.email)}
                    />
                  </div>
                  <FieldError msg={fieldErrors.email} />
                </div>

                {/* Mobile */}
                <div style={{ marginBottom: '0.875rem' }}>
                  <FieldLabel htmlFor="reg-mobile">Mobile Number</FieldLabel>
                  <div style={{ position: 'relative' }}>
                    <Phone size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="reg-mobile"
                      type="tel"
                      value={mobile}
                      onChange={e => { setMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); clearErr('mobile'); }}
                      placeholder="10-digit mobile number"
                      disabled={loading}
                      autoComplete="tel"
                      maxLength={10}
                      suppressHydrationWarning
                      style={baseInputStyle(!!fieldErrors.mobile)}
                    />
                  </div>
                  <FieldError msg={fieldErrors.mobile} />
                </div>

                {/* ── Section: Security ── */}
                <SectionHeading>Account Security</SectionHeading>

                {/* Password */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <FieldLabel htmlFor="reg-password">Password</FieldLabel>
                  <div style={{ position: 'relative' }}>
                    <Lock size={14} color="#9CA3AF" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      id="reg-password"
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); clearErr('password'); }}
                      placeholder="Create a strong password"
                      disabled={loading}
                      autoComplete="new-password"
                      suppressHydrationWarning
                      style={{ ...baseInputStyle(!!fieldErrors.password), paddingRight: '2.75rem' }}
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
                  <FieldError msg={fieldErrors.password} />
                  <PwStrength pw={password} />
                </div>

                {/* Submit */}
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
                    ? <><Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />Creating Account…</>
                    : `Create ${ROLES.find(r => r.value === role)?.label} Account`
                  }
                </button>
              </form>

              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #F1F5F9', textAlign: 'center', fontSize: '0.8125rem', color: '#64748B' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: '#0F4C81', fontWeight: 600, textDecoration: 'none' }}>
                  Sign In
                </Link>
              </div>
            </div>
          </div>

          <p style={{ margin: '1.25rem 0 0', padding: '0.75rem 1rem', background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 6, textAlign: 'center', fontSize: '0.6875rem', color: '#92400E', lineHeight: 1.5 }}>
            ⚠️ Provide accurate information. False registration is a disciplinary offence under Railway Service Rules.
          </p>
        </div>
      </div>

      {/* Footer — static year, no SSR mismatch */}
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