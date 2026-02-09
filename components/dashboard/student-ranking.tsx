"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award } from "lucide-react"
import Link from "next/link"

interface RankedStudent {
  id: string
  nome: string
  foto_url: string | null
  instrumento: string
  congregacao: string
  fases_concluidas: number
  hinos_aptos: number
  score: number
}

interface StudentRankingProps {
  alunos: RankedStudent[]
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
      return <Trophy className="h-5 w-5 text-yellow-500" />
    case 2:
      return <Medal className="h-5 w-5 text-gray-400" />
    case 3:
      return <Award className="h-5 w-5 text-amber-600" />
    default:
      return (
        <span className="flex h-5 w-5 items-center justify-center text-sm font-bold text-muted-foreground">
          {rank}
        </span>
      )
  }
}

function getRankBg(rank: number) {
  switch (rank) {
    case 1:
      return "bg-yellow-500/10 border-yellow-500/20"
    case 2:
      return "bg-gray-400/10 border-gray-400/20"
    case 3:
      return "bg-amber-600/10 border-amber-600/20"
    default:
      return "bg-muted/50 border-border"
  }
}

export function StudentRanking({ alunos }: StudentRankingProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Trophy className="h-5 w-5 text-yellow-500" />
          Ranking de Desempenho
        </CardTitle>
      </CardHeader>
      <CardContent>
        {alunos.length > 0 ? (
          <div className="space-y-3">
            {alunos.slice(0, 10).map((aluno, index) => (
              <Link
                key={aluno.id}
                href={`/alunos/${aluno.id}`}
                className={`flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 ${getRankBg(index + 1)}`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                  {getRankIcon(index + 1)}
                </div>
                <Avatar className="h-10 w-10 border border-border">
                  {aluno.foto_url ? (
                    <AvatarImage src={aluno.foto_url || "/placeholder.svg"} alt={aluno.nome} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(aluno.nome)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{aluno.nome}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {aluno.instrumento} - {aluno.congregacao}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="secondary" className="text-xs">
                    {aluno.fases_concluidas} fases
                  </Badge>
                  <Badge variant="outline" className="text-xs bg-success/10 text-success border-success/20">
                    {aluno.hinos_aptos} hinos
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Trophy className="mb-2 h-10 w-10 text-muted-foreground/30" />
            <p className="text-muted-foreground">Nenhum aluno no ranking</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
