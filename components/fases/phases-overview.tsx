"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, CheckCircle, Circle, Clock } from "lucide-react"
import Link from "next/link"
import type { Aluno, Fase, Avaliacao, FaseStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

interface AlunoWithProgress extends Aluno {
  fases: Fase[]
  avaliacoes: Avaliacao[]
}

interface PhasesOverviewProps {
  alunos: AlunoWithProgress[]
}

const TOTAL_PHASES = 16

function getPhaseIndicator(status: FaseStatus | null) {
  switch (status) {
    case "avaliado":
      return (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-success/20">
          <CheckCircle className="h-4 w-4 text-success" />
        </div>
      )
    case "visto":
      return (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-chart-3/20">
          <Clock className="h-4 w-4 text-chart-3" />
        </div>
      )
    case "em_andamento":
      return (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20">
          <Circle className="h-4 w-4 fill-primary/50 text-primary" />
        </div>
      )
    default:
      return (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
          <Circle className="h-4 w-4 text-muted-foreground/30" />
        </div>
      )
  }
}

function getCurrentPhase(fases: Fase[]): number {
  if (fases.length === 0) return 0
  const sortedFases = [...fases].sort((a, b) => b.fase - a.fase)
  return sortedFases[0].fase
}

function getCompletedCount(fases: Fase[]): number {
  return fases.filter((f) => f.status === "avaliado").length
}

export function PhasesOverview({ alunos }: PhasesOverviewProps) {
  const [search, setSearch] = useState("")
  const [phaseFilter, setPhaseFilter] = useState<string>("all")

  const filteredAlunos = useMemo(() => {
    return alunos.filter((aluno) => {
      const matchesSearch =
        aluno.nome.toLowerCase().includes(search.toLowerCase()) ||
        aluno.congregacao.toLowerCase().includes(search.toLowerCase())

      if (phaseFilter === "all") return matchesSearch

      const currentPhase = getCurrentPhase(aluno.fases)
      return matchesSearch && currentPhase === parseInt(phaseFilter)
    })
  }, [alunos, search, phaseFilter])

  // Calculate phase distribution
  const phaseDistribution = useMemo(() => {
    const distribution = new Map<number, number>()
    alunos.forEach((aluno) => {
      const current = getCurrentPhase(aluno.fases)
      distribution.set(current, (distribution.get(current) || 0) + 1)
    })
    return distribution
  }, [alunos])

  return (
    <div className="space-y-6">
      {/* Phase Distribution Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Fase 1-4", range: [1, 2, 3, 4], color: "bg-chart-3/10 text-chart-3" },
          { label: "Fase 5-8", range: [5, 6, 7, 8], color: "bg-chart-5/10 text-chart-5" },
          { label: "Fase 9-12", range: [9, 10, 11, 12], color: "bg-primary/10 text-primary" },
          { label: "Fase 13-16", range: [13, 14, 15, 16], color: "bg-success/10 text-success" },
        ].map((group) => {
          const count = group.range.reduce((acc, phase) => acc + (phaseDistribution.get(phase) || 0), 0)
          return (
            <Card key={group.label} className="border-border">
              <CardContent className="flex items-center gap-4 p-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${group.color}`}>
                  <span className="text-lg font-bold">{count}</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">{group.label}</p>
                  <p className="text-sm text-muted-foreground">alunos</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou congregacao..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={phaseFilter} onValueChange={setPhaseFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por fase" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as fases</SelectItem>
                {Array.from({ length: TOTAL_PHASES }, (_, i) => i + 1).map((phase) => (
                  <SelectItem key={phase} value={phase.toString()}>
                    Fase {phase}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="text-muted-foreground">Legenda:</span>
        <div className="flex items-center gap-1">
          <CheckCircle className="h-4 w-4 text-success" />
          <span>Avaliado</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4 text-chart-3" />
          <span>Visto</span>
        </div>
        <div className="flex items-center gap-1">
          <Circle className="h-4 w-4 fill-primary/50 text-primary" />
          <span>Em Andamento</span>
        </div>
        <div className="flex items-center gap-1">
          <Circle className="h-4 w-4 text-muted-foreground/30" />
          <span>Nao Iniciado</span>
        </div>
      </div>

      {/* Table */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Progresso por Aluno ({filteredAlunos.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 min-w-[200px] bg-card">Aluno</TableHead>
                  {Array.from({ length: TOTAL_PHASES }, (_, i) => (
                    <TableHead key={i + 1} className="w-10 text-center">
                      {i + 1}
                    </TableHead>
                  ))}
                  <TableHead className="text-center">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAlunos.map((aluno) => {
                  const fasesMap = new Map(aluno.fases.map((f) => [f.fase, f]))
                  const completedCount = getCompletedCount(aluno.fases)

                  return (
                    <TableRow key={aluno.id} className="hover:bg-muted/30">
                      <TableCell className="sticky left-0 bg-card">
                        <Link
                          href={`/alunos/${aluno.id}`}
                          className="font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {aluno.nome}
                        </Link>
                        <p className="text-xs text-muted-foreground">{aluno.instrumento}</p>
                      </TableCell>
                      {Array.from({ length: TOTAL_PHASES }, (_, i) => {
                        const fase = fasesMap.get(i + 1)
                        return (
                          <TableCell key={i + 1} className="text-center">
                            {getPhaseIndicator(fase?.status || null)}
                          </TableCell>
                        )
                      })}
                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-medium",
                            completedCount === TOTAL_PHASES
                              ? "bg-success/10 text-success border-success/20"
                              : completedCount >= 12
                                ? "bg-primary/10 text-primary border-primary/20"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {completedCount}/{TOTAL_PHASES}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filteredAlunos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={TOTAL_PHASES + 2} className="py-8 text-center text-muted-foreground">
                      Nenhum aluno encontrado
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
