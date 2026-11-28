import { type DragEvent } from 'react';
import { FAMILIES, NODE_DEF, NODE_TYPES_BY_FAMILY, type OrgNodeType } from '@/domain/studio/graph';
import { Glyph, toneStyle } from './CanvasNode';

export const DND_TYPE = 'application/x-org-primitive';

const startDrag = (e: DragEvent, type: OrgNodeType) => {
  e.dataTransfer.setData(DND_TYPE, type);
  e.dataTransfer.effectAllowed = 'copy';
};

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
                onDragStart={e => startDrag(e, type)}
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

/**
 * The compact palette shown in the collapsed left rail: just the primitive icons in a scrollable column,
 * grouped by family with a thin divider between groups. Each icon stays fully functional — draggable onto the
 * canvas (same DND payload) and clickable to describe — and reveals its label (and family) on hover in a
 * flyout to the right. The flyout sits outside the scroll clip (position: fixed via CSS) so it is not cut off.
 */
export function PaletteRail({ onDescribe, active }: { onDescribe: (type: OrgNodeType) => void; active: OrgNodeType | null }) {
  return (
    <div className="og-rail-palette" role="group" aria-label="Organisation primitives">
      {FAMILIES.map((fam, i) => (
        <div key={fam.id} className={`og-rail-group${i > 0 ? ' has-divider' : ''}`}>
          {NODE_TYPES_BY_FAMILY[fam.id].map(type => (
            <button
              key={type}
              type="button"
              className={`og-rail-chip${active === type ? ' is-active' : ''}`}
              style={toneStyle(type)}
              draggable
              aria-pressed={active === type}
              aria-label={`${NODE_DEF[type].label} — ${fam.label}. Drag onto the canvas to add; click for details.`}
              onDragStart={e => startDrag(e, type)}
              onClick={() => onDescribe(type)}
            >
              <span className="og-rail-ico"><Glyph type={type} /></span>
              <span className="og-rail-flyout" aria-hidden="true">
                <strong>{NODE_DEF[type].label}</strong>
                <span className="og-rail-fam">{fam.label}</span>
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
