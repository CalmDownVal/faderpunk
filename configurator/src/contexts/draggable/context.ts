import { createContext } from "react";

import type { DragHandler } from "./types";

export interface ContextType<T = unknown> {
  readonly dragStart: DragHandler<T>;
  readonly dragEnd: DragHandler<T>;
  readonly dragMove: DragHandler<T>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const context = createContext<ContextType<any> | null>(null);
