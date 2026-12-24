import { describe, expect, it } from "vitest";
import { getReactElementContext, withReactElementContext } from "../src/react-element-context";

describe("getReactElementContext", () => {
  it("reads a development component chain from a host node Fiber", () => {
    function ProductPage() {}
    function PriceCard() {}
    function Price() {}

    const button = document.createElement("button");
    Object.defineProperty(button, "__reactFiber$test", {
      value: {
        type: "button",
        return: {
          type: Price,
          return: {
            type: PriceCard,
            return: { type: ProductPage, return: null },
          },
        },
      },
    });

    expect(getReactElementContext(button)).toEqual({
      framework: "React",
      componentStack: ["ProductPage", "PriceCard", "Price"],
    });
  });

  it("returns source metadata only when the renderer exposes it", () => {
    function Page() {}
    const button = document.createElement("button");
    Object.defineProperty(button, "__reactFiber$test", {
      value: {
        type: "button",
        _debugSource: null,
        return: {
          type: Page,
          _debugSource: { fileName: "src/page.tsx", lineNumber: 12, columnNumber: 3 },
        },
      },
    });

    expect(getReactElementContext(button)?.source).toBe("src/page.tsx:12:3");
  });

  it("allows a caller-provided resolver to override React metadata", () => {
    function InternalName() {}
    const button = document.createElement("button");
    Object.defineProperty(button, "__reactFiber$test", {
      value: { type: InternalName },
    });
    const options = withReactElementContext({
      getElementContext: () => ({ framework: "Custom", componentStack: ["PublicName"] }),
    });

    expect(options.getElementContext?.(button)).toEqual({
      framework: "Custom",
      componentStack: ["PublicName"],
      source: undefined,
    });
  });

  it("returns no framework context for regular DOM elements", () => {
    expect(getReactElementContext(document.createElement("div"))).toBeNull();
  });
});
