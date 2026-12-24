import type { GuideframeElementContext, GuideframeOptions } from "@guideframe/core";

type ReactFiber = {
  type?: unknown;
  elementType?: unknown;
  return?: ReactFiber | null;
  _debugSource?: { fileName?: unknown; lineNumber?: unknown; columnNumber?: unknown } | null;
};

function getTypeName(type: unknown): string {
  if (typeof type === "function") {
    const named = type as { displayName?: unknown; name?: unknown };
    return typeof named.displayName === "string"
      ? named.displayName
      : typeof named.name === "string"
        ? named.name
        : "";
  }
  if (!type || typeof type !== "object") return "";
  const wrapper = type as {
    displayName?: unknown;
    type?: unknown;
    render?: unknown;
  };
  if (typeof wrapper.displayName === "string") return wrapper.displayName;
  return getTypeName(wrapper.render) || getTypeName(wrapper.type);
}

function formatSource(source: ReactFiber["_debugSource"]) {
  if (!source || typeof source.fileName !== "string") return undefined;
  const line = typeof source.lineNumber === "number" ? source.lineNumber : undefined;
  const column = typeof source.columnNumber === "number" ? source.columnNumber : undefined;
  return `${source.fileName}${line ? `:${line}` : ""}${column ? `:${column}` : ""}`;
}

/**
 * Reads only React's development Fiber metadata. React does not expose a public
 * DOM-to-component lookup API, so this is best-effort and always has a DOM
 * selector fallback in core.
 */
export function getReactElementContext(element: Element): GuideframeElementContext | null {
  try {
    const fiberKey = Object.getOwnPropertyNames(element).find(
      (key) => key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"),
    );
    if (!fiberKey) return null;
    let fiber: ReactFiber | null = (element as unknown as Record<string, ReactFiber>)[fiberKey];
    if (!fiber || typeof fiber !== "object") return null;

    const nearestFirst: string[] = [];
    let source: string | undefined;
    let depth = 0;
    while (fiber && depth < 80) {
      const name = getTypeName(fiber.elementType) || getTypeName(fiber.type);
      if (name && nearestFirst.at(-1) !== name) nearestFirst.push(name);
      source ??= formatSource(fiber._debugSource);
      fiber = fiber.return ?? null;
      depth += 1;
    }
    if (nearestFirst.length === 0 && !source) return null;
    const context: GuideframeElementContext = { framework: "React" };
    if (nearestFirst.length) context.componentStack = nearestFirst.slice(0, 8).reverse();
    if (source) context.source = source;
    return context;
  } catch {
    return null;
  }
}

export function withReactElementContext(options: GuideframeOptions): GuideframeOptions {
  return {
    ...options,
    getElementContext(element) {
      const reactContext = getReactElementContext(element);
      let customContext: GuideframeElementContext | null | undefined;
      try {
        customContext = options.getElementContext?.(element);
      } catch {
        customContext = null;
      }
      const context: GuideframeElementContext = {
        framework: customContext?.framework ?? reactContext?.framework,
        componentStack: customContext?.componentStack ?? reactContext?.componentStack,
        source:
          customContext?.source ??
          reactContext?.source ??
          element.getAttribute("data-source") ??
          element.getAttribute("data-component-source") ??
          undefined,
      };
      return context.framework || context.componentStack || context.source ? context : null;
    },
  };
}
