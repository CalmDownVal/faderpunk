import cn from "classnames";
import { useState } from "react";

import { DraggableScope, type DragEvent } from "../../contexts/draggable";
import { useResizeObserver } from "../../hooks/useResizeObserver";
import type { AppLayout } from "../../utils/types";
import { ZoneHandle } from "./ZoneHandle";
import {
  commitLayout,
  normalizeLayout,
  solveCounterShift,
  type DragZone,
  type Zone,
} from "./layout";

export interface AppsPanelProps {
  readonly layout: AppLayout | undefined;
  readonly onChangeLayout?: (layout: AppLayout) => void;
}

const SLOTS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
];

export const AppsPanel = ({
  layout: rawLayout,
  onChangeLayout,
}: AppsPanelProps) => {
  // measure grid size to divide drag offsets (in client pixels) yielding friendly grid units
  const observer = useResizeObserver();
  const slotSize = observer.inline / 16.0;

  // calculate layout, applying temporary offsets while dragging apps around
  const [drag, setDrag] = useState<DragZone | null>(null);
  const onDragMove = (e: DragEvent<Zone>) => {
    if (!e.item) {
      return;
    }

    const dir = Math.sign(e.dragX);
    if (dir === 0) {
      return;
    }

    const { start, end } = e.item;
    const shift = Math.min(Math.max(e.dragX / slotSize, -start), 16.0 - end);
    setDrag({ start, end, shift });
  };

  const layout = drag
    ? solveCounterShift(rawLayout, drag)
    : normalizeLayout(rawLayout);

  // handle drop -> report layout change
  const onDragEnd = () => {
    setDrag(null);
    onChangeLayout?.(commitLayout(layout));
  };

  const dragStart = drag ? drag.start + Math.round(drag.shift) : 0;
  const dragEnd = drag ? drag.end + Math.round(drag.shift) : 0;
  return (
    <div className="fixed inset-0 top-auto z-10 bg-black pt-4 pb-8 select-none">
      <div ref={observer.ref} className="relative mx-auto h-20 max-w-6xl">
        <ol className="absolute inset-0 grid grid-cols-16 text-sm font-bold text-white">
          {SLOTS.map((it, index) => (
            <li
              key={it}
              className={cn("flex items-end justify-center", {
                "opacity-40": !(drag && index >= dragStart && index < dragEnd),
              })}
            >
              {it}
            </li>
          ))}
        </ol>
        <ol className="absolute inset-0 bottom-8 grid grid-cols-16">
          <DraggableScope<Zone> onDragMove={onDragMove} onDragEnd={onDragEnd}>
            {layout.map((it) => (
              <ZoneHandle key={it.id} zone={it} slotSize={slotSize} />
            ))}
          </DraggableScope>
        </ol>
      </div>
    </div>
  );
};
