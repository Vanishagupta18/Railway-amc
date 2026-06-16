import { UserRole } from '@/types/auth';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: string;          // lucide icon name
  badge?: number | null;
  badgeVariant?: 'danger' | 'warning';
}

export interface NavSection {
  section: string;
  items: NavItem[];
}

export const NAV_CONFIG: Record<UserRole, NavSection[]> = {
  admin: [
    {
      section: 'Overview',
      items: [
        { id: 'dashboard',   label: 'Dashboard',       href: '/admin/dashboard',   icon: 'LayoutDashboard' },
        { id: 'analytics',   label: 'Analytics',       href: '/admin/analytics',   icon: 'BarChart3' },
      ],
    },
    {
      section: 'Operations',
      items: [
        { id: 'complaints',  label: 'All Complaints',  href: '/admin/complaints',  icon: 'ClipboardList' },
        { id: 'assign',      label: 'Assignments',     href: '/admin/assignments',  icon: 'UserCheck' },
        { id: 'sla',         label: 'SLA Monitor',     href: '/admin/sla',         icon: 'Timer' },
      ],
    },
    {
      section: 'Assets & Staff',
      items: [
        { id: 'assets',      label: 'Asset Register',  href: '/admin/assets',      icon: 'Cpu' },
        { id: 'users',       label: 'Manage Users',    href: '/admin/users',       icon: 'Users' },
      ],
    },
    {
      section: 'System',
      items: [
        { id: 'reports',     label: 'Reports',         href: '/admin/reports',     icon: 'FileText' },
        { id: 'settings',    label: 'Settings',        href: '/admin/settings',    icon: 'Settings' },
      ],
    },
  ],

  user: [
    {
      section: 'Overview',
      items: [
        { id: 'dashboard',    label: 'Dashboard',       href: '/user/dashboard',    icon: 'LayoutDashboard' },
      ],
    },
    {
      section: 'Complaints',
      items: [
        { id: 'new',          label: 'Raise Complaint', href: '/user/complaints/new', icon: 'PlusCircle' },
        { id: 'my',           label: 'My Complaints',   href: '/user/complaints',    icon: 'ClipboardList' },
        { id: 'tracking',     label: 'Track Status',    href: '/user/tracking',      icon: 'Search' },
      ],
    },
    {
      section: 'Assets',
      items: [
        { id: 'assets',       label: 'Asset Lookup',    href: '/user/assets',        icon: 'Cpu' },
      ],
    },
  ],

  technician: [
    {
      section: 'Overview',
      items: [
        { id: 'dashboard',    label: 'Dashboard',       href: '/technician/dashboard',  icon: 'LayoutDashboard' },
      ],
    },
    {
      section: 'My Work',
      items: [
        { id: 'assigned',     label: 'Assigned Jobs',   href: '/technician/assigned',    icon: 'ClipboardCheck' },
        { id: 'inprogress',   label: 'In Progress',     href: '/technician/inprogress',  icon: 'Wrench' },
        { id: 'completed',    label: 'Completed',       href: '/technician/completed',   icon: 'CheckCircle2' },
      ],
    },
    {
      section: 'Assets',
      items: [
        { id: 'assets',       label: 'Asset Register',  href: '/technician/assets',      icon: 'Cpu' },
      ],
    },
  ],
};
