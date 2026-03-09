import { Building2, Network, Layers, GitMerge, BookOpen, Scale, Users } from 'lucide-react';

export const navigation = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'types', label: 'Legal Types', icon: Building2 },
  { id: 'design', label: 'Org Design', icon: Layers },
  { id: 'structures', label: 'Org Structures', icon: Network },
  { id: 'culture', label: 'Org Culture', icon: Users },
  { id: 'comparisons', label: 'Comparisons', icon: Scale },
];

export const orgTypes = [
  {
    id: 'sole-proprietorship',
    name: 'Sole Proprietorship',
    description: 'A business owned and run by one person. There is no legal distinction between the owner and the business entity.',
    pros: ['Easy and inexpensive to form', 'Complete control for the owner', 'Simplified tax preparation'],
    cons: ['Unlimited personal liability', 'Hard to raise capital', 'Heavy burden of responsibility'],
  },
  {
    id: 'partnership',
    name: 'Partnership',
    description: 'A single business where two or more people share ownership. Each partner contributes to all aspects of the business.',
    pros: ['Shared financial commitment', 'Complementary skills', 'Incentive for employees to become partners'],
    cons: ['Joint and individual liability', 'Potential for disagreements', 'Shared profits'],
  },
  {
    id: 'corporation',
    name: 'Corporation (C-Corp)',
    description: 'A legal entity that is separate and distinct from its owners. Corporations enjoy most of the rights and responsibilities that individuals possess.',
    pros: ['Limited liability for owners', 'Ability to raise capital by selling stock', 'Perpetual existence'],
    cons: ['Costly and time-consuming to form', 'Double taxation (profits and dividends)', 'Heavy regulatory requirements'],
  },
  {
    id: 'llc',
    name: 'Limited Liability Company (LLC)',
    description: 'A hybrid structure that provides the limited liability features of a corporation and the tax efficiencies and operational flexibility of a partnership.',
    pros: ['Limited liability', 'Pass-through taxation', 'Fewer corporate formalities'],
    cons: ['Limited life in some states', 'Self-employment taxes', 'Rules vary significantly by state'],
  }
];

export const orgDesignConcepts = [
  {
    title: 'Work Specialization',
    description: 'The degree to which tasks in the organization are subdivided into separate jobs. Also known as division of labor.',
    impact: 'Increases efficiency but can lead to boredom and fatigue if overdone.'
  },
  {
    title: 'Departmentalization',
    description: 'The basis by which jobs are grouped together (e.g., by function, product, geography, or customer).',
    impact: 'Determines how teams coordinate and share resources.'
  },
  {
    title: 'Chain of Command',
    description: 'The continuous line of authority that extends from upper organizational levels to the lowest levels and clarifies who reports to whom.',
    impact: 'Establishes accountability and decision-making paths.'
  },
  {
    title: 'Span of Control',
    description: 'The number of employees a manager can efficiently and effectively direct.',
    impact: 'Wider spans reduce costs and speed up decisions but may reduce supervision quality.'
  },
  {
    title: 'Centralization vs. Decentralization',
    description: 'The degree to which decision-making is concentrated at a single point in the organization versus pushed down to lower-level managers.',
    impact: 'Centralization offers consistency; decentralization offers agility and empowerment.'
  },
  {
    title: 'Formalization',
    description: 'The degree to which jobs within the organization are standardized and employee behavior is guided by rules and procedures.',
    impact: 'High formalization ensures predictability but stifles innovation.'
  }
];

