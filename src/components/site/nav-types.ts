export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  links: NavLinkItem[];
}

export interface NavItem {
  label: string;
  href: string;
  groups?: NavGroup[];
  feature?: { title: string; eyebrow?: string; href: string; image: string | null };
}

export interface HeaderData {
  storeName: string;
  logoUrl: string | null;
  items: NavItem[];
  contactHref: string;
  whatsappHref: string | null;
  searchSuggestions: NavLinkItem[];
  demoNotice: boolean;
}
