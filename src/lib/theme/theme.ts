export type Theme = "linen" | "oak";

/** localStorage key; src/app.html reads it too, before first paint. */
export const THEME_KEY = "atopos.theme";

export const THEME_NAMES: Record<Theme, string> = {
  linen: "Night linen",
  oak: "Oak desk",
};

/** A saved theme wins; then the system preference (R7.2); Oak desk if neither (R7.5). */
export function initialTheme({
  prefersDark,
  saved,
}: {
  prefersDark?: boolean;
  saved?: unknown;
}): Theme {
  if (isTheme(saved)) {
    return saved;
  }
  return prefersDark === true ? "linen" : "oak";
}

export function isTheme(value: unknown): value is Theme {
  return value === "oak" || value === "linen";
}

export function otherTheme(theme: Theme): Theme {
  return theme === "oak" ? "linen" : "oak";
}
