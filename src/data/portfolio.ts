export interface NavItem {
  href: string;
  label: string;
  gradientClass: string;
  icon: 'home' | 'about' | 'work' | 'contact';
  defaultActive?: boolean;
}

export interface StatItem {
  side: 'l' | 'r';
  color: string;
  value: string;
  count?: number;
  suffix?: string;
  isInfinity?: boolean;
  label: string;
  description: string;
}

export interface ProjectPreviewItem {
  kind: 'image' | 'ui-stats' | 'ui-menu' | 'ui-tv' | 'ui-player' | 'ui-shop' | 'ui-product' | 'ui-tokens' | 'ui-components';
  src?: string;
  alt?: string;
  label?: string;
  accent?: string;
  frame?: string;
  rotation: number;
  offsetX: number;
  offsetY: number;
}

export interface ProjectFolderItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  company: string;
  tagline: string;
  badge: string;
  sticker: string;
  tools: string[];
  colors: {
    front: string;
    frontEnd: string;
    back: string;
    tab: string;
    accent: string;
    tint: string;
    border: string;
    glow: string;
    ink: string;
  };
  liveUrl?: string;
  previews: ProjectPreviewItem[];
  caseStudy: {
    overview: string;
    challenge: string;
    solution: string;
    highlights: string[];
    metrics: { value: string; label: string }[];
  };
}

export interface GalleryItem {
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  bg: string;
  rotation: number;
  isHero?: boolean;
  objectPosition?: string;
}

export interface ProcessPhase {
  number: string;
  phaseLabel: string;
  side: 'l' | 'r';
  modifier: string;
  title: string;
  description: string;
}

export interface ContactItem {
  label: string;
  value: string;
  href: string;
  icon: 'mail' | 'instagram' | 'linkedin' | 'resume';
  actionIcon: 'send' | 'download';
  iconModifier?: string;
  external?: boolean;
  download?: boolean;
}

export const SITE_META = {
  title: 'Nupur Shah — Product Designer',
  description:
    'Designing digital experiences with a little curiosity, a lot of intention, and an eye for the details.',
  author: 'Nupur Shah',
  copyright: '© 2026 Nupur Shah · Designed with curiosity & intention.',
};

export const HERO_DATA = {
  name: 'Nupur Shah',
  profile: {
    href: '#about',
    ariaLabel: 'About Nupur',
    avatarSrc: '/assets/about-portrait.jpg',
    avatarAlt: 'Nupur Shah',
    name: 'Nupur Shah',
    role: 'Product Designer',
    bio: 'Designing digital experiences with a little curiosity, a lot of intention, and an eye for the details.',
  },
  headline: 'Designing digital experiences that',
  scriptLine: 'just make sense',
  chips: [
    { label: 'Product Designer', className: 'chip chip--role', depth: '1.3' },
    { label: 'Detail Obsessed', className: 'chip chip--trait', depth: '1.6' },
  ],
  quote: ['— Good design feels effortless.', 'Getting there is anything but.'],
  featured: {
    href: '#projects',
    title: 'Sparissimo food',
    subtitle: 'Many restaurants. One command center.',
  },
  dock: [
    { href: '#home', label: 'Home', gradientClass: 'g-home', icon: 'home', defaultActive: true },
    { href: '#about', label: 'About', gradientClass: 'g-about', icon: 'about' },
    { href: '#projects', label: 'Portfolio', gradientClass: 'g-work', icon: 'work' },
    { href: '#contact', label: 'Contact', gradientClass: 'g-contact', icon: 'contact' },
  ] satisfies NavItem[],
};

