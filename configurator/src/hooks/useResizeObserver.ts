import { useEffect, useMemo, useState } from "react";

interface ObserverState<TElement extends Element = Element> {
  readonly current: TElement | null;
  readonly inline: number;
  readonly block: number;
}

const INITIAL_STATE: ObserverState<never> = {
  current: null,
  inline: 0.0,
  block: 0.0,
};

/**
 * reports the observed size of a referenced element, updating the component
 * when size changes
 *
 * This implementation only support observing a single element and always
 * holds its own observer, no attempt at reusing existing ones - use sparingly!
 */
export function useResizeObserver<TElement extends Element = Element>() {
  const [state, setState] = useState<ObserverState<TElement>>(INITIAL_STATE);
  const instance = useMemo(() => {
    let current: TElement | null = null;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || entry.target !== current) {
        return;
      }

      const size = entry.borderBoxSize[0];
      if (size) {
        setState({
          current,
          inline: size.inlineSize,
          block: size.blockSize,
        });
      }
    });

    const ref = (node: TElement | null) => {
      if (current) {
        observer.unobserve(current);
      }

      current = node;
      if (node) {
        observer.observe(node, { box: "border-box" });
      }
    };

    return {
      observer,
      ref,
    };
  }, []);

  useEffect(() => () => instance.observer.disconnect(), [instance]);
  return { ...state, ref: instance.ref };
}
