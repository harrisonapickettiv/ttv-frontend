import "@testing-library/jest-dom";

// Mock CSS transitions for React Bootstrap components in happy-dom
// This fixes the TimeoutNaNWarning caused by React Bootstrap trying to
// read CSS transition durations, which happy-dom doesn't compute properly
if (typeof window !== "undefined") {
  const originalGetComputedStyle = window.getComputedStyle;

  window.getComputedStyle = function (element: Element) {
    const styles = originalGetComputedStyle(element);

    // Wrap the getPropertyValue method to return valid transition values
    const originalGetPropertyValue = styles.getPropertyValue.bind(styles);

    styles.getPropertyValue = function (property: string): string {
      // Return instant transitions for tests
      if (
        property === "transition-duration" ||
        property === "transition-delay"
      ) {
        return "0ms";
      }
      return originalGetPropertyValue(property);
    };

    return styles;
  };
}

// Clean up timers after each test
afterEach(() => {
  vi.clearAllTimers();
  vi.clearAllMocks();
});
