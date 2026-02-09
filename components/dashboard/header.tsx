"use client"

import { Menu, X, Users, BookOpen, FileMusic, LayoutDashboard, LogOut, UserCog, Music } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/lib/auth-context"
import { useMusicalNotes, MusicalNotesContainer } from "@/hooks/use-musical-notes"

const baseNavigation = [
  { name: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard, adminOnly: false },
  { name: "Alunos", href: "/app/alunos", icon: Users, adminOnly: false },
  { name: "Fases MSA", href: "/app/fases", icon: BookOpen, adminOnly: false },
  { name: "Hinos", href: "/app/hinos", icon: FileMusic, adminOnly: false },
  { name: "Usuarios", href: "/app/usuarios", icon: UserCog, adminOnly: true },
]

export function Header() {
  const { notes, triggerNotes } = useMusicalNotes()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user, isAdmin } = useAuth()

  const navigation = baseNavigation.filter(item => !item.adminOnly || isAdmin)

  const handleLogout = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch (error) {
      console.error("[v0] Logout error:", error)
    } finally {
      localStorage.removeItem("aluno_session")
      router.push("/app/login")
      router.refresh()
    }
  }

  return (
    <>
    <MusicalNotesContainer notes={notes} />
    <header className="sticky top-0 z-50 border-b border-border bg-card">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/app/dashboard" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Music className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="hidden sm:block font-semibold text-foreground">GEM</span>
          </Link>
        </div>

        {/* Desktop navigation */}
        <div className="hidden lg:flex lg:items-center lg:gap-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/app/dashboard" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={(e) => triggerNotes(e)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            )
          })}
          <div className="ml-2 h-6 w-px bg-border" />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="ml-1 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sair
          </Button>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card lg:hidden">
          <div className="space-y-1 px-4 py-3">
            {navigation.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/app/dashboard" && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={(e) => { triggerNotes(e); setMobileMenuOpen(false) }}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              )
            })}
            <div className="my-2 h-px bg-border" />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      )}
    </header>
    </>
  )
}
