export type UnitKind =
  | 'organization'
  | 'business-unit'
  | 'department'
  | 'product-group'
  | 'team'
  | 'crew'
  | 'base'
  | 'forum'
  | 'person-role'
  | 'ai-agent'
  | 'external-partner'
  | 'platform-group'
  /** Software service/component in the architecture view — not an organizational unit */
  | 'service';

export type RelationKind =
  | 'reports-to'
  | 'member-of'
  | 'owns'
  | 'depends-on'
  | 'provides-service'
  | 'collaborates-with'
  | 'facilitates'
  | 'shares-information'
  | 'makes-decision-for'
  | 'supports'
  | 'uses-technology';

export type TeamTopologiesType =
  | 'stream-aligned'
  | 'enabling'
  | 'complicated-subsystem'
  | 'platform';

export type InteractionMode = 'collaboration' | 'x-as-a-service' | 'facilitating';

export type UnfixCrewType =
  | 'value-stream'
  | 'platform'
  | 'capability'
  | 'facilitation'
  | 'experience'
  | 'partnership'
  | 'governance';

export type UnfixBaseType =
  | 'fully-integrated'
  | 'strongly-aligned'
  | 'loosely-aligned'
  | 'fully-segregated';

export type UnfixForumType =
  | 'business-model'
  | 'channel'
  | 'customer-journey'
  | 'functional'
  | 'market'
  | 'organizational'
  | 'product'
  | 'regional'
  | 'seasonal'
  | 'technological';

export type UnfixRole = 'chief' | 'captain' | 'chair';

export type LessTeamType = 'feature' | 'component';
export type OrgTopologiesFit = 'aligned' | 'partial' | 'misaligned' | 'unknown';

export type OrgTopologiesSkillsLevel = 1 | 2 | 3 | 4;
export type OrgTopologiesWorkLevel = 1 | 2 | 3 | 4;

/** Current Org Topologies 4×4 cell code, e.g. "TASKS-1" through "WHOLE-4" */
export type OrgTopologiesCode =
  | 'TASKS-1' | 'TASKS-2' | 'TASKS-3' | 'TASKS-4'
  | 'CAPS-1'  | 'CAPS-2'  | 'CAPS-3'  | 'CAPS-4'
  | 'PART-1'  | 'PART-2'  | 'PART-3'  | 'PART-4'
  | 'WHOLE-1' | 'WHOLE-2' | 'WHOLE-3' | 'WHOLE-4';

export interface OrgUnit {
  id: string;
  kind: UnitKind;
  name: string;
  description?: string;
  /** Structural parent (containment), not the same as reports-to relation */
  parentId?: string | null;
  headcount?: number;
  capacityFte?: number;
  purpose?: string;
  mission?: string;
  capabilities?: string[];
  valueStreams?: string[];
  status?: 'current' | 'proposed' | 'retiring';
  teamTopologies?: {
    type: TeamTopologiesType;
    justification?: string;
    loadEstimate?: {
      intrinsic: number;
      extraneous: number;
      germane: number;
      method: string;
    };
  };
  orgTopologies?: {
    skillsMandate: OrgTopologiesSkillsLevel;
    workMandate: OrgTopologiesWorkLevel;
    rationale: string;
    evidence: string[];
    assessmentVersion: string;
    strategyFit?: OrgTopologiesFit;
    targetSkillsMandate?: OrgTopologiesSkillsLevel;
    targetWorkMandate?: OrgTopologiesWorkLevel;
    targetRationale?: string;
  };
  unfix?: {
    crewType?: UnfixCrewType;
    baseId?: string;
    baseType?: UnfixBaseType;
    forumType?: UnfixForumType;
    role?: UnfixRole;
    /** @deprecated Preserved for documents created before role was explicit. */
    isCaptain?: boolean;
  };
  less?: {
    teamType: LessTeamType;
    productId: string;
    requirementAreaId?: string;
    rationale?: string;
  };
  tags: string[];
  metadata?: Record<string, string | number | boolean | null>;
}

export interface OrgRelation {
  id: string;
  kind: RelationKind;
  sourceId: string;
  targetId: string;
  label?: string;
  weight?: number;
  direction: 'directed' | 'undirected';
  interactionMode?: InteractionMode;
  activeFrom?: string;
  activeUntil?: string;
  context?: string;
  evidence?: string;
  assumptions?: string[];
}

export interface ProductArea {
  id: string;
  productId: string;
  name: string;
  description?: string;
  /** An Area Backlog is a customer-centric view into the one Product Backlog. */
  areaBacklogId?: string;
  areaProductOwnerUnitId?: string;
  /** @deprecated Read for backward compatibility; use areaBacklogId. */
  productBacklogId?: string;
}

export interface Product {
  id: string;
  name: string;
  vision?: string;
  backlogId?: string;
  productOwnerUnitId?: string;
  commonSprint?: boolean;
}

export interface ValueStream {
  id: string;
  name: string;
  stageIds: string[];
  /** Services a typical change in this stream touches; owners are derived from `owns` relations */
  serviceIds?: string[];
}

export interface StageDefinition {
  id: string;
  name: string;
  owningUnitId: string;
  serviceTimeHours?: number;
}

export interface Capability {
  id: string;
  name: string;
  category?: string;
}

export interface DesignIntent {
  strategicGoal?: string;
  targetOutcomes?: string[];
  constraints?: string[];
  orgTopologies?: {
    madeStage: 'map' | 'assess' | 'design' | 'elevate';
    experiments: ChangeExperiment[];
  };
}

export interface ChangeExperiment {
  id: string;
  title: string;
  hypothesis: string;
  unitIds: string[];
  measure: string;
  safeToTry: string;
  status: 'proposed' | 'running' | 'complete';
}

export interface Annotation {
  id: string;
  targetId?: string;
  text: string;
  kind: 'note' | 'assumption' | 'risk';
}

export interface ViewState {
  positions: Record<string, { x: number; y: number }>;
  zoom?: number;
  pan?: { x: number; y: number };
}

export interface SnapshotMeta {
  id: string;
  name: string;
  createdAt: string;
}

export interface OrganizationDocument {
  schemaVersion: 1;
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  units: OrgUnit[];
  relations: OrgRelation[];
  products: Product[];
  productAreas: ProductArea[];
  valueStreams: ValueStream[];
  stageDefinitions: StageDefinition[];
  capabilities: Capability[];
  scenario?: { id: string; version: string; context: string };
  designIntent: DesignIntent;
  annotations: Annotation[];
  viewStates: Record<string, ViewState>;
  /** Only snapshot metadata lives here; full data is in IndexedDB */
  snapshots: SnapshotMeta[];
}

export interface Diagnostic {
  id: string;
  level: 'info' | 'warning' | 'error';
  entityIds: string[];
  title: string;
  explanation: string;
  recommendation?: string;
  conceptId?: string;
}
