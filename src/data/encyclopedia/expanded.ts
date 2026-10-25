import type { ConceptArticle, ConceptCategory, ConceptKind, EvidenceClass, SourceReference } from '@/domain/encyclopedia/schema';

interface Entry {
  id: string;
  title: string;
  category: ConceptCategory;
  kind: ConceptKind;
  evidence: EvidenceClass;
  period: string;
  authors: string[];
  source: [title: string, author: string, year: number, type: SourceReference['sourceType'], url?: string, doi?: string];
  focus: string;
  mechanism: string;
  example: string;
  apply: string;
  bestFor: string;
  limit: string;
  avoid: string;
  links: string[];
  version?: string;
}

const lessonConceptGroups: Array<[string, string[]]> = [
  ['l-c-01', ['maslow-needs', 'herzberg-two-factor', 'job-characteristics-model', 'mcgregor-theory-x-y']],
  ['l-c-02', ['schein-culture', 'westrum-culture', 'psychological-safety', 'mental-models']],
  ['l-c-03', ['follett-power-with', 'sociocracy', 'decision-rights-raci']],
  ['l-c-04', ['communities-of-practice', 'functional-structure', 'team-topologies']],
  ['l-s-01', ['feedback-loops', 'system-archetypes', 'meadows-leverage']],
  ['l-s-02', ['complex-adaptive-systems', 'cynefin', 'safe-to-fail-experiments']],
  ['l-s-03', ['general-systems-theory', 'ashby-requisite-variety', 'vsm-beer']],
  ['l-s-04', ['bounded-rationality', 'mental-models', 'decision-rights-raci']],
  ['l-r-01', ['value-stream-mapping', 'wip-limits', 'queueing-variability', 'toc-bottleneck']],
  ['l-r-02', ['service-level-objectives', 'error-budgets', 'site-reliability-engineering']],
  ['l-r-03', ['internal-developer-platform', 'platform-engineering', 'team-topologies', 'developer-experience']],
  ['l-r-04', ['devsecops', 'itil', 'devops']],
  ['l-g-01', ['iso-38500', 'cobit', 'it-governance']],
  ['l-g-02', ['togaf', 'wardley-mapping', 'federated-it']],
  ['l-g-03', ['space-framework', 'developer-experience', 'evidence-based-management', 'goodharts-law']],
  ['l-g-04', ['human-ai-teaming', 'ai-governance-nist', 'sociotechnical-systems']],
];
const exerciseByConcept = new Map(lessonConceptGroups.flatMap(([lessonId, ids]) => ids.map(id => [id, lessonId] as const)));

function article(entry: Entry): ConceptArticle {
  const [title, authorOrOrganization, year, sourceType, url, doi] = entry.source;
  return {
    id: entry.id,
    title: entry.title,
    aliases: [],
    summary: `${entry.title} addresses ${entry.focus}. It offers a disciplined vocabulary for diagnosing organizational conditions before choosing an intervention, while making its operating assumptions and boundaries visible. The concept is most useful when treated as a testable lens rather than a universal recipe.`,
    category: entry.category,
    kind: entry.kind,
    historicalPeriod: entry.period,
    authors: entry.authors.map(name => ({ name })),
    primarySources: [{ title, authorOrOrganization, year, sourceType, url, doi }],
    supplementalSources: [],
    evidenceClass: entry.evidence,
    sections: {
      problem: `${entry.focus}. Organizations often respond to the visible symptom while leaving the underlying allocation of information, authority, capability, or work unchanged. That produces repeated coordination cost and makes local success look like system improvement.`,
      mechanism: `${entry.mechanism} The mechanism should be stated as a causal hypothesis: identify what changes, for whom, over what period, and which observation would count against the explanation.`,
      itExample: `${entry.example} The example is diagnostic rather than predictive: a real team should validate the pattern with workflow evidence, interviews, operational data, and the people affected by the design.`,
      howToApply: `${entry.apply} Record the current state, the proposed change, a counterargument, and both benefit and harm measures. Run the smallest reversible experiment that can distinguish the hypothesis from plausible alternatives.`,
      strengths: [`Particularly useful for ${entry.bestFor}.`, 'Makes a consequential organizational assumption explicit enough to discuss and test.'],
      limits: [entry.limit, 'A label or diagram does not establish causality; context, incentives, skills, history, and power may explain the same observation.'],
      comparisons: [`Compare with ${entry.links.map(id => id.replace(/-/g, ' ')).join(' and ')} to expose different units of analysis and intervention.`],
      whenNotToUse: [entry.avoid, 'Do not use it as a compliance score, maturity ranking, or justification for a reorganization without direct evidence from the work.'],
      misconceptions: [`${entry.title} is not a guarantee of performance and does not remove the need for judgment, participation, or empirical review.`],
    },
    linkedConceptIds: entry.links,
    visualizations: [],
    exercises: exerciseByConcept.has(entry.id) ? [exerciseByConcept.get(entry.id)!] : [],
    versionLabel: entry.version,
    lastReviewed: '2026-10-25',
    provenance: ['primary-source-verified'],
    reviewStatus: 'verified',
  };
}

