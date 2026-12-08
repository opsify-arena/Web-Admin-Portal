export type NavIconType = 'dashboard' | 'master' | 'data-feeding' | 'events';

export interface NavChildItem {
  id: string;
  label: string;
  route: string;
  title: string;
  description: string;
}

export interface NavSection {
  id: string;
  label: string;
  icon: NavIconType;
  expandedByDefault: boolean;
  children: NavChildItem[];
}

export interface PageMeta {
  title: string;
  description: string;
}

export const DASHBOARD_NAV_ITEM: NavChildItem = {
  id: 'dashboard',
  label: 'Dashboard',
  route: '/dashboard',
  title: 'Dashboard',
  description: 'Monitor Events, Track activities and system health',
};

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    id: 'master',
    label: 'Master',
    icon: 'master',
    expandedByDefault: true,
    children: [
      {
        id: 'roles',
        label: 'Roles',
        route: '/master/roles',
        title: 'Roles',
        description: 'Manage application roles and permissions',
      },
      {
        id: 'users',
        label: 'Users',
        route: '/master/users',
        title: 'Users',
        description: 'Manage admin users and their access',
      },
      {
        id: 'supporters',
        label: 'Supporters',
        route: '/master/supporters',
        title: 'Supporters',
        description: 'View and manage registered supporters',
      },
      {
        id: 'layout-design',
        label: 'Layout Design',
        route: '/master/layout-design',
        title: 'Layout Design',
        description: 'Configure portal layout and visual sections',
      },
    ],
  },
  {
    id: 'data-feeding',
    label: 'Data Feeding',
    icon: 'data-feeding',
    expandedByDefault: true,
    children: [
      {
        id: 'top-banner',
        label: 'Top Banner',
        route: '/data-feeding/top-banner',
        title: 'Top Banner',
        description: 'Manage featured top banner items and media',
      },
      {
        id: 'categories',
        label: 'Categories',
        route: '/data-feeding/categories',
        title: 'Categories',
        description: 'Create and organize primary event categories',
      },
      {
        id: 'sub-categories',
        label: 'Sub - Categories',
        route: '/data-feeding/sub-categories',
        title: 'Sub-Categories',
        description: 'Manage sub-categories linked to parent categories',
      },
      {
        id: 'for-you',
        label: 'For You',
        route: '/data-feeding/for-you',
        title: 'For You',
        description: 'Curate personalized For You feed highlights',
      },
      {
        id: 'best-moments',
        label: 'Best Moments',
        route: '/data-feeding/best-moments',
        title: 'Best Moments',
        description: 'Manage featured best moments and gallery clips',
      },
      {
        id: 'testimonials',
        label: 'Testimonials',
        route: '/data-feeding/testimonials',
        title: 'Testimonials',
        description: 'Manage user and partner testimonials',
      },
      {
        id: 'supporter-list',
        label: 'Supporter List',
        route: '/data-feeding/supporter-list',
        title: 'Supporter List',
        description: 'Manage public supporter directory entries',
      },
    ],
  },
  {
    id: 'events',
    label: 'Events',
    icon: 'events',
    expandedByDefault: true,
    children: [
      {
        id: 'ongoing-events',
        label: 'On-Going Events',
        route: '/events/ongoing-events',
        title: 'On-Going Events',
        description: 'Monitor and manage currently active events',
      },
    ],
  },
];

export function findPageMetaByUrl(url: string): PageMeta {
  const cleanUrl = url.split('?')[0].split('#')[0];

  if (cleanUrl === DASHBOARD_NAV_ITEM.route || cleanUrl === '/') {
    return {
      title: DASHBOARD_NAV_ITEM.title,
      description: DASHBOARD_NAV_ITEM.description,
    };
  }

  for (const section of SIDEBAR_SECTIONS) {
    const match = section.children.find((item) => item.route === cleanUrl);
    if (match) {
      return { title: match.title, description: match.description };
    }
  }

  return {
    title: DASHBOARD_NAV_ITEM.title,
    description: DASHBOARD_NAV_ITEM.description,
  };
}
