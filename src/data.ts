import { Building2, Network, Layers, GitMerge, BookOpen, Scale, Users, Workflow, Briefcase } from 'lucide-react';

export const navigation = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'types', label: 'Legal Types', icon: Building2 },
  { id: 'design', label: 'Org Design', icon: Layers },
  { id: 'structures', label: 'Org Structures', icon: Network },
  { id: 'topologies', label: 'Team Topologies', icon: Workflow },
  { id: 'culture', label: 'Org Culture', icon: Users },
  { id: 'comparisons', label: 'Comparisons', icon: Scale },
  { id: 'casestudies', label: 'Case Studies', icon: Briefcase },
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

export const teamTopologiesData = {
  coreConcepts: [
    {
      title: "Conway's Law",
      description: "Organizations design systems that mirror their own communication structures. To build a specific software architecture, you must first design your organization to match it (the 'Inverse Conway Maneuver')."
    },
    {
      title: "Cognitive Load",
      description: "The amount of mental effort required by a team to understand and operate their part of the system. Team Topologies aims to restrict team responsibilities to match their cognitive capacity."
    }
  ],
  teamTypes: [
    {
      id: 'stream',
      name: 'Stream-aligned Team',
      color: 'bg-yellow-50 border-yellow-300 text-yellow-900',
      iconColor: 'text-yellow-600',
      description: 'Aligned to a flow of work from (usually) a segment of the business domain. They work on a continuous stream of features, delivering value directly to the customer.',
      characteristics: ['Cross-functional', 'Fast flow', 'Minimal hand-offs']
    },
    {
      id: 'platform',
      name: 'Platform Team',
      color: 'bg-blue-50 border-blue-300 text-blue-900',
      iconColor: 'text-blue-600',
      description: 'Provides a compelling internal product to accelerate delivery by Stream-aligned teams. They reduce cognitive load by abstracting away infrastructure and complex internal services.',
      characteristics: ['Internal focus', 'Self-service APIs', 'Treats other teams as customers']
    },
    {
      id: 'enabling',
      name: 'Enabling Team',
      color: 'bg-fuchsia-50 border-fuchsia-300 text-fuchsia-900 border-dashed',
      iconColor: 'text-fuchsia-600',
      description: 'Composed of specialists in a given technical (or product) domain. They help bridge the capability gap for Stream-aligned teams, facilitating learning and adoption of new tools.',
      characteristics: ['Mentoring', 'Temporary interaction', 'Research & capability building']
    },
    {
      id: 'complicated',
      name: 'Complicated-Subsystem Team',
      color: 'bg-orange-50 border-orange-300 text-orange-900',
      iconColor: 'text-orange-600',
      description: 'Responsible for building and maintaining a part of the system that depends heavily on specialist knowledge (e.g., a video codec, a complex mathematical model).',
      characteristics: ['Deep specialization', 'Shields others from complexity', 'Component-focused']
    }
  ],
  interactionModes: [
    {
      name: 'Collaboration',
      description: 'Working closely together with another team to discover new patterns, APIs, or approaches.',
      whenToUse: 'High degree of discovery is needed; rapid innovation.',
      overhead: 'High cognitive load; requires constant communication.'
    },
    {
      name: 'X-as-a-Service',
      description: 'Consuming or providing something with minimal collaboration. One team provides a service, another consumes it.',
      whenToUse: 'Predictable delivery; well-defined boundaries and APIs.',
      overhead: 'Low cognitive load; clear ownership.'
    },
    {
      name: 'Facilitating',
      description: 'One team helping another team to learn or adopt new approaches, clearing impediments.',
      whenToUse: 'When a team needs to learn a new technology or overcome a specific hurdle.',
      overhead: 'Medium cognitive load; requires empathy and teaching skills.'
    }
  ]
};

