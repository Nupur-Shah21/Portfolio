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

export interface ProjectCard {
  href: string;
  ariaLabel: string;
  src: string;
  alt: string;
  glow?: boolean;
  objectPosition?: string;
}

export interface GalleryItem {
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  bg: string;
  rotation: number;
  isHero?: boolean;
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
    avatarSrc: '/assets/avatar.png',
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
  portraitSrc: '/assets/avatar.png',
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
  lede: 'A curated collection of digital products, spatial interfaces, and high-impact design systems.',
  leftColumn: [
    {
      href: '#',
      ariaLabel: 'Sparissimo food dashboard',
      src: '/assets/img/project-1.png',
      alt: 'Sparissimo food dashboard on a laptop',
      glow: true,
    },
    {
      href: '#',
      ariaLabel: 'Project preview',
      src: '/assets/img/project-2.png',
      alt: 'Designer working on a trading dashboard',
    },
  ] satisfies ProjectCard[],
  centerCard: {
    href: '#',
    ariaLabel: 'Sparissimo food — case study',
    src: '/assets/img/project-1.png',
    alt: 'Sparissimo food dashboard, hero view',
    objectPosition: '20% 50%',
  } satisfies ProjectCard,
  rightColumn: [
    {
      href: '#',
      ariaLabel: 'Project preview',
      src: '/assets/img/project-3.png',
      alt: 'Designer reviewing app screens on a large display',
    },
    {
      href: '#',
      ariaLabel: 'Project preview',
      src: '/assets/img/project-2.png',
      alt: 'Designer working on a trading dashboard',
    },
  ] satisfies ProjectCard[],
  footer: {
    href: '#',
    ariaLabel: 'Open Sparissimo food case study',
    name: 'Sparissimo food',
    subtitle: 'Multi-Restaurant Management Platform',
  },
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
      title: 'Botanical Forms',
      subtitle: 'Organic textures & pigments',
      src: '/assets/img/botanical-forms.png',
      alt: 'Botanical Forms illustration',
      bg: '#fff1f2',
      rotation: -3.5,
    },
    {
      title: 'Nomad Folklore',
      subtitle: 'High-contrast character study',
      src: '/assets/img/nomad-folklore.png',
      alt: 'Nomad Folklore illustration',
      bg: '#0f172a',
      rotation: -1.5,
    },
    {
      title: 'Forest Spirits',
      subtitle: 'Wildlife narrative lighting',
      src: '/assets/img/forest-spirits.png',
      alt: 'Forest Spirits illustration',
      bg: '#fffbeb',
      rotation: 0,
      isHero: true,
    },
    {
      title: 'Arcade Reverie',
      subtitle: 'Retro tactile consoles',
      src: '/assets/img/arcade-reverie.png',
      alt: 'Arcade Reverie illustration',
      bg: '#083344',
      rotation: 1.5,
    },
    {
      title: 'Orbital Horizon',
      subtitle: 'Atmospheric light simulations',
      src: '/assets/img/orbital-horizon.png',
      alt: 'Orbital Horizon illustration',
      bg: '#020617',
      rotation: 3.5,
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
      value: '@nupurshah',
      href: 'https://instagram.com/nupurshah',
      icon: 'instagram',
      iconModifier: 'ccard__ico--ig',
      actionIcon: 'send',
      external: true,
    },
    {
      label: 'LinkedIn',
      value: 'Connect on LinkedIn',
      href: '#',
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
