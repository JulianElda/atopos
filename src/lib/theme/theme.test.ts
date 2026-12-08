import fc from "fast-check";
import { expect, test } from "vitest";

import { initialTheme, otherTheme } from "./theme.ts";

test("p7: toggling the theme twice returns to the starting theme", () => {
  fc.assert(
    fc.property(fc.constantFrom("oak" as const, "linen" as const), (theme) => {
      expect(otherTheme(otherTheme(theme))).toBe(theme);
      expect(otherTheme(theme)).not.toBe(theme);
    }),
  );
});

test("r7.2: with no saved theme, the system preference decides", () => {
  expect(initialTheme({ prefersDark: true })).toBe("linen");
  expect(initialTheme({ prefersDark: false })).toBe("oak");
});

test("r7.4: a saved theme wins over the system preference", () => {
  expect(initialTheme({ prefersDark: true, saved: "oak" })).toBe("oak");
  expect(initialTheme({ prefersDark: false, saved: "linen" })).toBe("linen");
});

test("r7.5: with no readable preference or a junk saved value, the theme is Oak desk", () => {
  expect(initialTheme({})).toBe("oak");
  expect(initialTheme({ saved: "ink" })).toBe("oak");
});
