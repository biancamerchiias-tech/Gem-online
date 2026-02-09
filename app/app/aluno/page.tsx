"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { StudentHeader } from "@/components/aluno/student-header"
import { PhaseMap } from "@/components/aluno/phase-map"
import { BottomNav } from "@/components/aluno/bottom-nav"
import { Loader2 } from "lucide-react"
import { HinosView } from "@/components/aluno/hinos-view" // Import HinosView

interface AlunoSession {
  id: string
  email: string
  nome: string
  foto_url?: string
  xp: number
  nivel: number
  sequencia: number
}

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

export default function AlunoDashboard() {
  const router = useRouter()
  const [session, setSession] = useState<AlunoSession | null>(null)
  const [fases, setFases] = useState<FaseData[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'inicio' | 'aulas' | 'hinos' | 'ranking'>('inicio')
  const [ultimaPagina, setUltimaPagina] = useState<{ pagina: number; fase: number } | null>(null)

  // Fases estaticas do MSA - 16 fases, 10 paginas cada = 160 paginas total
  const FASES_MSA = Array.from({ length: 16 }, (_, i) => ({
    ordem: i + 1,
    paginaInicio: i * 10 + 1,
    paginaFim: (i + 1) * 10,
  }))

  useEffect(() => {
    const stored = localStorage.getItem("aluno_session")
    if (!stored) {
      router.push("/app/login")
      return
    }

    const sessionData = JSON.parse(stored) as AlunoSession
    setSession(sessionData)
    
    const loadFasesData = async (alunoId: string) => {
      const supabase = createClient()
      
      // Buscar dados atualizados do aluno (XP, nivel, ultima pagina)
      const { data: credentials } = await supabase
        .from("aluno_credentials")
        .select("ultima_pagina, ultima_fase, xp_total, nivel, sequencia")
        .eq("aluno_id", alunoId)
        .single()
      
      if (credentials) {
        // Atualizar sessao com dados atualizados
        setSession(prev => prev ? {
          ...prev,
          xp: credentials.xp_total || 0,
          nivel: credentials.nivel || 1,
          sequencia: credentials.sequencia || 0,
        } : null)
        
        if (credentials.ultima_pagina && credentials.ultima_fase) {
          setUltimaPagina({ pagina: credentials.ultima_pagina, fase: credentials.ultima_fase })
        }
      }
      
      // Buscar progresso do aluno nas fases
      const { data: alunoFases } = await supabase
        .from("fases")
        .select("*")
        .eq("aluno_id", alunoId)

      // Buscar licoes concluidas do aluno
      const { data: alunoLicoes } = await supabase
        .from("licoes")
        .select("*")
        .eq("aluno_id", alunoId)
        .eq("status", "concluido")

      const fasesComProgresso: FaseData[] = FASES_MSA.map((fase, index) => {
        const alunoFase = alunoFases?.find(af => af.fase === fase.ordem)
        
        // Contar paginas concluidas na fase (paginas de paginaInicio a paginaFim)
        const paginasConcluidasNaFase = alunoLicoes?.filter(
          al => al.licao >= fase.paginaInicio && al.licao <= fase.paginaFim
        ).length || 0

        let status: FaseData['status'] = 'bloqueada'
        
        // Verificar status com base nos registros de fases e licoes
        if (alunoFase) {
          if (alunoFase.status === 'concluida' || alunoFase.status === 'avaliado') {
            status = 'concluida'
          } else if (alunoFase.status === 'em_andamento' || paginasConcluidasNaFase > 0) {
            status = 'em_progresso'
          } else {
            status = 'disponivel'
          }
        } else if (paginasConcluidasNaFase > 0) {
          // Se tem paginas concluidas mas nao tem registro de fase, esta em progresso
          status = 'em_progresso'
        } else if (paginasConcluidasNaFase === 10) {
          // Se completou todas as paginas, esta concluida
          status = 'concluida'
        } else if (index === 0) {
          // Primeira fase sempre disponivel
          status = 'disponivel'
        } else {
          // Verificar se a fase anterior esta concluida
          const prevFase = FASES_MSA[index - 1]
          const prevPaginasConcluidas = alunoLicoes?.filter(
            al => al.licao >= prevFase.paginaInicio && al.licao <= prevFase.paginaFim
          ).length || 0
          const prevAlunoFase = alunoFases?.find(af => af.fase === prevFase.ordem)
          
          if (prevPaginasConcluidas === 10 || 
              prevAlunoFase?.status === 'concluida' || 
              prevAlunoFase?.status === 'avaliado') {
            status = 'disponivel'
          }
        }

        // Calcular progresso baseado nas paginas concluidas
        const progresso = paginasConcluidasNaFase === 10 
          ? 100 
          : Math.round((paginasConcluidasNaFase / 10) * 100)

        return {
          id: `fase-${fase.ordem}`,
          ordem: fase.ordem,
          paginaInicio: fase.paginaInicio,
          paginaFim: fase.paginaFim,
          status,
          progresso,
          paginasTotal: 10,
          paginasConcluidas: paginasConcluidasNaFase,
        }
      })

      setFases(fasesComProgresso)
      setLoading(false)
    }
    
    loadFasesData(sessionData.id)
  }, [router])

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-amber-400 mx-auto" />
          <p className="mt-4 text-purple-300 font-medium">Carregando aventura...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 flex flex-col">
      {/* Header with stats */}
      <StudentHeader 
        nome={session.nome}
        fotoUrl={session.foto_url}
        xp={session.xp}
        nivel={session.nivel}
        sequencia={session.sequencia}
        paginasConcluidas={fases.reduce((acc, f) => acc + f.paginasConcluidas, 0)}
      />

      {/* Main content area */}
      <main className="flex-1 overflow-auto pb-20">
        {activeTab === 'inicio' && (
          <PhaseMap fases={fases} alunoId={session.id} ultimaPagina={ultimaPagina} />
        )}
        {activeTab === 'aulas' && (
          <div className="p-4">
            <AulasView fases={fases} alunoId={session.id} />
          </div>
        )}
        {activeTab === 'hinos' && (
          <div className="p-4">
            <HinosView alunoId={session.id} />
          </div>
        )}
        {activeTab === 'ranking' && (
          <div className="p-4">
            <RankingView />
          </div>
        )}
      </main>

      {/* Bottom navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}

// Aulas View Component
function AulasView({ fases, alunoId }: { fases: FaseData[]; alunoId: string }) {
  const diasSemana = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB']
  const hoje = new Date()
  const diaAtual = hoje.getDay() // 0 = Domingo, 1 = Segunda, etc.
  
  // Calcular o primeiro dia da semana (domingo)
  const primeiroDiaSemana = new Date(hoje)
  primeiroDiaSemana.setDate(hoje.getDate() - diaAtual)
  
  return (
    <div className="space-y-4">
      {/* Calendar */}
      <div className="bg-slate-800/60 rounded-2xl p-4 border border-amber-500/20">
        <h2 className="text-lg font-bold text-amber-400 mb-4 flex items-center gap-2">
          <span className="text-2xl">📅</span> Calendario da Semana
        </h2>
        <div className="grid grid-cols-7 gap-1">
          {diasSemana.map((dia, index) => {
            const isHoje = index === diaAtual
            const diaDoMes = new Date(primeiroDiaSemana)
            diaDoMes.setDate(primeiroDiaSemana.getDate() + index)
            
            return (
              <div key={dia} className="text-center">
                <span className="text-xs text-slate-400">{dia}</span>
                <div className={`mt-1 w-10 h-10 mx-auto rounded-lg flex items-center justify-center font-bold ${
                  isHoje 
                    ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-lg shadow-green-500/30' 
                    : 'bg-slate-700/50 text-slate-400'
                }`}>
                  {diaDoMes.getDate()}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Lessons list */}
      <div className="space-y-3">
        {fases.filter(f => f.status !== 'bloqueada').map((fase) => (
          <div 
            key={fase.id}
            className="bg-slate-800/60 rounded-2xl p-4 border border-purple-500/20 hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="text-3xl">
                  {fase.status === 'concluida' ? '🏆' : fase.status === 'em_progresso' ? '📖' : '🎵'}
                </div>
                <div>
                  <h3 className="font-bold text-white">Fase {fase.ordem}</h3>
                  <p className="text-sm text-slate-400">Paginas {fase.paginaInicio} - {fase.paginaFim}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden max-w-32">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all"
                        style={{ width: `${fase.progresso}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400">{fase.progresso}%</span>
                  </div>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                fase.status === 'concluida' 
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : fase.status === 'em_progresso'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
              }`}>
                {fase.status === 'concluida' ? 'Concluido' : fase.status === 'em_progresso' ? 'Em andamento' : 'Disponivel'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Ranking View Component
function RankingView() {
  const [ranking, setRanking] = useState<{ aluno_id: string; xp_total: number; nivel: number; alunos: { nome: string; foto_url: string | null } | null }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadRanking = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("aluno_credentials")
        .select("aluno_id, xp_total, nivel, alunos(nome, foto_url)")
        .order("xp_total", { ascending: false })
        .limit(20)

      setRanking((data as { aluno_id: string; xp_total: number; nivel: number; alunos: { nome: string; foto_url: string | null } | null }[]) || [])
      setLoading(false)
    }
    loadRanking()
  }, [])

  const getMedalha = (posicao: number) => {
    if (posicao === 0) return '🥇'
    if (posicao === 1) return '🥈'
    if (posicao === 2) return '🥉'
    return `${posicao + 1}`
  }

  return (
    <div className="space-y-4">
      <div className="bg-slate-800/60 rounded-2xl p-4 border border-amber-500/20">
        <h2 className="text-lg font-bold text-amber-400 mb-2 flex items-center gap-2">
          <span className="text-2xl">🏆</span> Ranking Geral
        </h2>
        <p className="text-sm text-slate-400">Veja quem mais estudou!</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      ) : (
        <div className="space-y-2">
          {ranking.map((aluno, index) => (
            <div 
              key={aluno.aluno_id}
              className={`bg-slate-800/60 rounded-xl p-3 border transition-colors flex items-center gap-3 ${
                index < 3 
                  ? 'border-amber-500/30 bg-amber-500/5' 
                  : 'border-purple-500/20'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                index < 3 
                  ? 'text-2xl' 
                  : 'bg-slate-700 text-slate-400'
              }`}>
                {getMedalha(index)}
              </div>
              <div className="flex-1">
                <p className="font-bold text-white">{aluno.alunos?.nome || 'Aluno'}</p>
                <p className="text-xs text-slate-400">Nivel {aluno.nivel}</p>
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                <span className="text-lg">⭐</span>
                <span className="font-bold">{aluno.xp_total}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
