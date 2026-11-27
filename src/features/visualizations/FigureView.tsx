import React from 'react';
import { VIZ_COMPONENTS } from './index';

/** The figure itself. This module (and everything it imports) is loaded lazily by FigureCard. */
export default function FigureView({ id }: { id: string }) {
  const View = Object.hasOwn(VIZ_COMPONENTS, id) ? VIZ_COMPONENTS[id]! : null;
  return View ? <View /> : <p role="alert">Figure “{id}” has no view.</p>;
}
