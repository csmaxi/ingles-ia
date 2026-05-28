"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Inicio" },
  { href: "/palabras", label: "Palabras" },
  { href: "/tarjetas", label: "Tarjetas" },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <nav className="border-border bg-background flex items-center gap-6 border-b px-6 py-3">
      <span className="font-heading text-lg font-bold tracking-tight">
        Inglés IA
      </span>
      <div className="flex gap-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "text-sm font-medium transition-colors hover:text-foreground/80",
              pathname === link.href
                ? "text-foreground"
                : "text-foreground/60",
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
