"use client";

import { useEffect } from "react";

export function ThemeSync({ theme }: { theme: string }) {
  useEffect(() => {
    if (theme === "system") {
      localStorage.removeItem("theme");
      const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      return;
    }
    if (theme !== "light" && theme !== "dark") return;
    localStorage.setItem("theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme === "dark" ? "dark" : "light";
  }, [theme]);

  return null;
}