export const orgStructures = [
  {
    id: 'functional',
    name: 'Functional Structure',
    description: 'Groups employees based on their specific skills and expertise (e.g., Marketing, Finance, HR).',
    visual: 'Vertical silos reporting to a central executive.',
    whenToUse: 'Stable environments, small to medium-sized organizations with a limited number of products.',
    pros: ['High specialization', 'Clear career paths within functions', 'Efficient use of resources'],
    cons: ['"Silo" mentality', 'Poor cross-functional communication', 'Slow response to environmental changes']
  },
  {
    id: 'divisional',
    name: 'Divisional Structure',
    description: 'Groups employees based on products, services, markets, or geographical locations. Each division acts almost like its own company.',
    visual: 'Separate semi-autonomous units reporting to a central headquarters.',
    whenToUse: 'Large organizations operating in diverse markets or with vastly different product lines.',
    pros: ['Focus on specific products/markets', 'Faster response to local changes', 'Fosters general management skills'],
    cons: ['Duplication of resources (e.g., multiple HR teams)', 'Less technical depth', 'Competition between divisions']
  },
  {
    id: 'matrix',
    name: 'Matrix Structure',
    description: 'A hybrid structure combining functional and divisional approaches. Employees have dual reporting relationships (e.g., to a functional manager and a product manager).',
    visual: 'A grid where employees report both vertically and horizontally.',
    whenToUse: 'Complex, dynamic environments requiring both deep technical expertise and strong product focus.',
    pros: ['Flexible resource allocation', 'Strong cross-functional collaboration', 'Develops both functional and project skills'],
    cons: ['Dual authority can cause confusion and conflict', 'High administrative overhead', 'Time-consuming meetings']
  },
  {
    id: 'flat',
    name: 'Flat (Horizontal) Structure',
    description: 'An organizational structure with few or no levels of middle management between staff and executives.',
    visual: 'A wide, horizontal spread with a very short chain of command.',
    whenToUse: 'Startups, small businesses, or highly agile tech companies.',
    pros: ['Fast decision-making', 'High employee empowerment', 'Lower management costs'],
    cons: ['Role ambiguity', 'Limited growth opportunities', 'Can become chaotic as the company grows']
  },
  {
    id: 'network',
    name: 'Network (Virtual) Structure',
    description: 'A small core organization that outsources major business functions. It relies heavily on external partners.',
    visual: 'A central hub connected to various external nodes (partners/vendors).',
    whenToUse: 'Highly volatile industries where flexibility and low overhead are critical.',
    pros: ['Maximum flexibility', 'Low overhead costs', 'Access to global talent/resources'],
    cons: ['Loss of control over outsourced functions', 'High reliance on partners', 'Difficult to build a cohesive culture']
  }
];

export const orgCulture = {
  levels: [
    {
      id: 'artifacts',
      name: 'Artifacts',
      description: 'The visible, tangible, and audible elements of an organization. This includes office layout, dress code, employee behavior, and company perks.',
      visibility: 'High (Visible)',
      changeability: 'Easy to change'
    },
    {
      id: 'values',
      name: 'Espoused Values',
      description: 'The stated values, rules of behavior, and norms that the organization claims to follow. Often found in mission statements and company charters.',
      visibility: 'Medium (Conscious)',
      changeability: 'Harder to change'
    },
    {
      id: 'assumptions',
      name: 'Basic Assumptions',
      description: 'The deeply embedded, taken-for-granted behaviors and beliefs that are unconscious but actually dictate how things are done.',
      visibility: 'Low (Invisible/Unconscious)',
      changeability: 'Very difficult to change'
    }
  ],
  types: [
    {
      name: 'Clan Culture',
      focus: 'Internal & Flexible',
      description: 'A friendly, collaborative environment similar to a large family. Leaders act as mentors.',
      example: 'Startups, family-owned businesses'
    },
    {
      name: 'Adhocracy Culture',
      focus: 'External & Flexible',
      description: 'A dynamic, entrepreneurial, and creative workplace. Innovation and risk-taking are encouraged.',
      example: 'Tech companies, creative agencies'
    },
    {
      name: 'Market Culture',
      focus: 'External & Stable',
      description: 'A results-oriented workplace emphasizing competitiveness, achievement, and getting the job done.',
      example: 'Sales organizations, consulting firms'
    },
    {
      name: 'Hierarchy Culture',
      focus: 'Internal & Stable',
      description: 'A formalized and structured work environment. Procedures dictate what people do.',
      example: 'Government agencies, large traditional corporations'
    }
  ]
};
