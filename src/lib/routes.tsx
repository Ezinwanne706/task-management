// lib/routes.ts
export interface RouteConfig {
  title: string;
  path: string;
  showSearch?: boolean;
  breadcrumbs?: {
    label: string;
    href?: string;
  }[];
}

export const routeConfigs: Record<string, RouteConfig> = {
  '/dashboard': {
    title: 'Dashboard',
    path: '/dashboard',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard' }
    ]
  },
  '/dashboard/teamleads': {
    title: 'Team Leads',
    path: '/dashboard/teamleads',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Team Leads' }
    ]
  },
  '/dashboard/projects': {
    title: 'Projects',
    path: '/dashboard/projects',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Projects' }
    ]
  },
  '/dashboard/reports': {
    title: 'Reports',
    path: '/dashboard/reports',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Reports' }
    ]
  },
  '/dashboard/staffManagement': {
    title: 'Staff Management',
    path: '/dashboard/staffManagement',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Staff Management' }
    ]
  },
  '/dashboard/taskOverview': {
    title: 'Task Overview',
    path: '/dashboard/taskOverview',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Task Overview' }
    ]
  },
  '/dashboard/settings': {
    title: 'Settings',
    path: '/dashboard/settings',
    showSearch: false,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Settings' }
    ]
  },
  '/dashboard/support': {
    title: 'Support',
    path: '/dashboard/support',
    showSearch: true,
    breadcrumbs: [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Support' }
    ]
  }
};