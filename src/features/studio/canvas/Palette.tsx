import { FAMILIES, NODE_DEF, NODE_TYPES_BY_FAMILY, type OrgNodeType } from '@/domain/studio/graph';
import { Glyph, toneStyle } from './CanvasNode';

export const DND_TYPE = 'application/x-org-primitive';

/**
 * The palette of primitives, grouped by family. A chip is dragged onto the canvas to add it; clicking it
 * opens a description instead (it does not add). Mirrors the ConceptTool palette: tone-coloured chip + badge.
 */
export function Palette({ onDescribe, active }: { onDescribe: (type: OrgNodeType) => void; active: OrgNodeType | null }) {
  return (
    <div className="og-palette" role="group" aria-label="Organisation primitives">
      {FAMILIES.map(fam => (
        <div key={fam.id} className="og-pal-group">
          <span className="og-pal-title" title={fam.blurb}>{fam.label}</span>
          <div className="og-pal-chips">
            {NODE_TYPES_BY_FAMILY[fam.id].map(type => (
              <button
                key={type}
                type="button"
                className={`og-chip${active === type ? ' is-active' : ''}`}
                style={toneStyle(type)}
                draggable
                aria-pressed={active === type}
                title={`${NODE_DEF[type].hint}. Drag onto the canvas to add; click for details.`}
                onDragStart={e => { e.dataTransfer.setData(DND_TYPE, type); e.dataTransfer.effectAllowed = 'copy'; }}
                onClick={() => onDescribe(type)}
              >
                <span className="og-chip-badge"><Glyph type={type} /></span>
                {NODE_DEF[type].label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