export const caseStudiesData = [
  {
    id: 'apple',
    name: 'Apple',
    logoColor: 'bg-slate-800',
    description: 'Known for its highly centralized, functional organizational structure that prioritizes design and product excellence over financial division metrics.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Centralized, Functional',
    orgCulture: 'Hierarchy / Clan (Design-led, Secretive, Perfectionist)',
    teamTopologies: 'Heavy reliance on Complicated-Subsystem teams (hardware/silicon) and Platform teams (iOS/macOS core). Stream-aligned teams exist but are tightly coupled to the functional silos.',
    structureDetails: 'Unlike most companies its size, Apple does not use a divisional structure. The SVP of Software Engineering oversees ALL software (iPhone, Mac, Watch), not just one product line. This ensures a unified ecosystem but requires intense collaboration at the executive level.'
  },
  {
    id: 'google',
    name: 'Google (Alphabet)',
    logoColor: 'bg-blue-600',
    description: 'A massive conglomerate that restructured into Alphabet to separate its core internet business from its ambitious "moonshot" projects.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Decentralized (Alphabet level), Matrix (Google level)',
    orgCulture: 'Adhocracy (Data-driven, Psychological Safety, Innovation-focused)',
    teamTopologies: 'Massive Platform teams (Borg, internal developer platforms) enabling thousands of Stream-aligned product teams. Strong use of Enabling teams for specialized tech like AI/ML.',
    structureDetails: 'Alphabet acts as a holding company. Google itself operates as a matrix, where engineers might report to a functional engineering manager but work day-to-day within a specific product division (like Search or YouTube).'
  },
  {
    id: 'amazon',
    name: 'Amazon',
    logoColor: 'bg-orange-500',
    description: 'Optimized for extreme scalability and speed, utilizing highly autonomous small teams and strict internal API boundaries.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Decentralized, Divisional',
    orgCulture: 'Market (Customer Obsession, Frugality, Bias for Action, High-pressure)',
    teamTopologies: 'The pioneer of the "Two-Pizza Team" (Stream-aligned). Strict "X-as-a-Service" interaction modes mandated by Jeff Bezos (the famous API mandate), forcing teams to act like independent startups.',
    structureDetails: 'Amazon is divided into massive divisions (AWS, Retail, Devices). Within these, the structure is highly decentralized into small, autonomous teams that own their services end-to-end (build, deploy, operate).'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    logoColor: 'bg-emerald-600',
    description: 'Transformed under Satya Nadella from a siloed, competitive environment to a collaborative, platform-first organization.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Matrix / Divisional',
    orgCulture: 'Clan / Adhocracy (Growth Mindset, Collaborative, Inclusive)',
    teamTopologies: 'Strong Platform teams (Azure) serving both external customers and internal Stream-aligned teams (Office 365, Xbox).',
    structureDetails: 'Organized into massive engineering groups (Cloud & AI, Experiences & Devices). It operates as a matrix where functional disciplines (design, engineering) cross-cut the product divisions to ensure consistency.'
  },
  {
    id: 'spotify',
    name: 'Spotify',
    logoColor: 'bg-green-500',
    description: 'Famous for popularizing the "Spotify Model," an agile organizational framework designed to maintain startup speed at scale.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Decentralized, Agile Matrix',
    orgCulture: 'Adhocracy / Clan (Autonomy, Alignment, Fail Fast)',
    teamTopologies: 'The direct inspiration for Team Topologies. "Squads" are Stream-aligned teams. "Tribes" are groupings of Squads. "Chapters" are functional Enabling/Guild structures. "Infrastructure" acts as the Platform team.',
    structureDetails: 'A unique matrix where the primary dimension is the product "Squad" (autonomous, cross-functional). The secondary dimension is the "Chapter" (functional grouping like all iOS devs) for coaching and standard-setting.'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    logoColor: 'bg-teal-700',
    description: 'A unique hybrid organization structured to balance the mission of developing safe AGI with the massive capital requirements of AI research.',
    legalType: 'Capped-Profit (Hybrid Non-Profit/For-Profit)',
    orgDesign: 'Matrix / Research-Driven',
    orgCulture: 'Adhocracy / Mission-Driven (AGI Focus, High Talent Density)',
    teamTopologies: 'Heavy reliance on Complicated-Subsystem teams (core foundation models) and Enabling teams (safety, alignment, policy). Product teams act as Stream-aligned teams built on top of the core model platform.',
    structureDetails: 'Governed by a Non-Profit Board of Directors that oversees a "Capped-Profit" operating company. This structure theoretically allows the board to prioritize safety over profit, while still raising billions from investors like Microsoft.'
  },
  {
    id: 'sony',
    name: 'Sony',
    logoColor: 'bg-black',
    description: 'A massive global conglomerate spanning electronics, gaming, entertainment, and financial services.',
    legalType: 'Corporation (Kabushiki gaisha)',
    orgDesign: 'Highly Divisional (Siloed)',
    orgCulture: 'Hierarchy / Market (Traditional corporate mixed with global entertainment)',
    teamTopologies: 'Historically operated with highly isolated Stream-aligned teams (divisions) with duplicated Platform efforts. Recently moving towards shared platforms across gaming and entertainment.',
    structureDetails: 'Divided into distinct, largely autonomous business units (PlayStation, Pictures, Music, Electronics, Financial Services). These divisions historically operated as separate companies, sometimes even competing with each other.'
  },
  {
    id: 'oracle',
    name: 'Oracle',
    logoColor: 'bg-red-600',
    description: 'An enterprise software giant known for its aggressive sales culture and massive database/cloud infrastructure.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Centralized, Functional / Divisional Hybrid',
    orgCulture: 'Market (Aggressive, Sales-Driven, Competitive)',
    teamTopologies: 'Strong Platform teams (Oracle Cloud Infrastructure) supporting various enterprise software streams. Heavy separation between engineering and customer-facing teams.',
    structureDetails: 'Top-down, sales-oriented structure. Engineering and product development are often separated from the massive, highly incentivized global sales and marketing divisions.'
  },
  {
    id: 'meta',
    name: 'Meta',
    logoColor: 'bg-blue-700',
    description: 'A social media and technology conglomerate built around a "hacker culture" and rapid iteration.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Matrix / Product-Based',
    orgCulture: 'Adhocracy / Market (Move Fast, Hacker Culture, Data-Obsessed)',
    teamTopologies: 'Massive Platform teams (infrastructure, internal tools, React) empowering rapid iteration by Stream-aligned feature teams across their various apps.',
    structureDetails: 'Organized around the "Family of Apps" (Facebook, Instagram, WhatsApp) and "Reality Labs" (VR/AR/Metaverse). Underneath, a massive shared engineering infrastructure supports all product lines.'
  },
  {
    id: 'tsmc',
    name: 'TSMC',
    logoColor: 'bg-red-700',
    description: 'The world\'s most valuable semiconductor foundry, operating with extreme precision and manufacturing discipline.',
    legalType: 'Corporation (Public)',
    orgDesign: 'Functional / Process-Driven',
    orgCulture: 'Hierarchy (Precision, Extreme Discipline, Execution-Focused)',
    teamTopologies: 'Massive Complicated-Subsystem teams (R&D for new nodes like 3nm/2nm) and Platform teams (Fab operations). They do not design chips, acting entirely as a platform for others.',
    structureDetails: 'Pure-play foundry model. Highly centralized R&D and manufacturing operations, strictly separated from customer chip design. Optimized entirely for yield, scale, and technological leadership in fabrication.'
  },
  {
    id: 'nvidia',
    name: 'NVIDIA',
    logoColor: 'bg-green-600',
    description: 'The dominant force in AI hardware and software, known for a unique, flat organizational structure driven by its founder.',
    legalType: 'Corporation (C-Corp)',
    orgDesign: 'Flat / Matrix ("One Team")',
    orgCulture: 'Adhocracy / Clan (Speed of Light, No Silos, CEO-Centric)',
    teamTopologies: 'Highly fluid Stream-aligned teams that form and disband around specific architectures, supported by deep Complicated-Subsystem teams (CUDA, silicon design).',
    structureDetails: 'Jensen Huang famously has dozens of direct reports (30-40+). The company operates as a single highly integrated team rather than isolated divisions, avoiding silos to build full-stack AI solutions (silicon to software).'
  }
];