export const ABOUT_DATA = {
  badge: '02 / About me & philosophy',
  titleLine1: 'Designing with',
  scriptWord: 'curiosity',
  titleLine2After: '& purpose.',
  lede: 'I believe the best digital experiences make complex things feel simple. I love exploring ideas, questioning the obvious, and turning everyday frustrations into thoughtful design.',
  // Add /public/assets/about-portrait.jpg and update this path to swap the About portrait
  portraitSrc: '/assets/about-portrait.jpg',
  portraitAlt: 'Portrait of Nupur Shah',
  stats: [
    {
      side: 'l',
      color: '#f43f5e',
      value: '2+',
      count: 2,
      suffix: '+',
      label: 'Years in design',
      description:
        'From learning the fundamentals to working on real-world products, every experience has shaped the way I think, approach problems, and turn ideas into meaningful digital experiences.',
    },
    {
      side: 'l',
      color: '#0284c7',
      value: '10+',
      count: 10,
      suffix: '+',
      label: 'Projects & experiences',
      description:
        'Exploring different challenges across websites, mobile apps, dashboards, and digital platforms—each bringing new perspectives, lessons, and opportunities to grow as a designer.',
    },
    {
      side: 'r',
      color: '#c084fc',
      value: '∞',
      isInfinity: true,
      label: 'Ideas to explore',
      description:
        'Curiosity keeps me moving. I’m always exploring new possibilities, discovering inspiration in everyday things, and finding different ways to approach design challenges.',
    },
    {
      side: 'r',
      color: '#34d399',
      value: '100%',
      count: 100,
      suffix: '%',
      label: 'Intention in every detail',
      description:
        'From the bigger picture to the tiniest interaction, I believe every design decision should have a reason. Because the little details often make the biggest difference.',
    },
  ] satisfies StatItem[],
  signature: {
    role: 'Product Designer',
    name: 'Nupur Shah',
    companyPrefix: 'Currently shaping experiences',
    companyName: '@ EnactOn Technologies.',
  },
};

