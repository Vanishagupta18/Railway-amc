import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { LogOut, Train, ShieldCheck, Users, ClipboardList, BarChart3, Cpu, Settings, Bell, Menu } from 'lucide-react';

export default async function AdminDashboardPage() {
  const session = await getSession();

  // No session → back to login
  if (!session) redirect('/login');

  // Wrong role → redirect to their own dashboard
  if (session.role !== 'admin') {
    if (session.role === 'user')       redirect('/user/dashboard');
    if (session.role === 'technician') redirect('/technician/dashboard');
    redirect('/login');
  }

  const initials = session.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const stats = [
    { label: 'Total Complaints',  value: '—', color: '#0F4C81', bg: '#EFF6FF' },
    { label: 'Open',              value: '—', color: '#D97706', bg: '#FFFBEB' },
    { label: 'Resolved Today',    value: '—', color: '#16A34A', bg: '#F0FDF4' },
    { label: 'Overdue (SLA)',     value: '—', color: '#DC2626', bg: '#FEF2F2' },
  ];

  const navItems = [
    { label: 'Dashboard',     Icon: BarChart3,     active: true  },
    { label: 'All Complaints',Icon: ClipboardList, active: false },
    { label: 'Asset Register',Icon: Cpu,           active: false },
    { label: 'Manage Users',  Icon: Users,         active: false },
    { label: 'Settings',      Icon: Settings,      active: false },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F0F4F8', display: 'flex', flexDirection: 'column' }}>

      {/* ── Top Header ── */}
      <header style={{ background: '#0F4C81', borderBottom: '3px solid #F59E0B', height: 54, display: 'flex', alignItems: 'center', padding: '0 1.25rem', gap: '0.75rem', flexShrink: 0, position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ width: 34, height: 34, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Menu size={16} color="rgba(255,255,255,0.8)" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flex: 1 }}>
          <Train size={18} color="#F59E0B" />
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.875rem', lineHeight: 1.2 }}>AMC Complaint Management System</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.5625rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>North Central Railway · DRM Office Agra</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexShrink: 0 }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
              <Bell size={15} />
            </div>
            <span style={{ position: 'absolute', top: 5, right: 5, width: 7, height: 7, background: '#DC2626', borderRadius: '50%', border: '1.5px solid #0F4C81' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, padding: '0.25rem 0.75rem 0.25rem 0.375rem' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 800, color: '#1a1a1a' }}>{initials}</div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff', lineHeight: 1.2 }}>{session.name}</div>
              <div style={{ fontSize: '0.5625rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Administrator</div>
            </div>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Sidebar ── */}
        <aside style={{ width: 220, background: '#0B3D6E', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>
          <nav style={{ flex: 1, padding: '0.75rem 0', overflowY: 'auto' }}>
            <div style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', padding: '0.75rem 1rem 0.375rem' }}>Main Menu</div>
            {navItems.map(({ label, Icon, active }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0 1rem', height: 40, cursor: 'pointer', color: active ? '#fff' : 'rgba(255,255,255,0.65)', background: active ? 'rgba(255,255,255,0.12)' : 'transparent', borderLeft: active ? '3px solid #F59E0B' : '3px solid transparent', fontSize: '0.8125rem', fontWeight: active ? 600 : 400, transition: 'background 0.12s' }}>
                <Icon size={16} style={{ flexShrink: 0 }} />
                <span>{label}</span>
              </div>
            ))}
          </nav>

          {/* Logout */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '0.625rem 0' }}>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0 1rem', height: 40, width: '100%', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '0.8125rem', cursor: 'pointer', transition: 'color 0.12s', textAlign: 'left', fontFamily: 'inherit' }}>
                <LogOut size={15} style={{ flexShrink: 0 }} />
                Sign Out
              </button>
            </form>
          </div>
        </aside>

        {/* ── Content ── */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>

          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '1.125rem' }}>
            <span>Home</span>
            <span>›</span>
            <span style={{ color: '#475569', fontWeight: 500 }}>Admin Dashboard</span>
          </div>

          {/* Page header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: '#0F172A' }}>Admin Dashboard</h1>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', color: '#64748B' }}>
                Welcome back, <strong>{session.name}</strong> · {session.employee_id} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '0.25rem 0.625rem', background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', borderRadius: 4, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={12} /> Administrator
            </span>
          </div>

          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px,1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, padding: '1rem 1.125rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color }} />
                <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', marginBottom: '0.5rem' }}>{s.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{s.value}</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.6875rem', color: '#94A3B8' }}>Complaint module — Phase 3</div>
              </div>
            ))}
          </div>

          {/* Content cards row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

            {/* Recent complaints placeholder */}
            <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ padding: '0.875rem 1.125rem', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardList size={15} color="#0F4C81" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>Recent Complaints</span>
              </div>
              <div style={{ padding: '2.5rem 1.125rem', textAlign: 'center' }}>
                <ClipboardList size={28} color="#CBD5E1" style={{ margin: '0 auto 0.625rem' }} />
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94A3B8' }}>Complaint module coming in Phase 3</p>
              </div>
            </div>

            {/* SLA monitor placeholder */}
            <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ padding: '0.875rem 1.125rem', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart3 size={15} color="#0F4C81" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>SLA Monitor</span>
              </div>
              <div style={{ padding: '2.5rem 1.125rem', textAlign: 'center' }}>
                <BarChart3 size={28} color="#CBD5E1" style={{ margin: '0 auto 0.625rem' }} />
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94A3B8' }}>SLA module coming in Phase 3</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
