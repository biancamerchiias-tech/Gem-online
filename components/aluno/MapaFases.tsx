'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FaseNode } from './FaseNode'

interface Fase {
  id: string
  fase: number
  status: string
  observacoes?: string
}

interface Props {
  alunoId: string
}

export function MapaFases({ alunoId }: Props) {
  const [fases, setFases] = useState<Fase[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFases()
  }, [alunoId])

  const loadFases = async () => {
    try {
      const supabase = createClient()
      const { data } = await supabase
        .from('fases')
        .select('*')
        .eq('aluno_id', alunoId)
        .order('fase', { ascending: true })

      setFases(data || [])
    } catch (error) {
      console.error('[v0] Failed to load fases:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <div className="text-white">Carregando mapa...</div>
      </div>
    )
  }

  return (
    <div className="relative w-full min-h-[calc(100vh-120px)] bg-cover bg-center overflow-auto">
      {/* Background decorativo */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/10 to-transparent opacity-30 pointer-events-none" />

      {/* Grid de fases */}
      <div className="relative p-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {fases.map((fase) => (
            <FaseNode key={fase.id} fase={fase} />
          ))}
        </div>
      </div>
    </div>
  )
}