export const PROJECTS_DATA = {
  badge: '03 / Selected projects',
  titleLine1: 'Featured works &',
  scriptWord: 'tactile creations',
  lede: 'A curated collection of digital products, web experiences, and design systems — drag the folders or click any to peek inside.',
  hint: 'Drag, use arrows, or click a folder',
  items: [
    {
      id: 'sparissimo',
      index: '01',
      title: 'Sparissimo Food',
      subtitle: 'Multi-Restaurant Management Platform',
      category: 'Product & Dashboard',
      year: '2025',
      role: 'Product Designer',
      company: 'EnactOn Technologies',
      tagline: 'Helping restaurants run orders, menus, and sales from one calm dashboard.',
      badge: 'Featured',
      sticker: '🍽️',
      tools: ['Figma', 'Design Systems', 'Prototyping'],
      colors: {
        front: '#d8b4fe',
        frontEnd: '#a855f7',
        back: '#7e22ce',
        tab: '#6b21a8',
        accent: '#a855f7',
        tint: '#f7efff',
        border: '#ebd8ff',
        glow: 'rgba(168, 85, 247, 0.35)',
        ink: '#3b0764',
      },
      previews: [
        {
          kind: 'ui-stats',
          label: 'Live Revenue',
          accent: '#f97316',
          frame: '#fff7ed',
          rotation: -11,
          offsetX: -54,
          offsetY: -8,
        },
        {
          kind: 'image',
          src: '/assets/sparissimo-thumb.png',
          alt: 'Sparissimo Food restaurant dashboard preview',
          frame: '#ffffff',
          rotation: -2,
          offsetX: 0,
          offsetY: -18,
        },
        {
          kind: 'ui-menu',
          label: 'Menu Flow',
          accent: '#a855f7',
          frame: '#faf5ff',
          rotation: 10,
          offsetX: 54,
          offsetY: -6,
        },
      ],
      caseStudy: {
        overview:
          'A unified multi-restaurant platform enabling owners and kitchen staff to monitor live orders, analyze branch revenue, update menus, and manage deliveries without switching tools.',
        challenge:
          'Operators previously juggled spreadsheets, delivery tablet apps, and separate POS screens—creating slow peaks, pricing mistakes, and high cognitive load.',
        solution:
          'Designed a modular dashboard with clear KPI cards, color-coded order states, a quick menu editor, and reusable components that scale cleanly across desktop and tablet screens.',
        highlights: [
          'Consolidated multi-branch revenue & order insights into one glanceable home screen.',
          'Created an accessible status system for pending, preparing, and dispatched orders.',
          'Built a token-driven Figma library for rapid handoff to engineering.',
        ],
        metrics: [
          { value: '3×', label: 'Faster order triage' },
          { value: '40+', label: 'Reusable components' },
          { value: 'Web + Tab', label: 'Responsive scope' },
        ],
      },
    },
    {
      id: 'onyx-tv',
      index: '02',
      title: 'Onyx TV Box',
      subtitle: 'Entertainment Website & User Journey',
      category: 'Web & Brand UI',
      year: '2025',
      role: 'UI/UX Designer',
      company: 'Lahagora',
      tagline: 'Crafting an engaging, cinema-inspired website and smooth purchase journey.',
      badge: 'Web UI',
      sticker: '📺',
      tools: ['Figma', 'Adobe Illustrator', 'Photoshop'],
      colors: {
        front: '#7dd3fc',
        frontEnd: '#0284c7',
        back: '#0369a1',
        tab: '#075985',
        accent: '#0ea5e9',
        tint: '#effaff',
        border: '#bae6fd',
        glow: 'rgba(14, 165, 233, 0.32)',
        ink: '#0c4a6e',
      },
      previews: [
        {
          kind: 'ui-player',
          label: '4K Streaming',
          accent: '#38bdf8',
          frame: '#0f172a',
          rotation: -12,
          offsetX: -52,
          offsetY: -8,
        },
        {
          kind: 'ui-tv',
          label: 'Onyx Hero',
          accent: '#0ea5e9',
          frame: '#020617',
          rotation: 1,
          offsetX: 0,
          offsetY: -18,
        },
        {
          kind: 'ui-stats',
          label: 'Specs Matrix',
          accent: '#0284c7',
          frame: '#f0f9ff',
          rotation: 11,
          offsetX: 52,
          offsetY: -6,
        },
      ],
      caseStudy: {
        overview:
          'Led the website layout, visual direction, and end-to-end user journey for the Onyx TV Box—an entertainment streaming device built for living-room audiences.',
        challenge:
          'Communicate hardware capabilities, app compatibility, and setup simplicity quickly while keeping the browsing experience cinematic and exciting.',
        solution:
          'Structured the page around bold visual storytelling, scannable feature comparisons, crisp product graphics, and a friction-free inquiry and buying flow.',
        highlights: [
          'Defined the end-to-end marketing journey from hero discovery to purchase.',
          'Produced cohesive graphic design assets and promotional visuals alongside UI.',
          'Balanced bold entertainment aesthetics with clean, easy-to-navigate grids.',
        ],
        metrics: [
          { value: 'End-to-end', label: 'Journey & UI' },
          { value: 'Visual Kit', label: 'Web + Marketing' },
          { value: '2025', label: 'Delivered' },
        ],
      },
    },
    {
      id: 'global-trend',
      index: '03',
      title: 'Global Trend',
      subtitle: 'E-Commerce Bathroom Products UX',
      category: 'E-Commerce UX',
      year: '2024',
      role: 'UI/UX Design Intern',
      company: 'Global Trend, USA (Remote)',
      tagline: 'Making product browsing and buying effortless for a remote US team.',
      badge: 'E-Com',
      sticker: '🛍️',
      tools: ['Figma', 'Wireframing', 'User Flows'],
      colors: {
        front: '#6ee7b7',
        frontEnd: '#059669',
        back: '#047857',
        tab: '#065f46',
        accent: '#10b981',
        tint: '#ecfdf5',
        border: '#a7f3d0',
        glow: 'rgba(16, 185, 129, 0.32)',
        ink: '#064e3b',
      },
      previews: [
        {
          kind: 'ui-product',
          label: 'Listing Grid',
          accent: '#10b981',
          frame: '#ffffff',
          rotation: -11,
          offsetX: -54,
          offsetY: -8,
        },
        {
          kind: 'ui-shop',
          label: 'Product Detail',
          accent: '#059669',
          frame: '#f0fdf4',
          rotation: 0,
          offsetX: 0,
          offsetY: -18,
        },
        {
          kind: 'ui-menu',
          label: 'Cart Flow',
          accent: '#0d9488',
          frame: '#f0fdfa',
          rotation: 10,
          offsetX: 54,
          offsetY: -6,
        },
      ],
      caseStudy: {
        overview:
          'Collaborated remotely with a US team to design the UI/UX of an e-commerce storefront for bathroom products and modern home accessories.',
        challenge:
          'Large product catalogs with finishes, dimensions, and compatibility details can easily overwhelm shoppers and cause cart abandonment.',
        solution:
          'Designed clear product listing filters, structured product detail pages, and a streamlined checkout flow supported by tight cross-timezone feedback loops.',
        highlights: [
          'Crafted clean listing, product detail, and shopping flows for fast comparison.',
          'Iterated closely with international stakeholders through structured feedback cycles.',
          'Prioritized scannable specs, imagery hierarchy, and mobile shopping ergonomics.',
        ],
        metrics: [
          { value: 'USA', label: 'Remote team' },
          { value: '3 Flows', label: 'PLP · PDP · Cart' },
          { value: '2024', label: 'Internship' },
        ],
      },
    },
    {
      id: 'enacton-systems',
      index: '04',
      title: 'Web & App Systems',
      subtitle: 'Reusable UI Libraries & Client Interfaces',
      category: 'Design Systems',
      year: '2025 – Now',
      role: 'Web & App Designer',
      company: 'EnactOn Technologies',
      tagline: 'Scalable components and crisp handoff specs across web & mobile products.',
      badge: 'Systems',
      sticker: '🧩',
      tools: ['Figma', 'Auto Layout', 'Variables', 'Handoff'],
      colors: {
        front: '#fda4af',
        frontEnd: '#f43f5e',
        back: '#be123c',
        tab: '#9f1239',
        accent: '#f43f5e',
        tint: '#fff1f2',
        border: '#fecdd3',
        glow: 'rgba(244, 63, 94, 0.3)',
        ink: '#881337',
      },
      previews: [
        {
          kind: 'ui-tokens',
          label: 'Color Tokens',
          accent: '#f43f5e',
          frame: '#ffffff',
          rotation: -12,
          offsetX: -52,
          offsetY: -8,
        },
        {
          kind: 'ui-components',
          label: 'Component Kit',
          accent: '#e11d48',
          frame: '#fff1f2',
          rotation: 1,
          offsetX: 0,
          offsetY: -18,
        },
        {
          kind: 'ui-stats',
          label: 'Dev Specs',
          accent: '#fb7185',
          frame: '#ffffff',
          rotation: 11,
          offsetX: 52,
          offsetY: -6,
        },
      ],
      caseStudy: {
        overview:
          'Ongoing design work spanning client websites, mobile applications, internal platforms, and scalable component libraries at EnactOn Technologies.',
        challenge:
          'Maintaining visual consistency, fast iteration speed, and clean developer handoff while juggling multiple concurrent client and internal products.',
        solution:
          'Established structured wireframing workflows, reusable Figma component kits, semantic spacing/color tokens, and clear review cadences with PMs and engineers.',
        highlights: [
          'Delivered end-to-end designs from concept and user flows to high-fidelity UI.',
          'Created modular layouts and reusable components for consistent scaling.',
          'Partnered directly with developers to review implementation details and ship on time.',
        ],
        metrics: [
          { value: '10+', label: 'Products shipped' },
          { value: 'Web & App', label: 'Multi-platform' },
          { value: 'Ongoing', label: 'Current role' },
        ],
      },
    },
    {
      id: 'explorations',
      index: '05',
      title: 'Art & Explorations',
      subtitle: 'Digital Portraits & Visual Experiments',
      category: 'Illustrations',
      year: '2021 – Now',
      role: 'Illustrator',
      company: '@art._vibes21',
      tagline: 'Personal portraits, vector studies, and playful visual experiments.',
      badge: 'Creative',
      sticker: '🎨',
      tools: ['Adobe Illustrator', 'Photoshop', 'Color Study'],
      colors: {
        front: '#fde68a',
        frontEnd: '#f59e0b',
        back: '#b45309',
        tab: '#92400e',
        accent: '#f59e0b',
        tint: '#fffbeb',
        border: '#fde68a',
        glow: 'rgba(245, 158, 11, 0.32)',
        ink: '#78350f',
      },
      liveUrl: '#gallery',
      previews: [
        {
          kind: 'image',
          src: '/assets/img/gallery-silhouette.jpg',
          alt: 'Minimalist vector portrait illustration',
          frame: '#ffffff',
          rotation: -12,
          offsetX: -52,
          offsetY: -8,
        },
        {
          kind: 'image',
          src: '/assets/img/gallery-saree.jpg',
          alt: 'Traditional saree digital illustration',
          frame: '#ffffff',
          rotation: 0,
          offsetX: 0,
          offsetY: -20,
        },
        {
          kind: 'image',
          src: '/assets/img/gallery-couple.jpg',
          alt: 'Playful couple vector illustration',
          frame: '#ffffff',
          rotation: 11,
          offsetX: 52,
          offsetY: -6,
        },
      ],
      caseStudy: {
        overview:
          'A growing visual sketchbook of custom digital portraits, editorial vector silhouettes, and color studies created outside client UI work.',
        challenge:
          'Balance likeness, warmth, and distinctive palette choices across very different styles—from minimalist faceless vectors to textured family portraits.',
        solution:
          'Focused on expressive silhouettes, intentional flat-to-gradient shading, and harmonious background palettes tailored to each subject.',
        highlights: [
          'Showcased in the interactive clothesline gallery just below this section.',
          'Spans minimalist faceless vectors, traditional drapery, and celebratory couple portraits.',
          'Shared regularly on Instagram (@art._vibes21).',
        ],
        metrics: [
          { value: '5+', label: 'Featured pieces' },
          { value: 'Vector', label: 'Primary medium' },
          { value: 'Instagram', label: '@art._vibes21' },
        ],
      },
    },
  ] satisfies ProjectFolderItem[],
};