const entries: Entry[] = [
  {
    id: 'hawthorne-studies', title: 'Hawthorne Studies and Human Relations', category: 'human', kind: 'theory', evidence: 'research', period: '1924–1939', authors: ['Fritz Roethlisberger', 'William Dickson'],
    source: ['Management and the Worker', 'Fritz Roethlisberger and William Dickson', 1939, 'book'],
    focus: 'how social relationships, observation, and informal groups shape work beyond physical conditions', mechanism: 'Attention, group norms, supervisory relationships, and interpretation influence behavior, although later reanalysis disputes the simple claim that observation alone raises productivity.',
    example: 'A service desk changes its dashboard and sees short-term improvement; interviews reveal that manager attention and peer norms changed at the same time.', apply: 'Separate competing explanations, examine informal group norms, and avoid attributing every response to the intervention itself.', bestFor: 'challenging purely mechanical accounts of performance', limit: 'The original studies had design and interpretation problems, so the popular “Hawthorne effect” is much stronger than the evidence warrants.', avoid: 'Do not cite it as proof that any attention automatically improves performance.', links: ['scientific-management', 'schein-culture'],
  },
  {
    id: 'follett-power-with', title: 'Follett: Power-With and Integration', category: 'human', kind: 'theory', evidence: 'theory', period: '1920s', authors: ['Mary Parker Follett'],
    source: ['Creative Experience', 'Mary Parker Follett', 1924, 'book'],
    focus: 'resolving conflict through joint inquiry instead of domination or superficial compromise', mechanism: 'Integration searches for a new arrangement that addresses the underlying interests of all parties; power-with describes coordinated capacity created together rather than control exercised over others.',
    example: 'Security and delivery teams replace a late approval gate with jointly designed automated controls and a shared exception policy.', apply: 'Surface interests beneath stated positions, inspect the work together, and search for a design that changes the terms of the conflict.', bestFor: 'cross-functional conflicts where parties possess different necessary knowledge', limit: 'Integration may be impossible where interests are irreconcilable or one party cannot participate safely.', avoid: 'Do not use collaborative language to conceal unequal authority or avoid accountable decisions.', links: ['psychological-safety', 'sociotechnical-systems'],
  },
  {
    id: 'barnard-cooperative-system', title: 'Barnard: The Cooperative System', category: 'classic', kind: 'theory', evidence: 'theory', period: '1938', authors: ['Chester Barnard'],
    source: ['The Functions of the Executive', 'Chester Barnard', 1938, 'book'],
    focus: 'why formal authority works only when people can understand and accept communication', mechanism: 'Authority depends on acceptance within a zone of indifference, while executive work sustains communication, willingness to cooperate, and a credible organizational purpose.',
    example: 'An architecture mandate is routinely bypassed because product teams neither understand its rationale nor believe compliance helps the service they own.', apply: 'Trace an important directive from issuer to recipient and test clarity, feasibility, purpose, and actual acceptance at every boundary.', bestFor: 'diagnosing policies that are formally valid but behaviorally ineffective', limit: 'Acceptance theory can understate coercion, labor conflict, and structural inequality.', avoid: 'Do not infer consent merely because people comply under constrained alternatives.', links: ['bureaucracy-weber', 'decision-rights-raci'],
  },
  {
    id: 'maslow-needs', title: 'Maslow’s Hierarchy of Needs', category: 'human', kind: 'theory', evidence: 'theory', period: '1943', authors: ['Abraham Maslow'],
    source: ['A Theory of Human Motivation', 'Abraham Maslow', 1943, 'paper', undefined, '10.1037/h0054346'],
    focus: 'a proposed hierarchy of human needs from basic security toward belonging, esteem, and self-actualization', mechanism: 'Maslow proposed that relatively unsatisfied prepotent needs organize motivation, while acknowledging that ordering is not perfectly rigid and behavior has multiple determinants.',
    example: 'Leaders promote innovation workshops while contractors face role insecurity and an unsafe incident culture, so higher-order appeals have little credibility.', apply: 'Use the categories as interview prompts about unmet conditions, not as a diagnostic ladder or personality classification.', bestFor: 'remembering that material, social, and developmental conditions interact', limit: 'Cross-cultural evidence does not support a universal fixed five-step sequence, and the pyramid commonly shown was not Maslow’s original model.', avoid: 'Do not rank employees or assume one unmet need explains a person’s behavior.', links: ['herzberg-two-factor', 'psychological-safety'],
  },
  {
    id: 'herzberg-two-factor', title: 'Herzberg’s Two-Factor Theory', category: 'human', kind: 'theory', evidence: 'research', period: '1959', authors: ['Frederick Herzberg', 'Bernard Mausner', 'Barbara Snyderman'],
    source: ['The Motivation to Work', 'Frederick Herzberg, Bernard Mausner, and Barbara Snyderman', 1959, 'book'],
    focus: 'the distinction between conditions that prevent dissatisfaction and work characteristics that support motivation', mechanism: 'Hygiene factors such as policy and pay reduce dissatisfaction, while motivators such as achievement, recognition, responsibility, and growth can enrich the work itself.',
    example: 'A platform team receives new tooling and better pay but remains demotivated because it controls neither its roadmap nor the quality of service offered to internal users.', apply: 'Audit basic work conditions separately from responsibility, feedback, meaningful achievement, and opportunities to grow.', bestFor: 'avoiding the assumption that benefits alone create engaged knowledge work', limit: 'The critical-incident method and the clean two-factor separation have been challenged by later research.', avoid: 'Do not use the categories to dismiss compensation, fairness, or working conditions as unimportant.', links: ['job-characteristics-model', 'knowledge-worker'],
  },
  {
    id: 'mcgregor-theory-x-y', title: 'McGregor’s Theory X and Theory Y', category: 'human', kind: 'theory', evidence: 'theory', period: '1960', authors: ['Douglas McGregor'],
    source: ['The Human Side of Enterprise', 'Douglas McGregor', 1960, 'book'],
    focus: 'how managers’ assumptions about people become self-reinforcing organization designs', mechanism: 'Theory X assumptions invite close control and narrow jobs; Theory Y assumes people can direct themselves toward meaningful objectives when conditions support responsibility and learning.',
    example: 'An engineering group measured through task utilization receives more approvals and less autonomy, then appears passive—seemingly confirming the managers’ original Theory X assumptions.', apply: 'Identify a management practice, name the assumption about people embedded in it, and inspect the behavior that the practice itself produces.', bestFor: 'revealing the human model implicit in controls and performance systems', limit: 'The two theories are contrasting assumption sets, not employee personality types or a complete motivation model.', avoid: 'Do not label individual workers X or Y.', links: ['scientific-management', 'psychological-safety'],
  },
  {
    id: 'job-characteristics-model', title: 'Job Characteristics Model', category: 'human', kind: 'model', evidence: 'research', period: '1976', authors: ['J. Richard Hackman', 'Greg Oldham'],
    source: ['Motivation through the Design of Work: Test of a Theory', 'J. Richard Hackman and Greg Oldham', 1976, 'paper', undefined, '10.1016/0030-5073(76)90016-7'],
    focus: 'how skill variety, task identity, task significance, autonomy, and feedback shape experienced work', mechanism: 'Core job characteristics influence meaningfulness, responsibility, and knowledge of results, with individual and contextual moderators affecting the resulting motivation and performance.',
    example: 'A component team handles isolated database tickets with little customer feedback; shifting to an end-to-end product slice changes identity, autonomy, and feedback simultaneously.', apply: 'Interview people about each characteristic, redesign one boundary, and track both experience and service outcomes rather than assuming enrichment occurred.', bestFor: 'connecting organization design to the lived quality of a role', limit: 'Effects vary with growth needs, capability, fairness, and context; adding tasks can increase load without increasing meaning.', avoid: 'Do not treat cross-functional ownership as automatically motivating.', links: ['team-topologies', 'knowledge-worker'],
  },
  {
    id: 'functional-structure', title: 'Functional Structure', category: 'org-design', kind: 'pattern', evidence: 'theory', period: '20th century', authors: ['Alfred Chandler'],
    source: ['Strategy and Structure', 'Alfred D. Chandler Jr.', 1962, 'book'],
    focus: 'grouping people by discipline to build specialization, standards, and resource efficiency', mechanism: 'Authority and learning concentrate within functions such as engineering, operations, security, or finance, while cross-functional outcomes require coordination across those vertical boundaries.',
    example: 'Frontend, backend, database, QA, security, and operations teams each optimize their specialist queue while a customer feature waits between them.', apply: 'Map which outcomes cross functions, measure wait and rework at the boundaries, and preserve functional communities where they provide scarce expertise.', bestFor: 'stable specialist work and capability development at scale', limit: 'End-to-end flow and customer accountability can disappear between efficient functions.', avoid: 'Avoid pure functional grouping when rapid outcome feedback requires several disciplines to act together every day.', links: ['divisional-structure', 'team-topologies'],
  },
  {
    id: 'divisional-structure', title: 'Divisional Structure', category: 'org-design', kind: 'pattern', evidence: 'theory', period: '20th century', authors: ['Alfred Chandler'],
    source: ['Strategy and Structure', 'Alfred D. Chandler Jr.', 1962, 'book'],
    focus: 'grouping semi-autonomous units around products, markets, customers, or geographies', mechanism: 'Divisions receive operating accountability while a corporate center allocates capital, sets broad policy, and manages shared concerns, trading duplication for focus and responsiveness.',
    example: 'Retail and business banking divisions each own digital journeys but duplicate identity capabilities and negotiate common regulatory controls.', apply: 'Define the basis of division, profit or outcome accountability, shared capabilities, and decisions reserved for the enterprise center.', bestFor: 'diverse portfolios that need distinct market focus', limit: 'Duplicated capabilities, internal competition, and weak enterprise learning can outweigh local responsiveness.', avoid: 'Avoid divisions where the work is inseparable or economies of scale dominate differentiation.', links: ['functional-structure', 'federated-it'],
  },
  {
    id: 'matrix-structure', title: 'Matrix Structure', category: 'org-design', kind: 'pattern', evidence: 'practitioner', period: '1970s–present', authors: ['Jay Galbraith'],
    source: ['Designing Matrix Organizations That Actually Work', 'Jay Galbraith', 2009, 'book'],
    focus: 'sharing authority across two important dimensions such as function and product', mechanism: 'Dual relationships force trade-offs between dimensions into explicit negotiation, supported by lateral processes, shared goals, conflict-resolution rules, and leaders capable of joint decisions.',
    example: 'Engineers belong to capability homes while working in long-lived products; unclear priority rights turn every staffing choice into escalation.', apply: 'Specify which decisions belong to each axis, how conflicts are resolved, and which shared outcomes prevent one dimension from dominating.', bestFor: 'situations where two dimensions are both strategically indispensable', limit: 'Ambiguous authority and meeting load rise sharply when lateral processes and shared goals are weak.', avoid: 'Do not install dual reporting merely to avoid choosing priorities.', links: ['star-model', 'decision-rights-raci'],
  },
  {
    id: 'projectized-structure', title: 'Project-Based Organization', category: 'org-design', kind: 'pattern', evidence: 'research', period: '1990s–present', authors: ['Michael Hobday'],
    source: ['The Project-Based Organisation: An Ideal Form for Managing Complex Products and Systems?', 'Michael Hobday', 2000, 'paper', undefined, '10.1016/S0048-7333(00)00110-4'],
    focus: 'organizing temporary multidisciplinary teams around bounded client or delivery commitments', mechanism: 'Resources, authority, and coordination concentrate in a project for its lifetime, enabling focus on a complex output while creating challenges for learning, continuity, and post-project ownership.',
    example: 'A transformation project delivers a platform, disbands, and hands operations to a team that did not shape its architecture or trade-offs.', apply: 'Clarify the enduring product or service owner, knowledge-transfer mechanism, capability home, and lifecycle accountability before the project starts.', bestFor: 'large unique outputs with clear completion conditions', limit: 'Temporary optimization can fragment careers, reuse, operations, and long-term product learning.', avoid: 'Avoid projectizing continuous digital products whose value and risk persist after delivery.', links: ['product-operating-model', 'communities-of-practice'],
  },
  {
    id: 'network-organization', title: 'Network Organization', category: 'org-design', kind: 'pattern', evidence: 'research', period: '1990s–present', authors: ['Walter Powell'],
    source: ['Neither Market nor Hierarchy: Network Forms of Organization', 'Walter W. Powell', 1990, 'paper'],
    focus: 'coordinating interdependent actors through durable relationships that are neither a single hierarchy nor spot-market exchange', mechanism: 'Reciprocity, reputation, complementary capability, and repeated exchange coordinate work across organizational boundaries where contracts alone cannot specify all needed adaptation.',
    example: 'A public digital service depends on agencies, vendors, identity providers, and local authorities that no single executive can command.', apply: 'Map reciprocal dependencies, information flows, shared standards, exit options, and the forums where cross-boundary adaptation occurs.', bestFor: 'ecosystems requiring complementary knowledge and repeated collaboration', limit: 'Trust can exclude newcomers, diffuse accountability, or mask dependence on powerful hub actors.', avoid: 'Do not call outsourcing a network when one buyer controls all meaningful decisions.', links: ['vsm-beer', 'federated-it'],
  },
  {
    id: 'shared-services', title: 'Shared Services', category: 'org-design', kind: 'pattern', evidence: 'practitioner', period: '1990s–present', authors: ['Don Schulman', 'John Dunleavy', 'Martin Harmer', 'John Lusk'],
    source: ['Shared Services: Adding Value to the Business Units', 'Schulman, Dunleavy, Harmer, and Lusk', 1999, 'book'],
    focus: 'consolidating repeatable support capabilities for reuse across business units', mechanism: 'A common provider pools expertise and standardizes transactions, seeking scale and consistency while service agreements and customer governance mediate demand and quality.',
    example: 'A centralized identity service lowers duplicate cost but becomes a ticket queue because consumers lack self-service interfaces and a voice in the roadmap.', apply: 'Define customers, service boundaries, demand channels, outcome measures, exceptions, and an exit or escalation path before consolidating.', bestFor: 'repeatable capabilities with genuine scale economies', limit: 'Efficiency for the provider can create delay and poor fit for consumers.', avoid: 'Avoid centralizing work whose value depends on continuous local context and learning.', links: ['platform-engineering', 'federated-it'],
  },
  {
    id: 'federated-it', title: 'Federated IT', category: 'governance', kind: 'pattern', evidence: 'practitioner', period: '2000s–present', authors: ['Peter Weill', 'Jeanne Ross'],
    source: ['IT Governance: How Top Performers Manage IT Decision Rights for Superior Results', 'Peter Weill and Jeanne Ross', 2004, 'book'],
    focus: 'distributing technology capability while retaining selected enterprise-wide decisions and shared infrastructure', mechanism: 'Business or product units control context-sensitive technology choices, while enterprise bodies retain explicit rights over shared platforms, risk, data, architecture, or investment principles.',
    example: 'University faculties own teaching applications while central IT governs identity, accessibility baselines, network services, and high-risk data handling.', apply: 'List key decision domains, assign the archetype or owner for each, and design input rights for those affected by enterprise choices.', bestFor: 'organizations needing both local responsiveness and enterprise coherence', limit: 'Unclear boundaries create duplicate platforms, central vetoes, or local workarounds.', avoid: 'Do not describe accidental fragmentation as federation.', links: ['it-governance', 'decision-rights-raci'],
  },
  {
    id: 'decision-rights-raci', title: 'Decision Rights and RACI', category: 'governance', kind: 'method', evidence: 'practitioner', period: '20th century–present', authors: ['Project Management Institute'],
    source: ['A Guide to the Project Management Body of Knowledge (PMBOK Guide), Sixth Edition', 'Project Management Institute', 2017, 'standard'],
    focus: 'making participation and accountability visible for recurring decisions and deliverables', mechanism: 'A responsibility assignment matrix distinguishes responsible work, accountable ownership, consultation, and information, but only becomes useful when attached to a concrete decision or output.',
    example: 'An incident policy names security, operations, product, and legal without stating who can accept residual risk or restore service during uncertainty.', apply: 'Start with the decision and its trigger, name one accountable owner, distinguish advice from approval, and rehearse exceptional conditions.', bestFor: 'clarifying cross-boundary decisions that repeatedly stall or diffuse', limit: 'RACI does not model decision quality, escalation dynamics, power, or the information required to decide.', avoid: 'Do not create a giant matrix for every activity or use consultation as hidden veto power.', links: ['it-governance', 'matrix-structure'],
  },
  {
    id: 'span-and-layers', title: 'Span of Control and Organizational Layers', category: 'classic', kind: 'principle', evidence: 'theory', period: '1930s–present', authors: ['Luther Gulick'],
    source: ['Notes on the Theory of Organization', 'Luther Gulick', 1937, 'paper'],
    focus: 'how managerial attention, task interdependence, and hierarchy shape feasible reporting spans', mechanism: 'A manager’s effective span depends on work variability, coordination need, capability, geographic separation, and support systems; adding layers trades supervisory capacity for information distance.',
    example: 'An engineering manager with eighteen autonomous senior reports may cope, while six new teams sharing urgent dependencies can overwhelm a director despite a smaller formal span.', apply: 'Measure actual coordination and decision load, not only direct-report counts, then remove unnecessary dependencies before adding managers.', bestFor: 'testing whether hierarchy reflects real coordination demand', limit: 'There is no universal optimal number, and narrow spans can manufacture work for managers.', avoid: 'Do not flatten or delayer solely to hit a benchmark.', links: ['administrative-principles-fayol', 'job-characteristics-model'],
  },
  {
    id: 'feedback-loops', title: 'Feedback Loops', category: 'systems', kind: 'model', evidence: 'theory', period: '1960s–present', authors: ['Jay Forrester'],
    source: ['Industrial Dynamics', 'Jay W. Forrester', 1961, 'book'],
    focus: 'circular causality in which system outputs alter later behavior of the same system', mechanism: 'Reinforcing loops amplify change; balancing loops pursue a goal; delays and nonlinear responses make both difficult to infer from isolated events.',
    example: 'Incident pressure causes rushed changes, rushed changes increase incidents, and the reinforcing loop consumes the time needed for preventative work.', apply: 'Name variables in measurable terms, draw signed causal links, identify delays, and check the loop with people who experience different parts of it.', bestFor: 'explaining recurring patterns and unintended consequences over time', limit: 'A plausible loop diagram can still be wrong, incomplete, or too aggregated to test.', avoid: 'Do not infer feedback from correlation or omit actors harmed by the modeled goal.', links: ['senge-learning-organization', 'system-archetypes'],
  },
  {
    id: 'system-archetypes', title: 'System Archetypes', category: 'systems', kind: 'model', evidence: 'theory', period: '1990s–present', authors: ['Peter Senge'],
    source: ['The Fifth Discipline', 'Peter M. Senge', 1990, 'book'],
    focus: 'recognizing recurring feedback structures such as shifting the burden, limits to growth, and fixes that fail', mechanism: 'An archetype supplies a provisional causal template that directs attention to delayed side effects, dependence on symptomatic fixes, or constraints activated by growth.',
    example: 'A platform team repeatedly adds support staff, which hides product usability problems and increases dependence on assisted service.', apply: 'Match observed behavior over time to an archetype, then seek disconfirming evidence and local details before selecting leverage.', bestFor: 'generating better questions about persistent organizational patterns', limit: 'Pattern matching can oversimplify politics, history, and multiple interacting loops.', avoid: 'Do not treat an archetype name as a completed diagnosis.', links: ['feedback-loops', 'meadows-leverage'],
  },
  {
    id: 'mental-models', title: 'Mental Models', category: 'systems', kind: 'model', evidence: 'theory', period: '1990s–present', authors: ['Peter Senge'],
    source: ['The Fifth Discipline', 'Peter M. Senge', 1990, 'book'],
    focus: 'the tacit assumptions and representations through which people interpret organizational events', mechanism: 'Mental models filter attention and make some actions appear natural; reflective inquiry and comparison with observable data can expose and revise those assumptions.',
    example: 'Leaders see platform demand as a staffing problem while developers see it as missing self-service, leading each group to collect different evidence.', apply: 'State an inference, identify the observations underneath it, invite an alternative interpretation, and define evidence that would change the view.', bestFor: 'working through disagreement where parties use the same facts differently', limit: 'Reflection alone cannot resolve material incentives, authority conflicts, or unavailable information.', avoid: 'Do not psychologize structural conflict or assume one side lacks the correct mindset.', links: ['schein-culture', 'senge-learning-organization'],
  },
  {
    id: 'general-systems-theory', title: 'General Systems Theory', category: 'systems', kind: 'theory', evidence: 'theory', period: '1968', authors: ['Ludwig von Bertalanffy'],
    source: ['General System Theory: Foundations, Development, Applications', 'Ludwig von Bertalanffy', 1968, 'book'],
    focus: 'understanding wholes through relationships, boundaries, environments, and patterns shared across kinds of systems', mechanism: 'Open systems exchange matter, energy, or information with environments; organization and interaction can explain behavior that isolated component analysis misses.',
    example: 'A software team’s performance depends on portfolio intake, architecture, vendor contracts, incident demand, and labor conditions outside its reporting boundary.', apply: 'Declare the system boundary, environment, inputs, outputs, relationships, purpose, and stakeholders whose outcomes the boundary excludes.', bestFor: 'preventing reduction of organizational behavior to isolated people or components', limit: 'Very abstract system language may redescribe a situation without producing a testable explanation.', avoid: 'Do not claim that analogies across biological, technical, and social systems prove identical mechanisms.', links: ['sociotechnical-systems', 'vsm-beer'],
  },
  {
    id: 'complex-adaptive-systems', title: 'Complex Adaptive Systems', category: 'systems', kind: 'theory', evidence: 'theory', period: '1990s–present', authors: ['John Holland'],
    source: ['Hidden Order: How Adaptation Builds Complexity', 'John H. Holland', 1995, 'book'],
    focus: 'systems where diverse agents adapt locally and produce emergent population-level patterns', mechanism: 'Agents follow and revise rules through interaction, feedback, selection, and recombination; macro behavior emerges without a single designer and changes as agents learn.',
    example: 'Teams adapt to portfolio incentives by splitting work and creating informal queues, producing enterprise behavior no policy explicitly requested.', apply: 'Identify agents, local rules, feedback, constraints, and emergent patterns; intervene through boundaries and signals, then observe adaptation.', bestFor: 'settings where prediction is weak but bounded experimentation is possible', limit: 'Complexity language can become an excuse for vagueness or avoiding accountable action.', avoid: 'Do not assume every difficult problem is complex or that planning has no value.', links: ['cynefin', 'safe-to-fail-experiments'],
  },
  {
    id: 'bounded-rationality', title: 'Bounded Rationality', category: 'systems', kind: 'theory', evidence: 'theory', period: '1947', authors: ['Herbert Simon'],
    source: ['Administrative Behavior', 'Herbert A. Simon', 1947, 'book'],
    focus: 'decision-making under limited information, attention, time, and computational capacity', mechanism: 'Decision makers satisfice among perceived alternatives rather than globally optimizing; organizational routines and information structures shape which options they can even consider.',
    example: 'A portfolio board funds the best-documented proposal, not necessarily the highest-value one, because evidence arrives through templates and annual deadlines.', apply: 'Map available information, search costs, time pressure, choice architecture, and which alternatives are invisible at the decision point.', bestFor: 'designing realistic governance and decision processes', limit: 'The concept explains limits broadly but does not by itself specify which procedure will improve a particular decision.', avoid: 'Do not use cognitive limits to excuse preventable opacity or exclusion.', links: ['decision-rights-raci', 'cynefin'],
  },
  {
    id: 'safe-to-fail-experiments', title: 'Safe-to-Fail Experiments', category: 'systems', kind: 'method', evidence: 'practitioner', period: '2007–present', authors: ['Dave Snowden', 'Mary Boone'],
    source: ["A Leader's Framework for Decision Making", 'David Snowden and Mary Boone', 2007, 'paper'],
    focus: 'learning in complex contexts through multiple bounded probes rather than one fail-safe plan', mechanism: 'Small parallel experiments make competing hypotheses observable; explicit amplification, dampening, and stop conditions contain failure while preserving useful variation.',
    example: 'A division tests three team-interaction patterns on low-coupled journeys instead of reorganizing every product around one untested model.', apply: 'State the hypothesis, boundary, duration, affected people, indicators, stop condition, review date, and how successful signals would be amplified.', bestFor: 'uncertain organizational changes with reversible boundaries', limit: 'Experiments are not safe when harms fall on people without voice, recovery, or consent.', avoid: 'Do not call an under-governed rollout an experiment after the fact.', links: ['cynefin', 'meadows-leverage'],
  },
  {
    id: 'value-stream-mapping', title: 'Value Stream Mapping', category: 'agile', kind: 'method', evidence: 'practitioner', period: '1999–present', authors: ['Mike Rother', 'John Shook'],
    source: ['Learning to See', 'Mike Rother and John Shook', 1999, 'book'],
    focus: 'seeing material or information flow, waiting, rework, and control across an end-to-end outcome', mechanism: 'A current-state map combines process and information flows, quantifies work and wait, and supports a deliberately designed future state around flow and pull.',
    example: 'A change takes six hours of engineering but twelve days through triage, review, testing, release, and deployment queues.', apply: 'Choose one repeatable request, observe actual work, record process and wait times, map rework and information triggers, then select one leverage point.', bestFor: 'making hidden queues and cross-team hand-offs visible', limit: 'A workshop map quickly becomes fiction if it is based on policy rather than observed work.', avoid: 'Do not aggregate unlike demand or optimize one stream by harming another.', links: ['lean-thinking', 'wip-limits'],
  },
  {
    id: 'wip-limits', title: 'Work-in-Progress Limits', category: 'agile', kind: 'method', evidence: 'practitioner', period: '2000s–present', authors: ['David Anderson'],
    source: ['Kanban: Successful Evolutionary Change for Your Technology Business', 'David J. Anderson', 2010, 'book'],
    focus: 'limiting started but unfinished work to expose blockage and stabilize flow', mechanism: 'Explicit WIP limits create a pull signal: when a state is full, people finish, unblock, or swarm rather than starting more work and lengthening queues.',
    example: 'A product group caps items in review, revealing that specialist approval—not developer capacity—sets delivery throughput.', apply: 'Visualize real workflow states, count all active work, set an initial limit, define exception policy, and review blocked age rather than utilization alone.', bestFor: 'systems with excess multitasking, ageing work, and hidden queues', limit: 'A local limit can move a queue upstream or encourage gaming if demand policy and blocked work remain invisible.', avoid: 'Do not impose arbitrary limits without team participation or capacity to resolve blockers.', links: ['kanban-method', 'littles-law'],
  },
  {
    id: 'queueing-variability', title: 'Queueing, Variability, and Utilization', category: 'measurement', kind: 'model', evidence: 'theory', period: '20th century–present', authors: ['Wallace Hopp', 'Mark Spearman'],
    source: ['Factory Physics', 'Wallace J. Hopp and Mark L. Spearman', 2008, 'book'],
    focus: 'why variable demand and service times make waiting grow nonlinearly as utilization approaches full capacity', mechanism: 'Queues absorb mismatch between arrivals and service; variability and high utilization compound delay, so spare capacity can improve responsiveness even when average workload appears unchanged.',
    example: 'A security reviewer operating near full utilization develops a long, volatile queue when urgent reviews and absences arrive unpredictably.', apply: 'Measure arrival rate, service time, variability, queue age, and utilization; test capacity, demand shaping, batch size, or work redesign at the constraint.', bestFor: 'explaining why keeping every specialist busy slows the whole service', limit: 'Simple queue models assume distributions and routing that real knowledge work may violate.', avoid: 'Do not present a teaching model as a precise forecast without calibration.', links: ['toc-bottleneck', 'littles-law'],
  },
  {
    id: 'scrum', title: 'Scrum', category: 'agile', kind: 'framework', evidence: 'official-framework', period: '1995–present', authors: ['Ken Schwaber', 'Jeff Sutherland'],
    source: ['The Scrum Guide', 'Ken Schwaber and Jeff Sutherland', 2020, 'official', 'https://scrumguides.org/scrum-guide.html'],
    focus: 'empirical product work through a small self-managing team, explicit accountabilities, artifacts, commitments, and inspect-adapt events', mechanism: 'Transparency, inspection, and adaptation operate through the Product Goal, Sprint Goal, Definition of Done, and a cadence that produces a usable Increment.',
    example: 'One product team orders work around a Product Goal and reviews an integrated outcome with stakeholders instead of reporting separate discipline status.', apply: 'Start with one product, one Product Goal, a real Product Backlog, a cross-functional Scrum Team, and a usable Definition of Done.', bestFor: 'complex product development where frequent integrated feedback is feasible', limit: 'Scrum does not define organization design, engineering practices, portfolio funding, or how several products share scarce services.', avoid: 'Do not add Scrum events while retaining component queues and call the result empirical product ownership.', links: ['agile-manifesto', 'nexus'], version: '2020 official current version (reviewed 2026-10-25)',
  },
  {
    id: 'nexus', title: 'Nexus', category: 'agile', kind: 'framework', evidence: 'official-framework', period: '2015–present', authors: ['Ken Schwaber', 'Scrum.org'],
    source: ['The Nexus Guide', 'Ken Schwaber and Scrum.org', 2021, 'official', 'https://www.scrum.org/resources/nexus-guide'],
    focus: 'scaling Scrum for several teams working from one Product Backlog on one integrated product', mechanism: 'A Nexus adds accountabilities and events focused on cross-team dependencies and integration while retaining a single Product Goal, Product Backlog, Product Owner, and integrated Increment.',
    example: 'Six teams building one health platform expose and resolve integration dependencies through a Nexus rather than creating six product backlogs.', apply: 'Confirm there is one product, reduce team and dependency count where possible, establish integrated Done, and make cross-team dependencies transparent.', bestFor: 'roughly three to nine Scrum Teams delivering one product', limit: 'Nexus cannot compensate for component structures, weak engineering integration, or a portfolio mislabeled as one product.', avoid: 'Do not use it to coordinate unrelated products or preserve unnecessary teams.', links: ['scrum', 'less'], version: '2021 guide (reviewed 2026-10-25)',
  },
  {
    id: 'safe-framework', title: 'Scaled Agile Framework (SAFe)', category: 'agile', kind: 'framework', evidence: 'official-framework', period: '2011–present', authors: ['Scaled Agile, Inc.'],
    source: ['SAFe 6.0 Framework', 'Scaled Agile, Inc.', 2023, 'official', 'https://scaledagileframework.com/'],
    focus: 'coordinating strategy, portfolio, solution, and team work through a configurable set of roles, cadences, and artifacts', mechanism: 'Agile Release Trains align multiple teams to a common mission and planning cadence, while Lean Portfolio Management connects investment choices to strategic themes and value streams.',
    example: 'A regulated enterprise organizes a persistent train around a digital banking value stream and makes dependencies visible during planning.', apply: 'Define the value stream and problem first, choose the smallest configuration needed, and establish outcome, flow, quality, and learning measures.', bestFor: 'large enterprises that need explicit multi-level coordination vocabulary', limit: 'Breadth can encourage role proliferation, ceremony adoption, and centralized planning without faster customer feedback.', avoid: 'Do not deploy every role and artifact as a maturity checklist.', links: ['less', 'lean-thinking'], version: '6.0 (reviewed 2026-10-25)',
  },
  {
    id: 'devsecops', title: 'DevSecOps and Secure Software Development', category: 'it-operations', kind: 'method', evidence: 'official-framework', period: '2010s–present', authors: ['NIST'],
    source: ['Secure Software Development Framework (SSDF) Version 1.1', 'National Institute of Standards and Technology', 2022, 'standard', 'https://csrc.nist.gov/pubs/sp/800/218/final', '10.6028/NIST.SP.800-218'],
    focus: 'integrating security practices and evidence throughout software delivery instead of relying on a final gate', mechanism: 'Secure development practices organize preparation, software protection, well-secured production, and vulnerability response while automation supplies timely evidence and repeatability.',
    example: 'A product team uses approved dependencies, automated checks, threat modeling, and a named risk escalation path throughout delivery.', apply: 'Map current control objectives to workflow, automate repeatable evidence, assign residual-risk decisions, and keep independent challenge where regulation requires it.', bestFor: 'making secure delivery continuous, observable, and jointly owned', limit: 'Tooling cannot replace threat knowledge, governance, independent assurance, or accountability for accepted risk.', avoid: 'Do not shift every security responsibility to developers without capability and decision authority.', links: ['devops', 'it-governance'], version: 'NIST SSDF 1.1',
  },
  {
    id: 'itil', title: 'ITIL', category: 'it-operations', kind: 'framework', evidence: 'official-framework', period: '1989–present', authors: ['PeopleCert'],
    source: ['ITIL (Version 5)', 'PeopleCert', 2026, 'official', 'https://www.peoplecert.org/news-and-announcements/itil-version-5-explained'],
    focus: 'organization-wide management of digital products and services across strategy, experience, product, service, and transformation work', mechanism: 'The current ITIL evolution integrates product and service lifecycle thinking with practices for value creation, experience, governance, and responsible AI adoption.',
    example: 'A service organization connects incident learning, product priorities, experience measures, supplier work, and transformation decisions rather than operating each practice as a silo.', apply: 'Start from a real value stream and service relationship, select only relevant practices, define outcomes and feedback, and adapt guidance to context.', bestFor: 'building a shared service-management vocabulary across a complex organization', limit: 'A broad body of guidance can become process bureaucracy when implemented as mandatory templates detached from value.', avoid: 'Do not equate certification, practice adoption, or process compliance with a good service.', links: ['site-reliability-engineering', 'cobit'], version: 'Version 5; phased release reviewed 2026-10-25',
  },
  {
    id: 'service-level-objectives', title: 'Service-Level Objectives', category: 'it-operations', kind: 'method', evidence: 'practitioner', period: '2010s–present', authors: ['Betsy Beyer', 'Chris Jones', 'Jennifer Petoff', 'Niall Richard Murphy'],
    source: ['Site Reliability Engineering', 'Beyer, Jones, Petoff, and Murphy', 2016, 'book', 'https://sre.google/sre-book/service-level-objectives/'],
    focus: 'expressing a reliability target for a user-relevant service indicator over a defined period', mechanism: 'An SLI quantifies a service property, an SLO defines the acceptable target, and the gap below perfection creates room to balance reliability with product change.',
    example: 'A checkout service targets successful valid requests within a latency threshold, measured at the user boundary instead of server uptime alone.', apply: 'Choose a user journey, define valid events and good events, select a window and target, document exclusions, and review whether the indicator predicts user experience.', bestFor: 'negotiating reliability expectations with measurable user-centered evidence', limit: 'A precise SLO can still optimize the wrong indicator or ignore vulnerable user groups.', avoid: 'Do not set targets only from current performance or contractual convenience.', links: ['site-reliability-engineering', 'error-budgets'],
  },
  {
    id: 'error-budgets', title: 'Error Budgets', category: 'it-operations', kind: 'method', evidence: 'practitioner', period: '2010s–present', authors: ['Betsy Beyer', 'Chris Jones', 'Jennifer Petoff', 'Niall Richard Murphy'],
    source: ['Site Reliability Engineering', 'Beyer, Jones, Petoff, and Murphy', 2016, 'book', 'https://sre.google/sre-book/embracing-risk/'],
    focus: 'turning an SLO into an explicit allowance for unreliability and a policy for balancing change with stability', mechanism: 'Consumed budget supplies a common signal: when reliability is healthy, teams can take change risk; when budget is exhausted, policy shifts effort toward recovery and risk reduction.',
    example: 'A streaming product pauses risky launches after playback failures consume its monthly budget, without requiring operations to argue from intuition.', apply: 'Derive the budget from a defensible SLO, agree what consumes it, write the decision policy, and examine burn rate at useful windows.', bestFor: 'resolving recurring product-versus-reliability conflict with shared evidence', limit: 'Budgets can normalize harm if the SLO is weak or if aggregate success hides severe failures for a subgroup.', avoid: 'Do not spend an error budget as a quota or punish teams for transparent incident reporting.', links: ['service-level-objectives', 'dora-metrics'],
  },
  {
    id: 'internal-developer-platform', title: 'Internal Developer Platform', category: 'it-operations', kind: 'pattern', evidence: 'practitioner', period: '2020s', authors: ['CNCF Platforms Working Group'],
    source: ['Platforms White Paper', 'CNCF Platforms Working Group', 2023, 'official', 'https://tag-app-delivery.cncf.io/whitepapers/platforms/'],
    focus: 'a curated set of self-service capabilities that enables internal users to build, deliver, and operate software', mechanism: 'A platform product combines interfaces, automation, documentation, support, and governance into coherent paths that reduce cognitive load while retaining escape hatches.',
    example: 'Product teams provision compliant environments, deployment pipelines, observability, and secrets through one supported path instead of filing specialist tickets.', apply: 'Research developer journeys, choose a painful paved road, measure adoption and time-to-value, publish boundaries, and manage the platform as a product.', bestFor: 'repeated delivery needs shared by many product teams', limit: 'A portal over fragmented tickets is not self-service, and a platform can centralize power or impose the wrong abstractions.', avoid: 'Do not build a platform before identifying users, recurring needs, and a team able to own the product.', links: ['platform-engineering', 'team-topologies'],
  },
  {
    id: 'cobit', title: 'COBIT 2019', category: 'governance', kind: 'framework', evidence: 'official-framework', period: '1996–present', authors: ['ISACA'],
    source: ['COBIT 2019 Framework: Governance and Management Objectives', 'ISACA', 2019, 'official', 'https://www.isaca.org/resources/cobit'],
    focus: 'designing a tailored system for governance and management of enterprise information and technology', mechanism: 'A core model of governance and management objectives connects stakeholder needs, enterprise goals, alignment goals, components, metrics, and context-sensitive design factors.',
    example: 'A bank uses design factors to focus governance on risk, sourcing, compliance, and strategic role instead of implementing all forty objectives equally.', apply: 'Clarify enterprise goals and design factors, separate governance from management, select relevant objectives, and tailor components and measures.', bestFor: 'enterprise governance design, assurance conversations, and control integration', limit: 'Its scope and vocabulary can invite checklist implementation, documentation load, and false confidence without working feedback.', avoid: 'Do not implement every objective or confuse a target capability level with business value.', links: ['it-governance', 'iso-38500'], version: 'COBIT 2019 (current official framework reviewed 2026-10-25)',
  },
  {
    id: 'iso-38500', title: 'ISO/IEC 38500 Governance of IT', category: 'governance', kind: 'framework', evidence: 'official-framework', period: '2008–present', authors: ['ISO', 'IEC'],
    source: ['ISO/IEC 38500:2024 — Governance of IT for the organization', 'ISO/IEC', 2024, 'standard', 'https://www.iso.org/standard/81684.html'],
    focus: 'principles for governing bodies to direct, oversee, and remain accountable for current and future use of IT', mechanism: 'The standard frames governance as an organization-wide system and positions technology governance within overall organizational governance rather than inside the IT department alone.',
    example: 'A board directs the intended use and risk posture for AI-enabled services while management designs and operates controls and reports performance and conformity.', apply: 'Name the governing body, clarify direction and accountability, connect IT decisions to organizational purpose, and ensure oversight receives decision-relevant evidence.', bestFor: 'board and executive accountability across all forms of organizational technology', limit: 'Principles intentionally do not provide a detailed implementation process or control catalog.', avoid: 'Do not delegate governance accountability entirely to a CIO, committee, or framework owner.', links: ['it-governance', 'cobit'], version: 'ISO/IEC 38500:2024, edition 3',
  },
  {
    id: 'togaf', title: 'TOGAF Standard', category: 'governance', kind: 'framework', evidence: 'official-framework', period: '1995–present', authors: ['The Open Group'],
    source: ['The TOGAF Standard, 10th Edition', 'The Open Group', 2022, 'standard', 'https://www.opengroup.org/togaf'],
    focus: 'establishing and using an enterprise architecture capability to guide coherent change', mechanism: 'The Architecture Development Method iterates through vision, domain architectures, opportunities, migration, governance, and change management, supported by modular guidance and reusable content.',
    example: 'A public agency uses capability and transition architectures to coordinate policy, data, applications, and infrastructure across a multi-year service modernization.', apply: 'Configure the method to the decision at hand, identify stakeholders and concerns, keep traceability to outcomes, and deliver architecture in useful increments.', bestFor: 'enterprise-scale change involving several architecture domains and transition states', limit: 'Heavy artifacts and central review can delay learning when the method is applied mechanically or at excessive scope.', avoid: 'Do not use architecture documents as a substitute for product feedback, delivery evidence, or accountable decisions.', links: ['it-governance', 'star-model'], version: '10th Edition',
  },
  {
    id: 'space-framework', title: 'SPACE Framework', category: 'measurement', kind: 'framework', evidence: 'research', period: '2021–present', authors: ['Nicole Forsgren', 'Margaret-Anne Storey', 'Chandra Maddila', 'Thomas Zimmermann', 'Brian Houck', 'Jenna Butler'],
    source: ['The SPACE of Developer Productivity', 'Forsgren et al.', 2021, 'paper', 'https://queue.acm.org/detail.cfm?id=3454124', '10.1145/3454122.3454124'],
    focus: 'measuring developer productivity as a multidimensional construct rather than individual output volume', mechanism: 'Satisfaction and well-being, Performance, Activity, Communication and collaboration, and Efficiency and flow provide dimensions across individual, team, and system levels.',
    example: 'A platform group combines task success, flow, developer sentiment, collaboration cost, and service outcomes rather than ranking developers by commits.', apply: 'Choose measures across at least three dimensions and multiple levels, state the decision each informs, and check for gaming and distributional effects.', bestFor: 'building balanced engineering measurement portfolios', limit: 'SPACE organizes questions but does not prescribe universal metrics or prove that a metric causes productivity.', avoid: 'Do not collapse the dimensions into one score or use them for individual surveillance.', links: ['dora-metrics', 'developer-experience'],
  },
  {
    id: 'developer-experience', title: 'Developer Experience (DevEx)', category: 'measurement', kind: 'framework', evidence: 'research', period: '2023–present', authors: ['Abi Noda', 'Margaret-Anne Storey', 'Nicole Forsgren', 'Michaela Greiler'],
    source: ['DevEx: What Actually Drives Productivity', 'Abi Noda, Margaret-Anne Storey, Nicole Forsgren, and Michaela Greiler', 2023, 'paper', 'https://queue.acm.org/detail.cfm?id=3595878', '10.1145/3595878'],
    focus: 'how feedback loops, cognitive load, and flow state shape developers’ ability to deliver', mechanism: 'The three dimensions connect lived experience to actionable conditions and encourage triangulation between perceptual measures, workflow data, and business outcomes.',
    example: 'A platform team studies environment feedback time, navigation burden, interruption, and developer perception before choosing its next paved-road investment.', apply: 'Select a developer journey, gather experience and system evidence, segment results, prioritize one friction point, and repeat after an intervention.', bestFor: 'finding actionable friction in internal software delivery systems', limit: 'Sentiment or speed alone can miss product value, operational safety, inclusion, and effects outside engineering.', avoid: 'Do not turn experience data into individual performance monitoring.', links: ['space-framework', 'platform-engineering'],
  },
  {
    id: 'evidence-based-management', title: 'Evidence-Based Management', category: 'measurement', kind: 'framework', evidence: 'official-framework', period: '2015–present', authors: ['Scrum.org'],
    source: ['Evidence-Based Management Guide', 'Scrum.org', 2024, 'official', 'https://www.scrum.org/resources/online-evidence-based-management-guide'],
    focus: 'improving value delivery under uncertainty through goals, measures, hypotheses, experiments, and feedback', mechanism: 'Strategic, intermediate, and immediate tactical goals combine with an experiment loop and four Key Value Areas: Current Value, Unrealized Value, Time-to-Market, and Ability-to-Innovate.',
    example: 'A product group tests whether simpler onboarding improves activation while also watching delivery speed, current user value, and the capacity to keep innovating.', apply: 'State an outcome goal, expose the value hypothesis, select balanced measures, run a bounded experiment, compare actual with desired results, and adapt.', bestFor: 'connecting product investment to empirically observed outcomes', limit: 'Example measures can become targets or dashboards detached from the decisions and hypotheses they were meant to inform.', avoid: 'Do not label feature output as evidence of customer value.', links: ['okr', 'goodharts-law'], version: 'May 2024 guide',
  },
  {
    id: 'goodharts-law', title: 'Goodhart’s Law', category: 'measurement', kind: 'principle', evidence: 'theory', period: '1975–present', authors: ['Charles Goodhart'],
    source: ['Problems of Monetary Management: The U.K. Experience', 'Charles Goodhart', 1975, 'paper'],
    focus: 'the deterioration of an indicator when strong control pressure makes the measure itself a target', mechanism: 'Actors adapt to the operational definition, selecting easier cases, shifting unmeasured costs, changing reporting, or optimizing the proxy instead of the intended outcome.',
    example: 'A deployment-frequency target produces empty releases while reliability, learning, and customer value stay unchanged.', apply: 'State the underlying goal, identify gaming paths and excluded stakeholders, pair leading and lagging evidence, and review behavior after incentives change.', bestFor: 'auditing scorecards, targets, incentives, and automated ranking systems', limit: 'Not every target becomes useless; measurement quality depends on pressure, discretion, observability, and the wider evidence portfolio.', avoid: 'Do not use the law as a reason to avoid measurement or accountability altogether.', links: ['dora-metrics', 'space-framework'],
  },
  {
    id: 'beyond-budgeting', title: 'Beyond Budgeting', category: 'strategy', kind: 'framework', evidence: 'practitioner', period: '1998–present', authors: ['Jeremy Hope', 'Robin Fraser'],
    source: ['Beyond Budgeting', 'Jeremy Hope and Robin Fraser', 2003, 'book'],
    focus: 'replacing rigid annual command-and-control budgeting with adaptive management processes and decentralized responsibility', mechanism: 'Relative ambitions, rolling forecasts, dynamic resource allocation, transparent information, and accountable teams separate forecasting from targets and resource decisions.',
    example: 'A product portfolio updates forecasts quarterly and funds persistent teams against strategic outcomes instead of approving fixed project scope once a year.', apply: 'Identify which jobs the budget performs, separate target, forecast, and allocation processes, and pilot a more adaptive cadence with explicit guardrails.', bestFor: 'volatile environments where annual plans quickly become misleading', limit: 'Decentralization requires transparent information, capable teams, coherent purpose, and governance; removing budgets alone creates confusion.', avoid: 'Do not discard financial discipline, statutory planning, or cash constraints.', links: ['okr', 'product-operating-model'],
  },
  {
    id: 'wardley-mapping', title: 'Wardley Mapping', category: 'strategy', kind: 'method', evidence: 'practitioner', period: '2005–present', authors: ['Simon Wardley'],
    source: ['Wardley Maps', 'Simon Wardley', 2015, 'official', 'https://learnwardleymapping.com/book/'],
    focus: 'situational awareness through a map of user needs, value-chain dependencies, and component evolution', mechanism: 'Components are positioned by visibility to user need and movement from genesis through custom-built, product, and commodity stages, making strategic assumptions discussable.',
    example: 'A platform strategy distinguishes novel decision support from commodity compute and asks why teams custom-build undifferentiated deployment capabilities.', apply: 'Name users and needs, map dependencies, place components by observed evolution, annotate uncertainty, and use the map to generate—not prove—strategic options.', bestFor: 'challenging build-buy-standardize choices and exposing hidden dependencies', limit: 'Placement is subjective, doctrine can be mistaken for law, and weak user research produces elegant but misleading maps.', avoid: 'Do not use map position as a precise forecast or outsource accountability to a consultant’s diagram.', links: ['value-stream-mapping', 'contingency-theory'],
  },
  {
    id: 'sociocracy', title: 'Sociocracy', category: 'org-design', kind: 'framework', evidence: 'practitioner', period: '1970s–present', authors: ['Gerard Endenburg'],
    source: ['Sociocracy as Social Design', 'Gerard Endenburg', 1998, 'book'],
    focus: 'distributed governance through consent decisions, circles, double links, and feedback-based role selection', mechanism: 'Semi-autonomous circles govern a domain within explicit aims and constraints; double linking connects levels, and consent means proceeding when no reasoned paramount objection remains.',
    example: 'A technology cooperative gives product circles policy authority while linked representatives carry operational and strategic information in both directions.', apply: 'Define a circle’s aim and domain, teach consent and objection processing, create feedback measures, and pilot on a bounded governance issue.', bestFor: 'participatory governance where local knowledge and cross-level feedback matter', limit: 'Consent can be slow or unsafe without facilitation, clear domains, conflict capability, and protection against informal power.', avoid: 'Do not equate consent with unanimity or use circles to avoid urgent accountable decisions.', links: ['unfix', 'decision-rights-raci'],
  },
  {
    id: 'communities-of-practice', title: 'Communities of Practice', category: 'org-design', kind: 'pattern', evidence: 'theory', period: '1990s–present', authors: ['Etienne Wenger'],
    source: ['Communities of Practice: Learning, Meaning, and Identity', 'Etienne Wenger', 1998, 'book'],
    focus: 'social learning among people who share a domain and develop practice through sustained participation', mechanism: 'Mutual engagement, a joint enterprise, and a shared repertoire create identity and situated knowledge that formal documentation or reporting lines alone cannot produce.',
    example: 'Security practitioners embedded in product teams compare incidents, refine patterns, and maintain a shared practice without becoming a centralized approval queue.', apply: 'Clarify the domain, create a voluntary rhythm around real work, steward useful artifacts, welcome peripheral participation, and protect time for contribution.', bestFor: 'maintaining specialist learning across outcome-aligned teams', limit: 'Communities can become exclusive clubs, discussion forums without practice, or shadow governance without accountable authority.', avoid: 'Do not make attendance compulsory or assign a community formal delivery ownership by default.', links: ['senge-learning-organization', 'team-topologies'],
  },
  {
    id: 'human-ai-teaming', title: 'Human–AI Teaming', category: 'ai', kind: 'pattern', evidence: 'research', period: '2019–present', authors: ['Saleema Amershi', 'Dan Weld', 'Mihaela Vorvoreanu'],
    source: ['Guidelines for Human-AI Interaction', 'Amershi et al.', 2019, 'paper', 'https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/', '10.1145/3290605.3300233'],
    focus: 'designing interaction across initial use, normal use, failure, correction, and adaptation when people work with AI capabilities', mechanism: 'Clear capability boundaries, contextual information, efficient correction, explainable behavior, and appropriate user control shape calibrated reliance and learning over time.',
    example: 'A support assistant drafts answers, shows evidence, routes low-confidence cases, records corrections, and leaves final customer commitments with named staff.', apply: 'Map tasks and harms, assign human and system roles, design uncertainty and override behavior, test with representative users, and monitor reliance and outcomes.', bestFor: 'augmenting judgment where feedback and accountable human intervention remain possible', limit: 'Interface guidance cannot repair invalid data, discriminatory objectives, weak evaluation, or absent institutional accountability.', avoid: 'Do not retain a nominal human reviewer who lacks time, information, authority, or a meaningful alternative.', links: ['sociotechnical-systems', 'ai-governance-nist'],
  },
  {
    id: 'ai-governance-nist', title: 'NIST AI Risk Management Framework', category: 'ai', kind: 'framework', evidence: 'official-framework', period: '2023–present', authors: ['NIST'],
    source: ['Artificial Intelligence Risk Management Framework (AI RMF 1.0)', 'National Institute of Standards and Technology', 2023, 'standard', 'https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-ai-rmf-10', '10.6028/NIST.AI.100-1'],
    focus: 'voluntary, rights-preserving management of AI risks to individuals, organizations, society, and the environment', mechanism: 'Govern is cross-cutting while Map, Measure, and Manage organize contextual analysis, evaluation, prioritization, monitoring, response, documentation, and communication across the lifecycle.',
    example: 'A product division maps affected groups and intended use, evaluates validity and harmful bias, assigns residual-risk ownership, and monitors deployment with a deactivation path.', apply: 'Build a use-case profile, involve affected expertise, connect trustworthy characteristics to evidence, document residual risks, and maintain post-deployment review and shutdown authority.', bestFor: 'creating a shared AI risk vocabulary across technical, product, legal, and governance roles', limit: 'The framework is voluntary and non-prescriptive; adoption does not itself prove an AI system safe, lawful, fair, or trustworthy.', avoid: 'Do not use framework completion as certification or wait for perfect measurement before addressing credible harm.', links: ['it-governance', 'human-ai-teaming'], version: 'AI RMF 1.0; revision announced and pending as of 2026-10-25',
  },
];

export const expandedArticles: ConceptArticle[] = entries.map(article);
