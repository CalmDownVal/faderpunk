import cn from "classnames";

import { useDraggable } from "../../contexts/draggable";
import { COLORS_CLASSES } from "../../utils/class-helpers";
import { pascalToKebab } from "../../utils/utils";
import { Icon } from "../Icon";
import type { Zone } from "./layout";

export interface ZoneHandleProps {
  readonly zone: Zone;
  readonly slotSize: number;
  readonly shift?: number;
}

export const ZoneHandle = ({ zone, slotSize }: ZoneHandleProps) => {
  const { ref, state } = useDraggable(zone);
  const { app, start, end } = zone;

  const className = cn(
    "flex items-center justify-center rounded-md mx-1 cursor-pointer transition-opacity",
    COLORS_CLASSES[app.color].bg,
    {
      "relative z-20 opacity-80 shadow-lg shadow-black": state.isDragging,
      "transition-transform": !state.isDragging,
    },
  );

  const style = {
    gridColumnStart: (start + 1).toString(),
    gridColumnEnd: (zone.end + 1).toString(),
    transform: "",
  };

  const offset = state.isDragging ? state.dragX / slotSize : zone.shift;
  if (Math.abs(offset) > Number.EPSILON) {
    const x = Math.min(Math.max(offset, -start), 16 - end);
    style.transform = `translate3d(${x * slotSize}px, 0, 0)`;
  }

  return (
    <li ref={ref} className={className} style={style}>
      <Icon className="h-8 w-8 text-black" name={pascalToKebab(app.icon)} />
    </li>
  );
};
