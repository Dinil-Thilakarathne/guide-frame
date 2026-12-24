import type { GuideframeElementContext } from "./types";

const stableAttributes = [
  "data-testid",
  "data-test",
  "data-cy",
  "data-qa",
  "data-component",
  "role",
  "name",
  "type",
];

export type GuideframeElementIdentity = {
  label: string;
  selector: string;
  context: GuideframeElementContext | null;
};

function escapeIdentifier(value: string) {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/[^a-zA-Z0-9_-]/g, (character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return `\\${codePoint.toString(16)} `;
  });
}

function escapeAttributeValue(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/[\n\r\f]/g, " ");
}

function scopeFor(element: Element): ParentNode {
  const root = element.getRootNode();
  return "querySelectorAll" in root ? (root as ParentNode) : document;
}

function isUnique(scope: ParentNode, selector: string, element: Element) {
  try {
    const matches = scope.querySelectorAll(selector);
    return matches.length === 1 && matches[0] === element;
  } catch {
    return false;
  }
}

function attributeSelector(element: Element, attribute: string) {
  const value = element.getAttribute(attribute)?.trim();
  if (!value) return "";
  return `[${attribute}="${escapeAttributeValue(value)}"]`;
}

function isUtilityClass(className: string) {
  const token = className.split(":").at(-1) ?? className;
  return /^(?:-?(?:m|mx|my|mt|mr|mb|ml|ms|me|p|px|py|pt|pr|pb|pl|ps|pe|w|h|min-w|max-w|min-h|max-h|gap|gap-x|gap-y|top|right|bottom|left|inset|z|flex|grid|items|justify|content|self|place|bg|text|font|leading|tracking|rounded|border|shadow|opacity|overflow|col|row)(?:-|$)|(?:block|inline|inline-block|inline-flex|inline-grid|hidden|absolute|relative|fixed|sticky|static|sr-only)|container$)/.test(
    token,
  );
}

function meaningfulClass(element: Element) {
  const classValue = typeof element.className === "string" ? element.className : "";
  return classValue.split(/\s+/).find((name) => name && !isUtilityClass(name)) ?? "";
}

export function describeElementTarget(
  element: Element,
): Pick<GuideframeElementIdentity, "label" | "selector"> {
  const tag = element.tagName.toLowerCase();
  const scope = scopeFor(element);
  const id = element.id.trim();
  if (id && isUnique(scope, `#${escapeIdentifier(id)}`, element)) {
    return { label: `${tag}#${id}`, selector: `#${escapeIdentifier(id)}` };
  }

  for (const attribute of stableAttributes) {
    const selector = `${tag}${attributeSelector(element, attribute)}`;
    if (selector !== tag && isUnique(scope, selector, element)) {
      return {
        label: `${tag}[${attribute}="${element.getAttribute(attribute)}"]`,
        selector,
      };
    }
  }

  const path: string[] = [];
  let current: Element | null = element;
  while (current && path.length < 12) {
    const currentTag = current.tagName.toLowerCase();
    let segment = currentTag;
    const currentId = current.id.trim();
    if (currentId) {
      segment += `#${escapeIdentifier(currentId)}`;
    } else {
      const stableAttribute = stableAttributes.find((attribute) =>
        current?.hasAttribute(attribute),
      );
      if (stableAttribute) segment += attributeSelector(current, stableAttribute);
    }
    const siblings = current.parentElement
      ? Array.from(current.parentElement.children).filter(
          (sibling) => sibling.tagName === current?.tagName,
        )
      : [];
    if (siblings.length > 1 && !isUnique(scope, segment, current)) {
      segment += `:nth-of-type(${siblings.indexOf(current) + 1})`;
    }
    path.unshift(segment);
    const candidate = path.join(" > ");
    if (isUnique(scope, candidate, element)) {
      const className = meaningfulClass(element);
      return {
        label: className ? `${tag}.${className}` : tag,
        selector: candidate,
      };
    }
    current = current.parentElement;
  }

  const className = meaningfulClass(element);
  return {
    label: className ? `${tag}.${className}` : tag,
    selector: path.join(" > ") || tag,
  };
}

export function identifyElement(
  element: Element,
  getElementContext?: (element: Element) => GuideframeElementContext | null | undefined,
): GuideframeElementIdentity {
  const target = describeElementTarget(element);
  const attributeSource =
    element.getAttribute("data-source") ?? element.getAttribute("data-component-source");
  let context: GuideframeElementContext | null | undefined;
  try {
    context = getElementContext?.(element);
  } catch {
    context = null;
  }
  context ??= attributeSource ? { source: attributeSource } : null;
  return { ...target, context };
}

export function formatElementIdentity(identity: GuideframeElementIdentity) {
  const details = [`Target: ${identity.label}`, `Selector: ${identity.selector}`];
  if (identity.context?.componentStack?.length) {
    details.push(
      `${identity.context.framework ?? "Components"}: ${identity.context.componentStack.join(" > ")}`,
    );
  }
  if (identity.context?.source) details.push(`Source: ${identity.context.source}`);
  return details.join("\n");
}
