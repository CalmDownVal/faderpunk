import type { App, AppLayout, AppSlot } from "../../utils/types";

export interface Zone {
  readonly id: number;
  readonly app: App;
  readonly start: number;
  readonly end: number;
  readonly shift: number;
}

export interface DragZone {
  readonly start: number;
  readonly end: number;
  readonly shift: number;
}

export type Mutable<T> = { -readonly [K in keyof T]: T[K] };
export type RawLayout = AppLayout | null | undefined;
export type MutableNormalizedLayout = Mutable<Zone>[];
export type NormalizedLayout = readonly Zone[];

function byStartAsc(a: Zone, b: Zone) {
  return a.start - b.start;
}

export function normalizeLayout(rawLayout: RawLayout) {
  const zones: MutableNormalizedLayout = [];
  if (rawLayout) {
    const count = rawLayout.length;
    let index = 0;
    let slot;

    for (; index < count; index += 1) {
      slot = rawLayout[index];
      if (!slot.app) {
        // exclude slots without an app
        continue;
      }

      zones.push({
        id: slot.id,
        app: slot.app,
        start: slot.startChannel,
        end: slot.startChannel + Number(slot.app.channels),
        shift: 0,
      });
    }
  }

  return zones.sort(byStartAsc);
}

function findDraggedZone(layout: NormalizedLayout, drag: DragZone) {
  let index = 0;
  let zone;

  for (; index < layout.length; index += 1) {
    zone = layout[index];
    if (zone.start === drag.start && zone.end === drag.end) {
      return zone;
    }
  }

  return null;
}

function getAvailableSpace(
  layout: NormalizedLayout,
  start: number,
  end: number,
) {
  let space = end - start;
  let index = 0;
  let zone;

  for (; index < layout.length; index += 1) {
    zone = layout[index];
    space -= Math.max(
      zone.end -
        zone.start -
        Math.max(start - zone.start, 0) -
        Math.max(zone.end - end, 0),
      0,
    );
  }

  return space;
}

/**
 * solves layout by shifting overlapping zones in the direction opposite to the
 * dragging motion, attempts to preserve previous layout as much as possible
 *
 * this algo assumes that we're dragging an app that was already present in the
 * layout - thus there's always enough space (!) otherwise it simply gives up
 *
 * the solved layout is returned via the `shift` properties of individual zones
 */
export function solveCounterShift(rawLayout: RawLayout, drag: DragZone) {
  const layout = normalizeLayout(rawLayout);
  const dragged = findDraggedZone(layout, drag);
  if (!dragged) {
    return layout; // dragged zone not found, give up
  }

  const shift = Math.round(drag.shift);
  const count = layout.length;

  // store shift of the dragged zone
  (dragged as Mutable<Zone>).shift = shift;

  // calculate shifts...
  let dragStart = drag.start + shift;
  let dragEnd = drag.end + shift;
  let index;
  let zone;

  if (shift > 0) {
    // find the last overlapping zone
    for (index = count - 1; index >= 0; index -= 1) {
      zone = layout[index];
      if (dragStart < zone.end && dragEnd > zone.start) {
        break;
      }
    }

    // no overlaps, nothing to solve
    if (index < 0 || zone === dragged) {
      return layout;
    }

    const space =
      getAvailableSpace(layout, 0, zone!.start) + (drag.end - drag.start);

    for (; index >= 0; index -= 1) {
      zone = layout[index];
      if (zone === dragged) {
        continue; // exclude dragged zone from calculation
      }

      if (dragStart < zone.end && dragEnd > zone.start) {
        zone.shift -= Math.min(zone.end - dragStart, space);
        dragStart -= zone.end - zone.start;
      }
    }
  } else if (shift < 0) {
    // find the last overlapping zone
    for (index = 0; index < count; index += 1) {
      zone = layout[index];
      if (dragStart < zone.end && dragEnd > zone.start) {
        break;
      }
    }

    // no overlaps, nothing to solve
    if (index >= count || zone === dragged) {
      return layout;
    }

    const space =
      getAvailableSpace(layout, zone!.end, 16) + (drag.end - drag.start);

    for (; index < count; index += 1) {
      zone = layout[index];
      if (zone === dragged) {
        continue; // exclude dragged zone from calculation
      }

      if (dragStart < zone.end && dragEnd > zone.start) {
        zone.shift += Math.min(dragEnd - zone.start, space);
        dragEnd += zone.end - zone.start;
      }
    }
  }

  return layout;
}

export function commitLayout(layout: NormalizedLayout): AppLayout {
  return layout.map<AppSlot>((it) => ({
    id: it.id,
    app: it.app,
    startChannel: it.start + it.shift,
  }));
}
