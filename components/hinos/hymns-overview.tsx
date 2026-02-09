"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Music, CheckCircle, Clock, BookOpen } from "lucide-react"
import Link from "next/link"
import type { Aluno, Hino, HinoStatus } from "@/lib/types"
import { HINO_STATUS_LABELS, STATUS_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"

interface AlunoWithHinos extends Aluno {
  hinos: Hino[]
}

interface HymnsOverviewProps {
  alunos: AlunoWithHinos[]
}

function getStatusColor(status: HinoStatus) {
  switch (status) {
    case "apto":
      return "bg-success/10 text-success border-success/20"
    case "executado":
      return "bg-chart-3/10 text-chart-3 border-chart-3/20"
    case "estudado":
      return "bg-primary/10 text-primary border-primary/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export function HymnsOverview({ alunos }: HymnsOverviewProps) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filteredAlunos = useMemo(() => {
    return alunos.filter((aluno) => {
      const matchesSearch =
        aluno.nome.toLowerCase().includes(search.toLowerCase()) ||
        aluno.congregacao.toLowerCase().includes(search.toLowerCase())

      const matchesStatus = statusFilter === "all" || aluno.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [alunos, search, statusFilter])

  // Calculate global stats
  const globalStats = useMemo(() => {
    let totalAptos = 0
    let totalExecutados = 0
    let totalEstudados = 0

    alunos.forEach((aluno) => {
      aluno.hinos.forEach((hino) => {
        if (hino.status === "apto") totalAptos++
        else if (hino.status === "executado") totalExecutados++
        else if (hino.status === "estudado") totalEstudados++
      })
    })

    return { totalAptos, totalExecutados, totalEstudados }
  }, [alunos])

  // Find most studied hymns
  const popularHymns = useMemo(() => {
    const hymnCount = new Map<number, { apto: number; executado: number; estudado: number }>()

    alunos.forEach((aluno) => {
      aluno.hinos.forEach((hino) => {
        const current = hymnCount.get(hino.numero) || { apto: 0, executado: 0, estudado: 0 }
        if (hino.status === "apto") current.apto++
        else if (hino.status === "executado") current.executado++
        else if (hino.status === "estudado") current.estudado++
        hymnCount.set(hino.numero, current)
      })
    })

    return Array.from(hymnCount.entries())
      .map(([numero, counts]) => ({
        numero,
        total: counts.apto + counts.executado + counts.estudado,
        apto: counts.apto,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
  }, [alunos])

  return (
    <div className="space-y-6">
      {/* Global Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-success/10">
              <CheckCircle className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{globalStats.totalAptos}</p>
              <p className="text-sm text-muted-foreground">Hinos Aptos</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-chart-3/10">
              <Clock className="h-6 w-6 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{globalStats.totalExecutados}</p>
              <p className="text-sm text-muted-foreground">Hinos Executados</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{globalStats.totalEstudados}</p>
              <p className="text-sm text-muted-foreground">Hinos em Estudo</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Popular Hymns */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Hinos Mais Estudados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {popularHymns.map((hymn, index) => (
              <div key={hymn.numero} className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">Hino {hymn.numero}</span>
                    <span className="text-sm text-muted-foreground">{hymn.total} alunos</span>
                  </div>
                  <Progress value={(hymn.apto / hymn.total) * 100} className="mt-1 h-1.5" />
                </div>
              </div>
            ))}
            {popularHymns.length === 0 && (
              <p className="py-4 text-center text-muted-foreground">Nenhum hino registrado</p>
            )}
          </CardContent>
        </Card>

        {/* Students Hymns Progress */}
        <div className="lg:col-span-2 space-y-6">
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
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Students List */}
          <div className="space-y-4">
            {filteredAlunos.map((aluno) => {
              const hinosAptos = aluno.hinos.filter((h) => h.status === "apto").length
              const hinosExecutados = aluno.hinos.filter((h) => h.status === "executado").length
              const hinosEstudados = aluno.hinos.filter((h) => h.status === "estudado").length
              const total = aluno.hinos.length

              return (
                <Link key={aluno.id} href={`/alunos/${aluno.id}`}>
                  <Card className="border-border transition-colors hover:border-primary/30 hover:bg-muted/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <Music className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{aluno.nome}</h3>
                            <p className="text-sm text-muted-foreground">{aluno.instrumento} - {aluno.congregacao}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-foreground">{total}</p>
                          <p className="text-xs text-muted-foreground">hinos</p>
                        </div>
                      </div>

                      {total > 0 && (
                        <div className="mt-4 flex items-center gap-4">
                          <div className="flex-1">
                            <div className="mb-2 flex h-2 overflow-hidden rounded-full bg-muted">
                              {hinosAptos > 0 && (
                                <div
                                  className="bg-success"
                                  style={{ width: `${(hinosAptos / total) * 100}%` }}
                                />
                              )}
                              {hinosExecutados > 0 && (
                                <div
                                  className="bg-chart-3"
                                  style={{ width: `${(hinosExecutados / total) * 100}%` }}
                                />
                              )}
                              {hinosEstudados > 0 && (
                                <div
                                  className="bg-primary"
                                  style={{ width: `${(hinosEstudados / total) * 100}%` }}
                                />
                              )}
                            </div>
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>{hinosAptos} aptos</span>
                              <span>{hinosExecutados} executados</span>
                              <span>{hinosEstudados} estudados</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {total === 0 && (
                        <p className="mt-3 text-sm text-muted-foreground">Nenhum hino registrado ainda</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              )
            })}

            {filteredAlunos.length === 0 && (
              <Card className="border-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Music className="mb-2 h-10 w-10 text-muted-foreground/30" />
                  <p className="text-muted-foreground">Nenhum aluno encontrado</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
