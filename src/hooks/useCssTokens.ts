import { useEffect, useState } from 'react';

/**
 * Resolves CSS custom properties to concrete values (SVG presentation attributes, e.g. Recharts
 * `fill`, cannot use `var()`), and re-resolves them when the theme changes.
 */
export function useCssTokens<T extends string>(names: readonly T[]): Record<T, string> {
  const read = () => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map(n => [n, style.getPropertyValue(n).trim()])) as Record<T, string>;
  };
  const [values, setValues] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setValues(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMedia = () => setValues(read());
    media?.addEventListener?.('change', onMedia);
    return () => { observer.disconnect(); media?.removeEventListener?.('change', onMedia); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return values;
}
