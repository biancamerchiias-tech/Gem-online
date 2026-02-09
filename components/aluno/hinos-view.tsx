"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Loader2, Music, Zap, Trophy, Target, Plus, Check } from "lucide-react"

interface HinoEstudado {
  numero: number
  status: string
  registrado_por?: string
}

interface Note {
  id: number
  x: number
  y: number
  symbol: string
  color: string
}

export function HinosView({ alunoId }: { alunoId: string }) {
  const [hinosEstudados, setHinosEstudados] = useState<HinoEstudado[]>([])
  const [novoHino, setNovoHino] = useState("")
  const [salvando, setSalvando] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notes, setNotes] = useState<Note[]>([])

  // Musical notes effect
  const triggerNotes = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const symbols = ["♪", "♫", "♬", "♩"]
    const colors = [
      "text-amber-400",
      "text-purple-400", 
      "text-cyan-400",
      "text-pink-400",
    ]

    let clientX: number, clientY: number
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    const newNotes: Note[] = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      x: clientX + (Math.random() - 0.5) * 80,
      y: clientY + (Math.random() - 0.5) * 40,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    setNotes(prev => [...prev, ...newNotes])

    setTimeout(() => {
      setNotes(prev => prev.filter(n => !newNotes.find(nn => nn.id === n.id)))
    }, 1000)
  }, [])

  useEffect(() => {
    const loadHinos = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("hinos")
        .select("numero, status, registrado_por")
        .eq("aluno_id", alunoId)
        .order("numero", { ascending: true })
      
      setHinosEstudados(data || [])
      setLoading(false)
    }
    loadHinos()
  }, [alunoId])

  const handleAddHino = async (e: React.MouseEvent) => {
    const hinoNum = parseInt(novoHino)
    if (isNaN(hinoNum) || hinoNum < 1 || hinoNum > 480) return
    
    triggerNotes(e)
    setSalvando(true)
    const supabase = createClient()
    
    const { error } = await supabase
      .from("hinos")
      .upsert({
        aluno_id: alunoId,
        numero: hinoNum,
        status: "estudando",
        registrado_por: "aluno",
        data_conclusao: new Date().toISOString().split('T')[0],
      }, { onConflict: 'aluno_id,numero' })

    if (!error) {
      setHinosEstudados(prev => {
        const exists = prev.find(h => h.numero === hinoNum)
        if (exists) return prev
        return [...prev, { numero: hinoNum, status: "estudando", registrado_por: "aluno" }].sort((a, b) => a.numero - b.numero)
      })
      setNovoHino("")
    }
    setSalvando(false)
  }

  const handleUpdateStatus = async (numero: number, newStatus: string, e: React.MouseEvent) => {
    triggerNotes(e)
    const supabase = createClient()
    await supabase
      .from("hinos")
      .update({ status: newStatus, data_conclusao: new Date().toISOString().split('T')[0] })
      .eq("aluno_id", alunoId)
      .eq("numero", numero)

    setHinosEstudados(prev => 
      prev.map(h => h.numero === numero ? { ...h, status: newStatus } : h)
    )
  }

  // Stats
  const totalHinos = hinosEstudados.length
  const hinosAptos = hinosEstudados.filter(h => h.status === 'apto').length
  const hinosExecutados = hinosEstudados.filter(h => h.status === 'executado').length
  const hinosEstudando = hinosEstudados.filter(h => h.status === 'estudando').length

  return (
    <div className="space-y-4 relative">
      {/* Musical Notes Animation */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes floatUp {
              0% {
                opacity: 1;
                transform: translateY(0) scale(1) rotate(0deg);
              }
              50% {
                opacity: 1;
              }
              100% {
                opacity: 0;
                transform: translateY(-120px) scale(1.5) rotate(20deg);
              }
            }
          `
        }} />
        {notes.map((note) => (
          <div
            key={note.id}
            className={`absolute text-3xl ${note.color}`}
            style={{
              left: note.x,
              top: note.y,
              animation: "floatUp 1s ease-out forwards",
            }}
          >
            {note.symbol}
          </div>
        ))}
      </div>

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
      </div>

      {/* Header Card - Gamer Style */}
      <div className="relative bg-slate-900/80 rounded-xl p-4 border border-purple-500/30 shadow-lg shadow-purple-500/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
            <Music className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Meus Hinos</h2>
            <p className="text-sm text-slate-400">Hinario CCB</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-slate-800/60 rounded-lg p-2 text-center border border-slate-700">
            <p className="text-lg font-black text-white">{totalHinos}</p>
            <p className="text-xs text-slate-400">Total</p>
          </div>
          <div className="bg-amber-500/10 rounded-lg p-2 text-center border border-amber-500/30">
            <p className="text-lg font-black text-amber-400">{hinosEstudando}</p>
            <p className="text-xs text-slate-400">Estudando</p>
          </div>
          <div className="bg-blue-500/10 rounded-lg p-2 text-center border border-blue-500/30">
            <p className="text-lg font-black text-blue-400">{hinosExecutados}</p>
            <p className="text-xs text-slate-400">Executados</p>
          </div>
          <div className="bg-green-500/10 rounded-lg p-2 text-center border border-green-500/30">
            <p className="text-lg font-black text-green-400">{hinosAptos}</p>
            <p className="text-xs text-slate-400">Aptos</p>
          </div>
        </div>
      </div>

      {/* Add Hino Card - Gamer Style */}
      <div className="relative bg-slate-900/80 rounded-xl p-4 border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
        <div className="flex items-center gap-2 mb-3">
          <Plus className="h-5 w-5 text-cyan-400" />
          <h3 className="font-bold text-white">Adicionar Hino</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="480"
            placeholder="Numero (1-480)"
            value={novoHino}
            onChange={(e) => setNovoHino(e.target.value)}
            className="flex-1 bg-slate-800/80 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 text-lg"
          />
          <button
            type="button"
            onClick={handleAddHino}
            disabled={salvando || !novoHino}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-lg disabled:opacity-50 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 transition-all active:scale-95"
          >
            {salvando ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hinos List - Gamer Style */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-purple-400 mb-3" />
          <p className="text-slate-400">Carregando hinos...</p>
        </div>
      ) : hinosEstudados.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/60 rounded-xl border border-slate-800">
          <Music className="h-16 w-16 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 text-lg font-medium">Nenhum hino registrado</p>
          <p className="text-sm text-slate-500 mt-1">Adicione os hinos que voce esta estudando!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Aptos */}
          {hinosAptos > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-4 w-4 text-green-400" />
                <h3 className="text-sm font-bold text-green-400 uppercase tracking-wider">Aptos</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {hinosEstudados.filter(h => h.status === 'apto').map((h) => (
                  <button
                    key={h.numero}
                    onClick={(e) => handleUpdateStatus(h.numero, 'estudando', e)}
                    className="bg-slate-900/80 rounded-xl p-3 border border-green-500/40 hover:border-green-400 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30">
                        <Check className="h-5 w-5 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-white">Hino {h.numero}</p>
                        <p className="text-xs text-green-400">Apto</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Executados */}
          {hinosExecutados > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">Executados</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {hinosEstudados.filter(h => h.status === 'executado').map((h) => (
                  <button
                    key={h.numero}
                    onClick={(e) => handleUpdateStatus(h.numero, 'apto', e)}
                    className="bg-slate-900/80 rounded-xl p-3 border border-blue-500/40 hover:border-blue-400 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                        <span className="text-white font-bold text-sm">{h.numero}</span>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-white">Hino {h.numero}</p>
                        <p className="text-xs text-blue-400">Executado</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Estudando */}
          {hinosEstudando > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider">Estudando</h3>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {hinosEstudados.filter(h => h.status === 'estudando').map((h) => (
                  <button
                    key={h.numero}
                    onClick={(e) => handleUpdateStatus(h.numero, 'executado', e)}
                    className="bg-slate-900/80 rounded-xl p-3 border border-amber-500/40 hover:border-amber-400 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                        <span className="text-white font-bold text-sm">{h.numero}</span>
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-white">Hino {h.numero}</p>
                        <p className="text-xs text-amber-400">Estudando</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Info */}
      <div className="text-center text-xs text-slate-500 py-2">
        Toque em um hino para atualizar o status
      </div>
    </div>
  )
}
