export interface NavItem {
  title: string;
  href: string;
  icon?: string;
  badge?: string;
  disabled?: boolean;
}

export const navigationConfig = {
  mainNav: [
    { title: 'Overview', href: '/dashboard' },
    { title: 'Orders', href: '/dashboard/orders' },
    { title: 'Products & Margins', href: '/dashboard/products' },
    { title: 'Marketing & Ads', href: '/dashboard/marketing' },
    { title: 'Logistics & RTO', href: '/dashboard/logistics' },
    { title: 'Profit Intelligence', href: '/dashboard/profit' },
    { title: 'Integrations', href: '/dashboard/integrations' },
    { title: 'Settings', href: '/dashboard/settings' },
  ] satisfies NavItem[],
};
