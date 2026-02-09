"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CheckCircle, Circle, Clock, Plus, Loader2 } from "lucide-react"
import type { AlunoComDetalhes, FaseStatus, AvaliacaoResultado } from "@/lib/types"
import { FASE_STATUS_LABELS, AVALIACAO_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"
import { createOrUpdateFase, createAvaliacao } from "@/app/actions/alunos"
import { useRouter } from "next/navigation"
import { useMusicalNotes, MusicalNotesContainer } from "@/hooks/use-musical-notes"

interface PhaseTimelineProps {
  aluno: AlunoComDetalhes
}

const TOTAL_PHASES = 16

function getPhaseIcon(status: FaseStatus | null) {
  switch (status) {
    case "avaliado":
      return <CheckCircle className="h-5 w-5 text-success" />
    case "visto":
      return <Clock className="h-5 w-5 text-chart-3" />
    case "em_andamento":
      return <Circle className="h-5 w-5 fill-primary/20 text-primary" />
    default:
      return <Circle className="h-5 w-5 text-muted-foreground/30" />
  }
}

function getStatusBadgeColor(status: FaseStatus) {
  switch (status) {
    case "avaliado":
      return "bg-success/10 text-success border-success/20"
    case "visto":
      return "bg-chart-3/10 text-chart-3 border-chart-3/20"
    case "em_andamento":
      return "bg-primary/10 text-primary border-primary/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

function getAvaliacaoColor(resultado: AvaliacaoResultado) {
  switch (resultado) {
    case "aprovado":
      return "bg-success/10 text-success"
    case "reforco":
      return "bg-chart-3/10 text-chart-3"
    case "reprovado":
      return "bg-destructive/10 text-destructive"
  }
}

export function PhaseTimeline({ aluno }: PhaseTimelineProps) {
  const router = useRouter()
  const { notes, triggerNotes } = useMusicalNotes()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    pagina: "",
    data: new Date().toISOString().split("T")[0],
    status: "em_andamento" as FaseStatus,
    observacoes: "",
  })

  const [avaliacaoData, setAvaliacaoData] = useState({
    resultado: "aprovado" as AvaliacaoResultado,
    observacao: "",
  })

  const fasesMap = new Map(aluno.fases.map((f) => [f.fase, f]))
  const avaliacoesMap = new Map(aluno.avaliacoes.map((a) => [a.fase, a]))

  const handleOpenDialog = (phaseNum: number, e?: React.MouseEvent) => {
    if (e) triggerNotes(e)
    const existingFase = fasesMap.get(phaseNum)
    const existingAvaliacao = avaliacoesMap.get(phaseNum)

    setSelectedPhase(phaseNum)
    setFormData({
      pagina: existingFase?.pagina || "",
      data: existingFase?.data || new Date().toISOString().split("T")[0],
      status: existingFase?.status || "em_andamento",
      observacoes: existingFase?.observacoes || "",
    })
    setAvaliacaoData({
      resultado: existingAvaliacao?.resultado || "aprovado",
      observacao: existingAvaliacao?.observacao || "",
    })
    setDialogOpen(true)
  }

  const handleSave = async (e?: React.MouseEvent) => {
    if (!selectedPhase) return
    if (e) triggerNotes(e)
    setLoading(true)

    try {
      // Save fase
      const faseResult = await createOrUpdateFase({
        aluno_id: aluno.id,
        fase: selectedPhase,
        pagina: formData.pagina || undefined,
        data: formData.data || undefined,
        status: formData.status,
        observacoes: formData.observacoes || undefined,
      })

      if (faseResult.error) {
        console.error("[v0] Error saving fase:", faseResult.error)
        return
      }

      // If status is avaliado, also save avaliacao
      if (formData.status === "avaliado") {
        const avaliacaoResult = await createAvaliacao({
          aluno_id: aluno.id,
          fase: selectedPhase,
          resultado: avaliacaoData.resultado,
          observacao: avaliacaoData.observacao || undefined,
        })

        if (avaliacaoResult.error) {
          console.error("[v0] Error saving avaliacao:", avaliacaoResult.error)
        }
      }

      router.refresh()
      setDialogOpen(false)
    } catch (err) {
      console.error("[v0] Error:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <MusicalNotesContainer notes={notes} />
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold text-foreground">Fases do MSA</CardTitle>
          <div className="text-sm text-muted-foreground">
            {aluno.fases.filter((f) => f.status === "avaliado").length}/{TOTAL_PHASES} concluidas
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {Array.from({ length: TOTAL_PHASES }, (_, i) => i + 1).map((phaseNum) => {
              const fase = fasesMap.get(phaseNum)
              const avaliacao = avaliacoesMap.get(phaseNum)

              return (
                <button
                  key={phaseNum}
                  onClick={(e) => handleOpenDialog(phaseNum, e)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                    "hover:bg-muted/50",
                    fase?.status === "em_andamento" && "bg-primary/5"
                  )}
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                    {getPhaseIcon(fase?.status || null)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">Fase {phaseNum}</span>
                      {fase && (
                        <Badge variant="outline" className={cn("text-xs", getStatusBadgeColor(fase.status))}>
                          {FASE_STATUS_LABELS[fase.status]}
                        </Badge>
                      )}
                      {avaliacao && (
                        <Badge variant="secondary" className={cn("text-xs", getAvaliacaoColor(avaliacao.resultado))}>
                          {AVALIACAO_LABELS[avaliacao.resultado]}
                        </Badge>
                      )}
                    </div>
                    {fase?.pagina && <p className="truncate text-xs text-muted-foreground">Pagina: {fase.pagina}</p>}
                  </div>
                  {!fase && <Plus className="h-4 w-4 text-muted-foreground" />}
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Phase Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fase {selectedPhase}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pagina">Pagina</Label>
                <Input
                  id="pagina"
                  value={formData.pagina}
                  onChange={(e) => setFormData({ ...formData, pagina: e.target.value })}
                  placeholder="Ex: 1-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data">Data</Label>
                <Input
                  id="data"
                  type="date"
                  value={formData.data}
                  onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as FaseStatus })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FASE_STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.status === "avaliado" && (
              <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                <h4 className="font-medium text-foreground">Avaliacao</h4>
                <div className="space-y-2">
                  <Label htmlFor="resultado">Resultado</Label>
                  <Select
                    value={avaliacaoData.resultado}
                    onValueChange={(v) => setAvaliacaoData({ ...avaliacaoData, resultado: v as AvaliacaoResultado })}
                  >
                    <SelectTrigger id="resultado">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(AVALIACAO_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="obs-avaliacao">Observacao da Avaliacao</Label>
                  <Textarea
                    id="obs-avaliacao"
                    value={avaliacaoData.observacao}
                    onChange={(e) => setAvaliacaoData({ ...avaliacaoData, observacao: e.target.value })}
                    placeholder="Observacoes sobre a avaliacao..."
                    rows={2}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="observacoes">Observacoes Gerais</Label>
              <Textarea
                id="observacoes"
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                placeholder="Observacoes sobre o progresso nesta fase..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
