"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Filter, ChevronRight } from "lucide-react"
import Link from "next/link"
import type { Aluno, Fase, AlunoStatus } from "@/lib/types"
import { STATUS_LABELS, INSTRUMENTOS } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useMusicalNotes, MusicalNotesContainer } from "@/hooks/use-musical-notes"

interface StudentsListProps {
  alunos: (Aluno & { fases: Fase[] })[]
}

function getStatusColor(status: AlunoStatus) {
  switch (status) {
    case "candidato":
      return "bg-chart-3/10 text-chart-3 border-chart-3/20"
    case "em_estudo":
      return "bg-chart-5/10 text-chart-5 border-chart-5/20"
    case "gem":
      return "bg-accent/10 text-accent border-accent/20"
    case "oficializado":
      return "bg-success/10 text-success border-success/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function getCurrentPhase(fases: Fase[]): number {
  if (fases.length === 0) return 0
  const sortedFases = [...fases].sort((a, b) => b.fase - a.fase)
  return sortedFases[0].fase
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export function StudentsList({ alunos }: StudentsListProps) {
  const { notes, triggerNotes } = useMusicalNotes()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [instrumentFilter, setInstrumentFilter] = useState<string>("all")

  const filteredAlunos = useMemo(() => {
    return alunos.filter((aluno) => {
      const matchesSearch =
        aluno.nome.toLowerCase().includes(search.toLowerCase()) ||
        aluno.congregacao.toLowerCase().includes(search.toLowerCase())

      const matchesStatus = statusFilter === "all" || aluno.status === statusFilter
      const matchesInstrument = instrumentFilter === "all" || aluno.instrumento === instrumentFilter

      return matchesSearch && matchesStatus && matchesInstrument
    })
  }, [alunos, search, statusFilter, instrumentFilter])

  return (
    <div className="space-y-6">
      <MusicalNotesContainer notes={notes} />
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
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos Status</SelectItem>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={instrumentFilter} onValueChange={setInstrumentFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Instrumento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {INSTRUMENTOS.map((inst) => (
                    <SelectItem key={inst} value={inst}>
                      {inst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {filteredAlunos.length} aluno{filteredAlunos.length !== 1 ? "s" : ""} encontrado
          {filteredAlunos.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Students list */}
      <div className="grid gap-4">
        {filteredAlunos.map((aluno) => (
          <Link key={aluno.id} href={`/app/alunos/${aluno.id}`} onClick={(e) => triggerNotes(e)}>
            <Card className="border-border transition-colors hover:border-primary/30 hover:bg-muted/30">
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar className="h-12 w-12 border border-border">
                  <AvatarFallback className="bg-primary/10 font-medium text-primary">
                    {getInitials(aluno.nome)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-semibold text-foreground">{aluno.nome}</h3>
                    <Badge variant="outline" className={cn("shrink-0 text-xs", getStatusColor(aluno.status))}>
                      {STATUS_LABELS[aluno.status]}
                    </Badge>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">
                    {aluno.instrumento} - {aluno.congregacao}
                  </p>
                </div>

                <div className="hidden items-center gap-6 sm:flex">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">{getCurrentPhase(aluno.fases)}/16</p>
                    <p className="text-xs text-muted-foreground">Fase Atual</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">{formatDate(aluno.data_inicio)}</p>
                    <p className="text-xs text-muted-foreground">Inicio</p>
                  </div>
                </div>

                <Button variant="ghost" size="icon" className="shrink-0">
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        ))}

        {filteredAlunos.length === 0 && (
          <Card className="border-border">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">Nenhum aluno encontrado</p>
              {(search || statusFilter !== "all" || instrumentFilter !== "all") && (
                <Button
                  variant="link"
                  onClick={() => {
                    setSearch("")
                    setStatusFilter("all")
                    setInstrumentFilter("all")
                  }}
                  className="mt-2"
                >
                  Limpar filtros
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
