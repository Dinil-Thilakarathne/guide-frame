import { beforeEach, describe, expect, it } from "vitest";
import {
  describeElementTarget,
  formatElementIdentity,
  identifyElement,
} from "../src/element-identity";

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("describeElementTarget", () => {
  it("prefers stable test identifiers over utility classes", () => {
    const button = document.createElement("button");
    button.className = "flex mx-auto";
    button.dataset.testid = "save-profile";
    document.body.append(button);

    expect(describeElementTarget(button)).toEqual({
      label: 'button[data-testid="save-profile"]',
      selector: 'button[data-testid="save-profile"]',
    });
  });

  it("builds a unique structural selector when the element has only utility classes", () => {
    const main = document.createElement("main");
    const first = document.createElement("div");
    const second = document.createElement("div");
    first.className = "flex mx-auto";
    second.className = "flex mx-auto";
    main.append(first, second);
    document.body.append(main);

    expect(describeElementTarget(second)).toEqual({
      label: "div",
      selector: "div:nth-of-type(2)",
    });
    expect(document.querySelectorAll(describeElementTarget(second).selector)).toHaveLength(1);
  });

  it("uses an ID when it uniquely identifies the target", () => {
    const element = document.createElement("section");
    element.id = "pricing section";
    document.body.append(element);

    const identity = describeElementTarget(element);
    expect(document.querySelector(identity.selector)).toBe(element);
  });

  it("disambiguates duplicate IDs in the structural selector", () => {
    const first = document.createElement("button");
    const second = document.createElement("button");
    first.id = "duplicate";
    second.id = "duplicate";
    document.body.append(first, second);

    const identity = describeElementTarget(second);
    const matches = document.querySelectorAll(identity.selector);
    expect(matches).toHaveLength(1);
    expect(matches[0]).toBe(second);
  });
});

describe("identifyElement", () => {
  it("adds optional framework context without losing its DOM selector", () => {
    const element = document.createElement("button");
    document.body.append(element);
    const identity = identifyElement(element, () => ({
      framework: "React",
      componentStack: ["CheckoutPage", "SubmitButton"],
      source: "src/checkout.tsx:28:4",
    }));

    expect(formatElementIdentity(identity)).toContain("Selector: button");
    expect(formatElementIdentity(identity)).toContain("React: CheckoutPage > SubmitButton");
    expect(formatElementIdentity(identity)).toContain("Source: src/checkout.tsx:28:4");
  });
});