export const GALLERY_DATA = {
  badge: '04 / Passion projects & illustration',
  titleLine1: 'Crafting stories',
  titleLine2Before: 'Through',
  scriptWord: 'illustrations',
  lede: 'Beyond product interfaces, I explore creativity through illustration, visual storytelling, and imaginative worlds. A collection of ideas, experiments, and creative expressions beyond pixels.',
  bgSrc: '/assets/img/gallery-bg.png',
  items: [
    {
      title: 'Confident Silhouette',
      subtitle: 'Minimalist vector portrait',
      src: '/assets/img/gallery-silhouette.jpg',
      alt: 'Minimalist vector portrait of a woman in a black blazer',
      bg: '#557a70',
      rotation: -3.5,
      objectPosition: 'center 22%',
    },
    {
      title: 'Timeless Bond',
      subtitle: 'Custom family portrait',
      src: '/assets/img/gallery-family.jpg',
      alt: 'Illustrated family portrait of a couple in traditional attire',
      bg: '#7da695',
      rotation: -1.5,
      objectPosition: 'center 20%',
    },
    {
      title: 'Grace in Indigo',
      subtitle: 'Traditional drapery & floral study',
      src: '/assets/img/gallery-saree.jpg',
      alt: 'Illustration of a woman in an indigo and orange saree with jasmine flowers',
      bg: '#6bc4bc',
      rotation: 0,
      isHero: true,
      objectPosition: 'center 25%',
    },
    {
      title: 'Joy in Motion',
      subtitle: 'Playful couple illustration',
      src: '/assets/img/gallery-couple.jpg',
      alt: 'Playful vector illustration of a dancing couple outdoors',
      bg: '#a6ddf5',
      rotation: 1.5,
      objectPosition: 'center 32%',
    },
    {
      title: 'Proud Milestone',
      subtitle: 'Faceless celebration study',
      src: '/assets/img/gallery-milestone.jpg',
      alt: 'Faceless vector illustration of a couple holding a trophy and roses',
      bg: '#6f8591',
      rotation: 3.5,
      objectPosition: 'center 22%',
    },
  ] satisfies GalleryItem[],
};

