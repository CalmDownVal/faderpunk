import { useContext, useMemo, useRef, useState } from "react";

import { context, type ContextType } from "./context";
import type { DragState } from "./types";

const INITIAL_STATE: DragState = {
  isDragging: false,
  dragX: 0.0,
  dragY: 0.0,
};

const E_PASSIVE: AddEventListenerOptions = {
  passive: true,
};

/**
 * Adds a drag'n'drop behavior to a referenced element, updating the component
 * when drag coordinates change.
 *
 * This hook only tracks pointer movements and does not apply any styles to the
 * element, that's up to you!
 *
 * Additionally, if this component is within a `<DraggableScope>`, drag events
 * will also call the scope's handlers, passing along the `item` argument, if
 * given.
 */
export function useDraggable<T = unknown>(item?: T) {
  const scope: ContextType<T> | null = useContext(context);
  const [state, setState] = useState(INITIAL_STATE);
  const itemRef = useRef(item);
  itemRef.current = item;

  const ref = useMemo(() => {
    let target: HTMLElement | null = null;
    let pointerId: number | undefined;
    let startX: number = 0.0;
    let startY: number = 0.0;
    let dragX: number = 0.0;
    let dragY: number = 0.0;

    const syncState = () =>
      setState({
        isDragging: pointerId !== undefined,
        dragX,
        dragY,
      });

    const onPointerDown = (e: PointerEvent) => {
      if (!target || pointerId !== undefined) {
        return;
      }

      target.setPointerCapture(e.pointerId);
      pointerId = e.pointerId;
      startX = e.x;
      startY = e.y;
      dragX = 0.0;
      dragY = 0.0;

      scope?.dragStart({ item: itemRef.current, dragX, dragY });
      syncState();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!target || pointerId !== e.pointerId) {
        return;
      }

      dragX = e.x - startX;
      dragY = e.y - startY;

      scope?.dragMove({ item: itemRef.current, dragX, dragY });
      syncState();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!target || pointerId !== e.pointerId) {
        return;
      }

      pointerId = undefined;

      scope?.dragEnd({ item: itemRef.current, dragX, dragY });
      syncState();
    };

    return (node: HTMLElement | null) => {
      if (target === node) {
        return;
      }

      if (target) {
        target.removeEventListener("pointerdown", onPointerDown);
        target.removeEventListener("pointermove", onPointerMove);
        target.removeEventListener("pointerup", onPointerUp);
        target.removeEventListener("pointercancel", onPointerUp);
        target.removeEventListener("lostpointercapture", onPointerUp);

        if (pointerId !== undefined) {
          target.releasePointerCapture(pointerId);
        }
      }

      if (node) {
        node.addEventListener("pointerdown", onPointerDown, E_PASSIVE);
        node.addEventListener("pointermove", onPointerMove, E_PASSIVE);
        node.addEventListener("pointerup", onPointerUp, E_PASSIVE);
        node.addEventListener("pointercancel", onPointerUp, E_PASSIVE);
        node.addEventListener("lostpointercapture", onPointerUp, E_PASSIVE);
      }

      target = node;
      pointerId = undefined;
    };
  }, [scope]);

  return { state, ref };
}
