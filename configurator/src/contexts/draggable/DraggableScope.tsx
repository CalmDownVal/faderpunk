import { useMemo, useRef, type ReactNode } from "react";

import { context, type ContextType } from "./context";
import type { DragHandler } from "./types";

export interface DraggableContextProps<T = unknown> {
  readonly onDragStart?: DragHandler<T>;
  readonly onDragEnd?: DragHandler<T>;
  readonly onDragMove?: DragHandler<T>;
  readonly children: ReactNode;
}

/**
 * A scope for draggable UI elements. Any components using `useDraggable` will
 * report their drag events to this provider.
 */
export const DraggableScope = <T,>(props: DraggableContextProps<T>) => {
  const propsRef = useRef(props);
  propsRef.current = props;

  const instance: ContextType<T> = useMemo(
    () => ({
      dragStart: (e) => propsRef.current.onDragStart?.(e),
      dragEnd: (e) => propsRef.current.onDragEnd?.(e),
      dragMove: (e) => propsRef.current.onDragMove?.(e),
    }),
    [],
  );

  return <context.Provider value={instance}>{props.children}</context.Provider>;
};
