"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [label, setLabel] = useState("Toggle color theme");

  useEffect(() => {
    const dark = document.documentElement.classList.contains("dark");
    setLabel(dark ? "Switch to light theme" : "Switch to dark theme");
  }, []);

  function toggle() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next === "dark" ? "dark" : "light";
    localStorage.setItem("theme", next);
    document.cookie = `theme=${next};path=/;max-age=31536000;samesite=lax`;
    setLabel(next === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }

  return (
    <button type="button" onClick={toggle} aria-label={label} className="rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink">
      Theme
    </button>
  );
}
