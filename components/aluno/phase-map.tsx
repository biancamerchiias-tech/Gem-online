"use client"

import { Check, ChevronRight, Zap, Trophy, Target, Lock } from "lucide-react"
import { useRouter } from "next/navigation"

interface FaseData {
  id: string
  ordem: number
  paginaInicio: number
  paginaFim: number
  status: 'bloqueada' | 'disponivel' | 'em_progresso' | 'concluida'
  progresso: number
  paginasTotal: number
  paginasConcluidas: number
}

interface PhaseMapProps {
  fases: FaseData[]
  alunoId: string
  ultimaPagina?: { pagina: number; fase: number } | null
}

export function PhaseMap({ fases, alunoId, ultimaPagina }: PhaseMapProps) {
  const router = useRouter()

  // Calcular estatisticas gerais
  const totalPaginasConcluidas = fases.reduce((acc, f) => acc + f.paginasConcluidas, 0)
  const progressoGeral = Math.round((totalPaginasConcluidas / 160) * 100)

  // Separar fases por status
  const fasesEmAndamento = fases.filter(f => f.status === 'em_progresso' || f.status === 'disponivel')
  const fasesConcluidas = fases.filter(f => f.status === 'concluida')
  const fasesBloqueadas = fases.filter(f => f.status === 'bloqueada')

  const handlePhaseClick = (fase: FaseData) => {
    if (fase.status === 'bloqueada') return
    router.push(`/app/aluno/fase/${fase.id}`)
  }

  return (
    <div className="relative min-h-full pb-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
      </div>

      <div className="relative z-10 px-4">
        {/* Seu Progresso - Gamer Style */}
        <div className="pt-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white tracking-wide uppercase">Seu Progresso</h2>
          </div>
          
          <div className="relative bg-slate-900/80 rounded-xl p-4 border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
            {/* XP Bar Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider">Total</p>
                  <p className="text-white font-bold">{totalPaginasConcluidas}/160 Paginas</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
                  {progressoGeral}%
                </p>
              </div>
            </div>

            {/* Progress Bar - Game Style */}
            <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-full transition-all duration-700"
                style={{ width: `${progressoGeral}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
                <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/40 blur-sm animate-pulse" />
              </div>
              {/* Progress Markers */}
              <div className="absolute inset-0 flex justify-between px-1">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="w-px h-full bg-slate-600/50" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Em Andamento - Quest Style */}
        {fasesEmAndamento.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <h2 className="text-lg font-bold text-amber-400 tracking-wide uppercase">Em Andamento</h2>
            </div>
            
            <div className="space-y-3">
              {fasesEmAndamento.map((fase) => (
                <button
                  key={fase.id}
                  onClick={() => handlePhaseClick(fase)}
                  className="w-full group"
                >
                  <div className="relative bg-slate-900/80 rounded-xl p-4 border border-amber-500/40 hover:border-amber-400 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/20 hover:scale-[1.02]">
                    {/* Glow Effect */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="relative flex items-center gap-4">
                      {/* Phase Number Badge */}
                      <div className="relative">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                          <span className="text-xl font-black text-white">{fase.ordem}</span>
                        </div>
                        {/* Pulse Ring */}
                        <div className="absolute inset-0 rounded-xl border-2 border-amber-400/50 animate-ping" style={{ animationDuration: '2s' }} />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-white text-lg">Fase {fase.ordem}</h3>
                          <ChevronRight className="h-5 w-5 text-amber-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                        
                        {/* Mini Progress Bar */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                            <div 
                              className="h-full bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full transition-all"
                              style={{ width: `${fase.progresso}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-amber-400 min-w-[40px] text-right">
                            {fase.paginasConcluidas}/{fase.paginasTotal}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Concluido - Achievement Style */}
        {fasesConcluidas.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="h-5 w-5 text-green-400" />
              <h2 className="text-lg font-bold text-green-400 tracking-wide uppercase">Concluido</h2>
            </div>
            
            <div className="space-y-3">
              {fasesConcluidas.map((fase) => (
                <button
                  key={fase.id}
                  onClick={() => handlePhaseClick(fase)}
                  className="w-full group"
                >
                  <div className="relative bg-slate-900/80 rounded-xl p-4 border border-green-500/40 hover:border-green-400 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20 hover:scale-[1.02]">
                    {/* Glow Effect */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="relative flex items-center gap-4">
                      {/* Completed Badge */}
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                        <Check className="h-7 w-7 text-white" strokeWidth={3} />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-white text-lg">Fase {fase.ordem}</h3>
                          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 border border-green-500/30">
                            <span className="text-xs font-bold text-green-400">COMPLETO</span>
                          </div>
                        </div>
                        
                        {/* Full Progress Bar */}
                        <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                          <div className="h-full w-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full" />
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Bloqueadas - Locked Style */}
        {fasesBloqueadas.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Lock className="h-5 w-5 text-slate-500" />
              <h2 className="text-lg font-bold text-slate-500 tracking-wide uppercase">Bloqueadas</h2>
            </div>
            
            <div className="space-y-3">
              {fasesBloqueadas.map((fase) => (
                <div
                  key={fase.id}
                  className="w-full opacity-60"
                >
                  <div className="relative bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                    <div className="relative flex items-center gap-4">
                      {/* Locked Badge */}
                      <div className="w-14 h-14 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700">
                        <Lock className="h-6 w-6 text-slate-500" />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-slate-500 text-lg">Fase {fase.ordem}</h3>
                        <p className="text-sm text-slate-600">Complete a fase anterior para desbloquear</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State - Start Game */}
        {fasesEmAndamento.length === 0 && fasesConcluidas.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/30 animate-bounce">
              <Zap className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Pronto para comecar?</h3>
            <p className="text-slate-400 mb-6">Sua jornada musical aguarda!</p>
            <button
              onClick={() => router.push('/app/aluno/fase/fase-1')}
              className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-xl hover:from-cyan-400 hover:to-blue-400 transition-all shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105"
            >
              INICIAR FASE 1
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
