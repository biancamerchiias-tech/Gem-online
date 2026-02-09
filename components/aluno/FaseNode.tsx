'use client'

import Link from 'next/link'
import { Lock, CheckCircle2, Play } from 'lucide-react'

interface Fase {
  id: string
  fase: number
  status: string
  observacoes?: string
}

interface Props {
  fase: Fase
}

export function FaseNode({ fase }: Props) {
  const getStatusInfo = () => {
    switch (fase.status) {
      case 'bloqueado':
        return {
          icon: Lock,
          label: 'Bloqueado',
          bgColor: 'bg-slate-700/50',
          borderColor: 'border-slate-600',
          textColor: 'text-slate-400',
          clickable: false,
        }
      case 'liberado':
        return {
          icon: Play,
          label: 'Disponível',
          bgColor: 'bg-blue-600/50',
          borderColor: 'border-blue-500',
          textColor: 'text-blue-200',
          clickable: true,
        }
      case 'concluido':
        return {
          icon: CheckCircle2,
          label: 'Concluído',
          bgColor: 'bg-green-600/50',
          borderColor: 'border-green-500',
          textColor: 'text-green-200',
          clickable: true,
        }
      default:
        return {
          icon: Play,
          label: 'Não definido',
          bgColor: 'bg-slate-600/50',
          borderColor: 'border-slate-500',
          textColor: 'text-slate-300',
          clickable: false,
        }
    }
  }

  const statusInfo = getStatusInfo()
  const Icon = statusInfo.icon

  const content = (
    <div
      className={`
        relative p-6 rounded-xl border-2 transition-all duration-300
        ${statusInfo.bgColor} ${statusInfo.borderColor} ${statusInfo.textColor}
        ${statusInfo.clickable ? 'hover:scale-105 hover:shadow-lg hover:shadow-amber-500/20 cursor-pointer' : 'opacity-60 cursor-not-allowed'}
      `}
    >
      <div className="flex items-center gap-4">
        <Icon className="w-12 h-12" />
        <div>
          <h3 className="text-lg font-bold">Fase {fase.fase}</h3>
          <p className="text-sm">{statusInfo.label}</p>
        </div>
      </div>

      {fase.observacoes && (
        <p className="mt-3 text-sm opacity-80 italic">{fase.observacoes}</p>
      )}
    </div>
  )

  if (!statusInfo.clickable) {
    return content
  }

  return (
    <Link href={`/aluno/fase/${fase.id}`}>
      {content}
    </Link>
  )
}
