"use client"

import { Star, Flame, Music, Settings, LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

interface StudentHeaderProps {
  nome: string
  fotoUrl?: string
  xp: number
  nivel: number
  sequencia: number
  paginasConcluidas?: number
}

export function StudentHeader({ nome, fotoUrl, xp, nivel, sequencia, paginasConcluidas = 0 }: StudentHeaderProps) {
  const router = useRouter()

  const handleLogout = () => {
    try {
      localStorage.removeItem("aluno_session")
      localStorage.removeItem("aluno_auth")
    } catch (error) {
      console.error("[v0] Logout error:", error)
    } finally {
      router.push("/app/login")
      router.refresh()
    }
  }

  // Calculate XP for current level and next level
  const xpParaProximoNivel = nivel * 500
  const xpNoNivelAtual = xp % 500
  const progressoNivel = (xpNoNivelAtual / 500) * 100

  return (
    <header className="bg-slate-800/80 backdrop-blur-sm border-b border-purple-500/20 sticky top-0 z-50">
      <div className="px-4 py-3">
        {/* Top row - Avatar, name and settings */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="relative">
              {fotoUrl ? (
                <img 
                  src={fotoUrl || "/placeholder.svg"} 
                  alt={nome}
                  className="w-12 h-12 rounded-full object-cover shadow-lg shadow-amber-500/30 border-2 border-amber-400"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-amber-500/30">
                  {nome.charAt(0).toUpperCase()}
                </div>
              )}
              {/* Level badge */}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white border-2 border-slate-800">
                {nivel}
              </div>
            </div>
            
            <div>
              <p className="font-bold text-white text-lg leading-tight">{nome}</p>
              <div className="flex items-center gap-1">
                <div className="w-20 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-400 to-pink-500 rounded-full transition-all"
                    style={{ width: `${progressoNivel}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400">Nv.{nivel}</span>
              </div>
            </div>
          </div>

          {/* Settings dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-700">
                <Settings className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-slate-800 border-purple-500/30">
              <DropdownMenuItem 
                onClick={handleLogout}
                className="text-red-400 hover:text-red-300 hover:bg-slate-700 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Stats row */}
        <div className="flex items-center justify-between gap-2 bg-slate-900/50 rounded-xl p-2">
          {/* XP */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            <span className="font-bold text-amber-400">{xp.toLocaleString()}</span>
          </div>

          {/* Pages completed */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <Music className="h-5 w-5 text-blue-400" />
            <span className="font-bold text-blue-400">{paginasConcluidas}</span>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
            <Flame className="h-5 w-5 text-orange-400 fill-orange-400" />
            <span className="font-bold text-orange-400">{sequencia}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
