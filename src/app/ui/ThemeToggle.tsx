"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  // false no servidor/hidratação, true no cliente
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  if (!mounted) return null

  return (
    <button
      onClick={() =>
        setTheme(resolvedTheme === "dark" ? "light" : "dark")
      }
      className="
        fixed
        bottom-20 right-6
        z-50
        flex items-center justify-center
        w-12 h-12
        rounded-xl
        bg-white/80 dark:bg-black/80
        backdrop-blur
        border border-primary/50 dark:border-primary/50
        shadow-sm
        hover:scale-105
        text-primary
        transition-all duration-300
      "
      aria-label="Alternar tema"
    >
      {resolvedTheme === "dark" ? (
        <Sun size={18} />
      ) :
        (
          <Moon size={18} />
      )}
    </button>
  )
}
