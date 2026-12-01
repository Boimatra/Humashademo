export type ProductCategory = {
  id: string;
  title: string;
  description: string;
  icon: string;
  isVisible: boolean;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  location: string;
  isVisible: boolean;
};

export type Client = {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  isVisible: boolean;
};

export type GalleryImage = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  isVisible: boolean;
};

export type SiteContent = {
  settings: {
    companyName: string;
    whatsappNumber: string;
    email: string;
    address: string;
    websiteTitle: string;
    websiteDescription: string;
    logoUrl: string;
  };
  hero: {
    heading: string;
    description: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    description: string;
    scope: string[];
  };
  vision: string;
  mission: string;
  objectives: string[];
  principles: string[];
  products: ProductCategory[];
  projects: Project[];
  clients: Client[];
  gallery: GalleryImage[];
};

export const INITIAL_SITE_CONTENT: SiteContent = {
  settings: {
    companyName: 'HUMASHA GOODS WHOLESALERS LLC',
    whatsappNumber: '+971 52 264 6668',
    email: 'humashagoodswholesalersllc@gmail.com',
    address: 'P.O. BOX 96234, DUBAI, UAE',
    websiteTitle: 'Humasha Goods Wholesalers LLC | Industrial & Project Supply',
    websiteDescription:
      'A Dubai-based supplier of industrial tools, construction materials, and project-related products.',
    logoUrl: '/Logo_final.png',
  },
  hero: {
    heading: 'Your trusted partner for industrial & project supply.',
    description:
      'Reliable sourcing for the tools, materials, and essential products that keep ambitious projects moving.',
  },
  about: {
    eyebrow: 'Built around dependable supply',
    heading: 'Materials that move projects forward.',
    description:
      'HUMASHA GOODS WHOLESALERS LLC connects project teams with a focused range of industrial, construction, and building materials. From everyday site essentials to specialist product categories, we make sourcing simpler and more dependable.',
    scope: [
      'Industrial tools & equipment',
      'Construction & building materials',
      'Project supply & sourcing',
    ],
  },
  vision:
    'To be a dependable supply partner for the teams building the places and infrastructure of tomorrow.',
  mission:
    'To provide practical access to quality industrial and project-related products through responsive service, thoughtful sourcing, and consistent communication.',
  objectives: [
    'Support project teams with dependable product access.',
    'Build long-term relationships through responsive service.',
    'Keep sourcing clear, practical, and aligned to project needs.',
  ],
  principles: ['Dependability', 'Responsiveness', 'Practical sourcing', 'Long-term relationships'],
  products: [
    { id: 'building-materials', title: 'Building Materials & Construction Materials', description: 'Core materials for building, maintenance, and site operations.', icon: 'building', isVisible: true },
    { id: 'sandwich-panel', title: 'Sandwich Panel', description: 'Panel solutions for practical, efficient project applications.', icon: 'layers', isVisible: true },
    { id: 'fasteners', title: 'Fasteners', description: 'Essential fastening products for construction and industrial work.', icon: 'bolt', isVisible: true },
    { id: 'fire-equipment', title: 'Fire Equipment', description: 'Safety-focused equipment for responsible project environments.', icon: 'flame', isVisible: true },
    { id: 'chemical-items', title: 'Chemical Items', description: 'Selected chemical items for industrial and construction requirements.', icon: 'flask', isVisible: true },
    { id: 'dwt-tools', title: 'DWT Tools', description: 'Tools and equipment for demanding work across the project site.', icon: 'hammer', isVisible: true },
    { id: 'epdm-rubber', title: 'EPDM Rubber Items', description: 'Durable rubber products for construction and industrial applications.', icon: 'circle', isVisible: true },
    { id: 'hdpe-pipes', title: 'HDPE Pipe & Fittings', description: 'Pipe and fitting solutions for reliable project installation.', icon: 'pipeline', isVisible: true },
    { id: 'valves-electrical', title: 'Valves & Electrical Items', description: 'Practical components supporting systems, services, and site work.', icon: 'zap', isVisible: true },
  ],
  projects: [
    { id: 'rooppur', title: 'Rooppur Nuclear Power Plant Project', description: 'A project relationship included in the company profile.', location: 'Bangladesh', isVisible: true },
    { id: 'padma-bridge', title: 'Padma Bridge Project', description: 'A project relationship included in the company profile.', location: 'Bangladesh', isVisible: true },
  ],
  clients: [],
  gallery: [],
};

export const whatsappHref = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`;
