import { ARTICLE_BY_ID } from '../src/data/encyclopedia';
import { VISUALIZATIONS } from '../src/data/visualizations';

const failures: string[] = [];

for (const visualization of VISUALIZATIONS) {
  if (visualization.provenance.kind !== 'original-implementation') {
    failures.push(`${visualization.id}: unexpected provenance kind`);
  }
  if (visualization.provenance.sourceConceptIds.length === 0) {
    failures.push(`${visualization.id}: no source concepts declared`);
  }
  for (const conceptId of visualization.provenance.sourceConceptIds) {
    const article = ARTICLE_BY_ID.get(conceptId);
    if (!article) failures.push(`${visualization.id}: source concept ${conceptId} does not exist`);
    else if (article.primarySources.length === 0) failures.push(`${visualization.id}: source concept ${conceptId} has no primary source`);
  }
}

if (failures.length) {
  console.error(`Visual provenance audit failed:\n${failures.map(item => `- ${item}`).join('\n')}`);
  process.exit(1);
}

console.log(`Visual provenance audit passed for ${VISUALIZATIONS.length} original visualizations; every recipe points to sourced encyclopedia concepts.`);
