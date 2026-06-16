import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { LogOut, Train, Wrench, ClipboardCheck, CheckCircle2, Clock, Cpu, Bell, Menu, AlertTriangle } from 'lucide-react';

export default async function TechnicianDashboardPage() {
  const session = await getSession();

  if (!session) redirect('/login');
  if (session.role !== 'technician') {
    if (session.role === 'admin') redirect('/admin/dashboard');
    if (session.role === 'user')  redirect('/user/dashboard');
    redirect('/login');
  }

  const initials = session.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const stats = [
    { label: 'Assigned',         value: '—', color: '#0F4C81', note: 'Waiting to accept'   },
    { label: 'In Progress',      value: '—', color: '#D97706', note: 'Currently working'   },
    { label: 'Completed Today',  value: '—', color: '#16A34A', note: 'Resolved today'      },
    { label: 'Overdue',          value: '—', color: '#DC2626', note: 'Past SLA deadline'   },
  ];

  const navItems = [
    { label: 'Dashboard',     Icon: Wrench,         active: true  },
    { label: 'Assigned Jobs', Icon: ClipboardCheck, active: false },
    { label: 'In Progress',   Icon: Clock,          active: false },
    { label: 'Completed',     Icon: CheckCircle2,   active: false },
    { label: 'Asset Register',Icon: Cpu,            active: false },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#F0F4F8', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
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
            <div style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.8)' }}>
              <Bell size={15} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 6, padding: '0.25rem 0.75rem 0.25rem 0.375rem' }}>
            <div style={{ width: 26, height: 26, borderRadius: '50%', background: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.625rem', fontWeight: 800, color: '#1a1a1a' }}>{initials}</div>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff', lineHeight: 1.2 }}>{session.name}</div>
              <div style={{ fontSize: '0.5625rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AMC Technician</div>
            </div>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{ width: 220, background: '#0B3D6E', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <nav style={{ flex: 1, padding: '0.75rem 0', overflowY: 'auto' }}>
            <div style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', padding: '0.75rem 1rem 0.375rem' }}>My Work</div>
            {navItems.map(({ label, Icon, active }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0 1rem', height: 40, cursor: 'pointer', color: active ? '#fff' : 'rgba(255,255,255,0.65)', background: active ? 'rgba(255,255,255,0.12)' : 'transparent', borderLeft: active ? '3px solid #F59E0B' : '3px solid transparent', fontSize: '0.8125rem', fontWeight: active ? 600 : 400, transition: 'background 0.12s' }}>
                <Icon size={16} style={{ flexShrink: 0 }} />
                <span>{label}</span>
              </div>
            ))}
          </nav>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '0.625rem 0' }}>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0 1rem', height: 40, width: '100%', background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '0.8125rem', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                <LogOut size={15} style={{ flexShrink: 0 }} />Sign Out
              </button>
            </form>
          </div>
        </aside>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '1.125rem' }}>
            <span>Home</span><span>›</span>
            <span style={{ color: '#475569', fontWeight: 500 }}>Technician Dashboard</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 800, color: '#0F172A' }}>Technician Dashboard</h1>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.8125rem', color: '#64748B' }}>
                Welcome, <strong>{session.name}</strong> · {session.employee_id} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '0.25rem 0.625rem', background: '#FFF7ED', color: '#B45309', border: '1px solid #FED7AA', borderRadius: 4, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Wrench size={12} /> AMC Technician
            </span>
          </div>

          {/* SLA reminder banner */}
          <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 8, padding: '0.875rem 1.125rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={18} color="#D97706" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#92400E' }}>SLA Reminder</div>
              <div style={{ fontSize: '0.75rem', color: '#B45309', marginTop: '0.125rem' }}>All assigned complaints must be resolved within <strong>2 working days</strong>. Overdue complaints are escalated to the Admin automatically.</div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, padding: '1rem 1.125rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: s.color }} />
                <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', marginBottom: '0.5rem' }}>{s.label}</div>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{s.value}</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.6875rem', color: '#94A3B8' }}>{s.note}</div>
              </div>
            ))}
          </div>

          {/* Placeholder cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '0.875rem 1.125rem', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ClipboardCheck size={15} color="#0F4C81" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>Assigned to Me</span>
              </div>
              <div style={{ padding: '2.5rem 1.125rem', textAlign: 'center' }}>
                <ClipboardCheck size={28} color="#CBD5E1" style={{ margin: '0 auto 0.625rem' }} />
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94A3B8' }}>No assignments yet — complaint module Phase 3</p>
              </div>
            </div>
            <div style={{ background: '#fff', border: '1px solid #E2E8F0', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ padding: '0.875rem 1.125rem', borderBottom: '1px solid #F1F5F9', background: '#F8FAFC', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={15} color="#16A34A" />
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>Completed Jobs</span>
              </div>
              <div style={{ padding: '2.5rem 1.125rem', textAlign: 'center' }}>
                <CheckCircle2 size={28} color="#CBD5E1" style={{ margin: '0 auto 0.625rem' }} />
                <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94A3B8' }}>Resolution history — Phase 3</p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
