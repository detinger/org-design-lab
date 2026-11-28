import { TabList } from '@/components/ui/TabList';

export type ReferenceView = 'articles' | 'timeline';

const TABS: Array<{ id: ReferenceView; label: string }> = [
  { id: 'articles', label: 'Concepts' },
  { id: 'timeline', label: 'Timeline' },
];

/** The Concepts / Timeline chooser shown at the top right of every Reference page. */
export function ReferenceChooser({ active, onChange }: { active: ReferenceView; onChange: (view: ReferenceView) => void }) {
  return (
    <div className="ref-tabs">
      <TabList tabs={TABS} activeTab={active} onTabChange={id => onChange(id as ReferenceView)} aria-label="Reference sections" />
    </div>
  );
}

/** Where each view lives. */
export const referenceHref = (view: ReferenceView) => (view === 'timeline' ? '/encyclopedia?tab=timeline' : '/encyclopedia');
