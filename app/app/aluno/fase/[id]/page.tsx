"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Star, Lock, Check, Play, BookOpen, Zap, Trophy } from "lucide-react"

interface Licao {
  id: string
  ordem: number
  titulo: string
  descricao: string
  duracao_minutos: number
  concluida: boolean
}

interface FaseDetalhes {
  id: string
  ordem: number
  paginaInicio: number
  paginaFim: number
  paginas: Licao[]
}

export default function FaseDetalhePage() {
  const router = useRouter()
  const params = useParams()
  const faseId = params.id as string
  
  const [fase, setFase] = useState<FaseDetalhes | null>(null)
  const [loading, setLoading] = useState(true)
  const [alunoId, setAlunoId] = useState<string | null>(null)

  // Fases estaticas do MSA - 16 fases, 10 paginas cada = 160 paginas total
  const FASES_MSA: Record<string, { ordem: number; paginaInicio: number; paginaFim: number }> = Object.fromEntries(
    Array.from({ length: 16 }, (_, i) => [
      `fase-${i + 1}`,
      { ordem: i + 1, paginaInicio: i * 10 + 1, paginaFim: (i + 1) * 10 }
    ])
  )

  // Gerar paginas por fase - cada fase tem 10 paginas
  const gerarPaginas = (faseOrdem: number): Omit<Licao, 'concluida'>[] => {
    const paginaInicio = (faseOrdem - 1) * 10 + 1
    
    return Array.from({ length: 10 }, (_, index) => ({
      id: `pagina-${faseOrdem}-${index + 1}`,
      ordem: index + 1,
      titulo: `Pagina ${paginaInicio + index}`,
      descricao: `Pagina ${paginaInicio + index} do MSA`,
      duracao_minutos: 15,
    }))
  }

  useEffect(() => {
    const stored = localStorage.getItem("aluno_session")
    if (!stored) {
      router.push("/app/login")
      return
    }
    const session = JSON.parse(stored)
    setAlunoId(session.id)
    
    const faseInfo = FASES_MSA[faseId]
    if (!faseInfo) {
      router.push("/app/aluno")
      return
    }

    const loadFaseData = async (studentId: string) => {
      const supabase = createClient()
      
      // Buscar paginas concluidas do aluno
      const { data: alunoLicoes } = await supabase
        .from("licoes")
        .select("licao")
        .eq("aluno_id", studentId)
        .eq("status", "concluido")

      const paginasConcluidasNumeros = new Set(alunoLicoes?.map(al => al.licao) || [])

      const paginasBase = gerarPaginas(faseInfo.ordem)
      const paginasComStatus: Licao[] = paginasBase.map((pagina) => {
        // Calcula o numero da pagina global
        const paginaGlobal = ((faseInfo.ordem - 1) * 10) + pagina.ordem
        return {
          ...pagina,
          concluida: paginasConcluidasNumeros.has(paginaGlobal),
        }
      })

      setFase({
        id: faseId,
        ordem: faseInfo.ordem,
        paginaInicio: faseInfo.paginaInicio,
        paginaFim: faseInfo.paginaFim,
        paginas: paginasComStatus,
      })

      setLoading(false)
    }
    
    loadFaseData(session.id)
  }, [router, faseId])

const handlePaginaClick = async (pagina: Licao) => {
    if (!alunoId || !fase) return
    
    const supabase = createClient()
    
    // Calcula o numero da pagina global
    const paginaGlobal = ((fase.ordem - 1) * 10) + pagina.ordem
    
    // Verificar quantas paginas ja estao concluidas
    const paginasConcluidasAntes = fase.paginas.filter(p => p.concluida).length
    
    // Se e a primeira pagina da fase, criar registro de fase em_andamento
    if (paginasConcluidasAntes === 0) {
      const { data: faseExistente } = await supabase
        .from("fases")
        .select("id")
        .eq("aluno_id", alunoId)
        .eq("fase", fase.ordem)
        .single()
      
      if (!faseExistente) {
        await supabase.from("fases").insert({
          aluno_id: alunoId,
          fase: fase.ordem,
          status: "em_andamento",
          data_inicio: new Date().toISOString().split('T')[0],
        })
      }
    }
    
    // Inserir na tabela licoes
    await supabase.from("licoes").insert({
      aluno_id: alunoId,
      metodo: "MSA",
      licao: paginaGlobal,
      pagina: String(paginaGlobal),
      status: "concluido",
      data: new Date().toISOString().split('T')[0],
    })

    // Atualizar XP e ultima pagina do aluno
    const { data: currentCreds } = await supabase
      .from("aluno_credentials")
      .select("xp_total")
      .eq("aluno_id", alunoId)
      .single()
    
    const currentXp = currentCreds?.xp_total || 0
    
    // Total de paginas concluidas incluindo a atual
    const totalPaginasConcluidas = paginasConcluidasAntes + 1
    
    // Se completou todas as 10 paginas, marcar fase como concluida
    if (totalPaginasConcluidas === 10) {
      // Verificar se ja existe registro da fase
      const { data: faseExistente } = await supabase
        .from("fases")
        .select("id")
        .eq("aluno_id", alunoId)
        .eq("fase", fase.ordem)
        .single()
      
      if (faseExistente) {
        // Atualizar status da fase para avaliado (concluido)
        await supabase
          .from("fases")
          .update({ status: "avaliado", data: new Date().toISOString().split('T')[0] })
          .eq("aluno_id", alunoId)
          .eq("fase", fase.ordem)
      } else {
        // Inserir nova fase como avaliado (concluido)
        await supabase.from("fases").insert({
          aluno_id: alunoId,
          fase: fase.ordem,
          status: "avaliado",
          data: new Date().toISOString().split('T')[0],
        })
      }
      
      // Atualizar XP com bonus de conclusao de fase (+100 XP)
      const proximaFase = fase.ordem < 16 ? fase.ordem + 1 : null
      await supabase
        .from("aluno_credentials")
        .update({ 
          xp_total: currentXp + 25 + 100, // +25 da pagina +100 bonus fase
          ultima_pagina: proximaFase ? (proximaFase - 1) * 10 + 1 : paginaGlobal,
          ultima_fase: proximaFase || fase.ordem
        })
        .eq("aluno_id", alunoId)
      
      // Atualizar estado local e redirecionar para proxima fase
      setFase({
        ...fase,
        paginas: fase.paginas.map(p => 
          p.id === pagina.id ? { ...p, concluida: true } : p
        )
      })
      
      // Aguardar um momento para mostrar a conclusao e redirecionar
      setTimeout(() => {
        if (proximaFase) {
          router.push(`/app/aluno/fase/fase-${proximaFase}`)
        } else {
          // Ultima fase concluida - voltar para o mapa
          router.push('/app/aluno')
        }
      }, 1500)
      
      return
    }
    
    // Atualizar XP e ultima pagina normalmente
    await supabase
      .from("aluno_credentials")
      .update({ 
        xp_total: currentXp + 25,
        ultima_pagina: paginaGlobal,
        ultima_fase: fase.ordem
      })
      .eq("aluno_id", alunoId)

    // Update local state to show completion
    setFase({
      ...fase,
      paginas: fase.paginas.map(p => 
        p.id === pagina.id ? { ...p, concluida: true } : p
      )
    })
  }

  if (loading || !fase) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const paginasCompletadas = fase.paginas.filter(p => p.concluida).length
  const progresso = fase.paginas.length > 0 ? Math.round((paginasCompletadas / fase.paginas.length) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="bg-slate-900/90 backdrop-blur-sm border-b border-cyan-500/20 sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                  <span className="text-sm font-black text-white">{fase.ordem}</span>
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">Fase {fase.ordem}</h1>
                  <p className="text-xs text-cyan-400">Pag. {fase.paginaInicio} - {fase.paginaFim}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-3 py-2 rounded-xl border border-amber-500/30">
              <Zap className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold text-amber-400">+100 XP</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 px-4 py-6 pb-8">
        {/* Progress card - Game Style */}
        <div className="bg-slate-900/80 rounded-xl p-4 border border-cyan-500/30 mb-6 shadow-lg shadow-cyan-500/5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-cyan-400" />
              <span className="text-white font-medium">Progresso da Fase</span>
            </div>
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-green-400">
              {progresso}%
            </span>
          </div>
          
          {/* Game-style progress bar */}
          <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div 
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-green-500 rounded-full transition-all duration-700"
              style={{ width: `${progresso}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
              {progresso > 0 && (
                <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/40 blur-sm animate-pulse" />
              )}
            </div>
            {/* Progress Markers */}
            <div className="absolute inset-0 flex justify-between px-1">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="w-px h-full bg-slate-600/50" />
              ))}
            </div>
          </div>
          
          <p className="mt-3 text-sm text-slate-400">
            <span className="text-cyan-400 font-bold">{paginasCompletadas}</span> de {fase.paginas.length} paginas completadas
          </p>
        </div>

        {/* Pages list - Quest Style */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white tracking-wide uppercase">Paginas</h2>
          </div>

          {fase.paginas.map((pagina, index) => {
            const isLocked = index > 0 && !fase.paginas[index - 1].concluida
            
            return (
              <button
                key={pagina.id}
                onClick={() => !isLocked && !pagina.concluida && handlePaginaClick(pagina)}
                disabled={isLocked || pagina.concluida}
                className="w-full group"
              >
                <div className={`
                  relative p-4 rounded-xl border transition-all duration-300
                  ${pagina.concluida 
                    ? 'bg-slate-900/80 border-green-500/40' 
                    : isLocked
                    ? 'bg-slate-900/40 border-slate-700/30 opacity-50'
                    : 'bg-slate-900/80 border-amber-500/40 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/10 hover:scale-[1.02]'
                  }
                `}>
                  {/* Glow Effect */}
                  {!isLocked && !pagina.concluida && (
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                  
                  <div className="relative flex items-center gap-4">
                    {/* Page number/status */}
                    <div className={`
                      w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg
                      ${pagina.concluida 
                        ? 'bg-gradient-to-br from-green-400 to-emerald-500 shadow-green-500/30' 
                        : isLocked
                        ? 'bg-slate-700'
                        : 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-amber-500/30'
                      }
                    `}>
                      {pagina.concluida ? (
                        <Check className="h-6 w-6 text-white" strokeWidth={3} />
                      ) : isLocked ? (
                        <Lock className="h-5 w-5 text-slate-500" />
                      ) : (
                        <span className="text-white">{pagina.ordem}</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 text-left">
                      <h3 className={`font-bold ${pagina.concluida ? 'text-green-400' : isLocked ? 'text-slate-500' : 'text-white'}`}>
                        {pagina.titulo}
                      </h3>
                      {!pagina.concluida && !isLocked && (
                        <div className="flex items-center gap-1 mt-1">
                          <Zap className="h-3 w-3 text-amber-400" />
                          <span className="text-xs text-amber-400">+25 XP</span>
                        </div>
                      )}
                      {pagina.concluida && (
                        <span className="text-xs text-green-400/70">Completo</span>
                      )}
                    </div>

                    {/* Action */}
                    {!pagina.concluida && !isLocked && (
                      <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-2 rounded-lg shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform">
                        <Play className="h-5 w-5 text-white fill-white" />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Completion Message */}
        {progresso === 100 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/40 text-center">
            <Trophy className="h-10 w-10 text-green-400 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-green-400">Fase Concluida!</h3>
            <p className="text-sm text-slate-400">Parabens! Voce ganhou +100 XP</p>
          </div>
        )}
      </main>
    </div>
  )
}