export const PROCESS_DATA = {
  badge: '05 / My process',
  titleLine1: 'A thoughtful',
  titleLine2Before: 'Design',
  scriptWord: 'Journey',
  lede: 'A structured yet flexible approach to turning ideas, user needs, and business goals into intuitive, purposeful, and visually refined digital experiences.',
  poster: {
    src: '/assets/img/process-portrait.png',
    alt: 'Illustrated portrait of Nupur with notes about her design approach',
    greeting: 'Hi, I’m',
    name: 'Nupur',
    role: 'Product Designer',
    notes: [
      { className: 'poster__note n1', lines: ['Curiosity', 'fuels my creativity.'] },
      { className: 'poster__note n2', lines: ['I turn problems into meaningful experiences.'] },
      { className: 'poster__note n3', lines: ['Designing with empathy, intention & detail.'] },
      { className: 'poster__note n4', lines: ['From ideas to intuitive interfaces.'] },
    ],
  },
  phases: [
    {
      number: '01',
      phaseLabel: 'Phase 01',
      side: 'l',
      modifier: 'tcard--1',
      title: 'Research & Discovery',
      description:
        'Understand the problem, business goals, and user needs. Explore references, gather insights, and identify opportunities to create meaningful solutions.',
    },
    {
      number: '03',
      phaseLabel: 'Phase 03',
      side: 'l',
      modifier: 'tcard--3',
      title: 'UI Design & Prototyping',
      description:
        'Transform wireframes into polished interfaces through thoughtful typography, color, spacing, and visual hierarchy. Create interactive prototypes to bring ideas to life.',
    },
    {
      number: '02',
      phaseLabel: 'Phase 02',
      side: 'r',
      modifier: 'tcard--2',
      title: 'Wireframing & Structure',
      description:
        'Organize ideas into clear user flows and information architecture. Build wireframes to define layouts, functionality, and the overall experience before visual design.',
    },
    {
      number: '04',
      phaseLabel: 'Phase 04',
      side: 'r',
      modifier: 'tcard--4',
      title: 'Refinement & Handoff',
      description:
        'Refine designs through feedback, consistency checks, and responsive considerations. Prepare organized design files and clear specifications for smooth developer handoff.',
    },
  ] satisfies ProcessPhase[],
};

