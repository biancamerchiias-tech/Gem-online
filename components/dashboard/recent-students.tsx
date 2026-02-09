import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Link from "next/link"
import type { Aluno, Fase } from "@/lib/types"
import { STATUS_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RecentStudentsProps {
  alunos: (Aluno & { fases: Fase[] })[]
}

function getStatusColor(status: Aluno['status']) {
  switch (status) {
    case 'candidato':
      return 'bg-chart-3/10 text-chart-3 border-chart-3/20'
    case 'em_estudo':
      return 'bg-chart-5/10 text-chart-5 border-chart-5/20'
    case 'gem':
      return 'bg-accent/10 text-accent border-accent/20'
    case 'oficializado':
      return 'bg-success/10 text-success border-success/20'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function getCurrentPhase(fases: Fase[]): number {
  if (fases.length === 0) return 0
  const sortedFases = [...fases].sort((a, b) => b.fase - a.fase)
  return sortedFases[0].fase
}

export function RecentStudents({ alunos }: RecentStudentsProps) {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold text-foreground">Alunos Recentes</CardTitle>
        <Link 
          href="/app/alunos" 
          className="text-sm font-medium text-primary hover:underline"
        >
          Ver todos
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {alunos.map((aluno) => (
            <Link
              key={aluno.id}
              href={`/app/alunos/${aluno.id}`}
              className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/50"
            >
              <Avatar className="h-10 w-10 border border-border">
                <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">
                  {getInitials(aluno.nome)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium text-foreground">{aluno.nome}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {aluno.instrumento} - {aluno.congregacao}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant="outline" className={cn("text-xs", getStatusColor(aluno.status))}>
                  {STATUS_LABELS[aluno.status]}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Fase {getCurrentPhase(aluno.fases)}/16
                </span>
              </div>
            </Link>
          ))}
        </div>
        {alunos.length === 0 && (
          <div className="px-6 py-8 text-center text-muted-foreground">
            Nenhum aluno cadastrado ainda
          </div>
        )}
      </CardContent>
    </Card>
  )
}
