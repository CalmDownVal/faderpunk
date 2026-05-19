export interface DragHandler<T = unknown> {
  (e: DragEvent<T>): void;
}

export interface DragEvent<T = unknown> {
  /** the item being dragged */
  readonly item?: T;
  /** the distance by which the element has been dragged along the X axis */
  readonly dragX: number;
  /** the distance by which the element has been dragged along the Y axis */
  readonly dragY: number;
}

export interface DragState {
  /** whether dragging is currently active or not */
  readonly isDragging: boolean;
  /** the distance by which the element has been dragged along the X axis */
  readonly dragX: number;
  /** the distance by which the element has been dragged along the Y axis */
  readonly dragY: number;
}