export const CONTACT_DATA = {
  badge: '06 / Let’s connect',
  titleLine1: 'Say it once, watch',
  titleLine2Before: 'Ideas',
  scriptWord: 'come alive',
  lede: 'Always happy to connect, exchange ideas, explore new opportunities, and collaborate with people who believe in thoughtful design and meaningful digital experiences.',
  bgSrc: '/assets/img/contact-bg.png',
  cards: [
    {
      label: 'Email',
      value: 'nupurshah781@gmail.com',
      href: 'mailto:nupurshah781@gmail.com',
      icon: 'mail',
      actionIcon: 'send',
    },
    {
      label: 'Instagram',
      value: '@art._vibes21',
      href: 'https://www.instagram.com/art._vibes21/',
      icon: 'instagram',
      iconModifier: 'ccard__ico--ig',
      actionIcon: 'send',
      external: true,
    },
    {
      label: 'LinkedIn',
      value: 'in/nupur-shah-6101b9249',
      href: 'https://www.linkedin.com/in/nupur-shah-6101b9249/',
      icon: 'linkedin',
      actionIcon: 'send',
      external: true,
    },
    {
      label: 'Resume',
      value: 'Download Resume',
      href: '/assets/resume.pdf',
      icon: 'resume',
      iconModifier: 'ccard__ico--cv',
      actionIcon: 'download',
      download: true,
    },
  ] satisfies ContactItem[],
};
