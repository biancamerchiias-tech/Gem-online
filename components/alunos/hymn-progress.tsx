"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, Music, Loader2, Trash2 } from "lucide-react"
import type { AlunoComDetalhes, HinoStatus, HinoCategoria, HinoTipo } from "@/lib/types"
import { HINO_STATUS_LABELS, HINO_CATEGORIAS, HINO_TIPOS, HINO_TIPO_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"
import { createOrUpdateHino, deleteHino } from "@/app/actions/alunos"
import { useRouter } from "next/navigation"
import { useMusicalNotes, MusicalNotesContainer } from "@/hooks/use-musical-notes"

interface HymnProgressProps {
  aluno: AlunoComDetalhes
}

function getHinoStatusColor(status: HinoStatus) {
  switch (status) {
    case "apto":
      return "bg-success/10 text-success border-success/20"
    case "executado":
      return "bg-chart-3/10 text-chart-3 border-chart-3/20"
    case "estudando":
      return "bg-primary/10 text-primary border-primary/20"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export function HymnProgress({ aluno }: HymnProgressProps) {
  const router = useRouter()
  const { notes, triggerNotes } = useMusicalNotes()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null)

  const [formData, setFormData] = useState({
    numero: "",
    tipo: "hino" as HinoTipo,
    categoria: "" as HinoCategoria | "",
    status: "estudando" as HinoStatus,
  })

  const sortedHinos = [...aluno.hinos].sort((a, b) => {
    // Sort by tipo first (hino before coro), then by numero
    if ((a as { tipo?: string }).tipo !== (b as { tipo?: string }).tipo) {
      return (a as { tipo?: string }).tipo === 'hino' ? -1 : 1
    }
    return a.numero - b.numero
  })
  const hinosAptos = aluno.hinos.filter((h) => h.status === "apto").length
  const hinosExecutados = aluno.hinos.filter((h) => h.status === "executado").length
  const hinosEstudando = aluno.hinos.filter((h) => h.status === "estudando").length

  const handleAddHino = async (e?: React.MouseEvent) => {
    if (!formData.numero) return
    if (e) triggerNotes(e)
    setLoading(true)

    try {
      const numero = parseInt(formData.numero)
      const maxNumero = formData.tipo === 'hino' ? 480 : 6
      if (isNaN(numero) || numero < 1 || numero > maxNumero) {
        console.error("[v0] Invalid hino number")
        setLoading(false)
        return
      }

      const result = await createOrUpdateHino({
        aluno_id: aluno.id,
        numero,
        tipo: formData.tipo,
        categoria: formData.categoria || null,
        status: formData.status,
      })

      if (result.error) {
        console.error("[v0] Error adding hino:", result.error)
        return
      }

      router.refresh()
      setDialogOpen(false)
      setFormData({ numero: "", tipo: "hino", categoria: "", status: "estudando" })
    } catch (err) {
      console.error("[v0] Error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (numero: number, newStatus: HinoStatus, e?: React.MouseEvent) => {
    if (e) triggerNotes(e)
    try {
      const result = await createOrUpdateHino({
        aluno_id: aluno.id,
        numero,
        status: newStatus,
        data_conclusao: newStatus === "apto" ? new Date().toISOString().split("T")[0] : null,
      })

      if (result.error) {
        console.error("[v0] Error updating hino:", result.error)
        return
      }

      router.refresh()
    } catch (err) {
      console.error("[v0] Error:", err)
    }
  }

  const handleDelete = async (numero: number, e?: React.MouseEvent) => {
    if (e) triggerNotes(e)
    setDeleteLoading(numero)
    try {
      const result = await deleteHino(aluno.id, numero)
      if (result.error) {
        console.error("[v0] Error deleting hino:", result.error)
      }
      router.refresh()
    } catch (err) {
      console.error("[v0] Error:", err)
    } finally {
      setDeleteLoading(null)
    }
  }

  return (
    <>
      <MusicalNotesContainer notes={notes} />
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold text-foreground">Controle de Hinos</CardTitle>
          <Button size="sm" onClick={() => setDialogOpen(true)} className="gap-1">
            <Plus className="h-4 w-4" />
            Adicionar
          </Button>
        </CardHeader>
        <CardContent>
          {/* Stats */}
          <div className="mb-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-success/10 p-2">
              <p className="text-lg font-bold text-success">{hinosAptos}</p>
              <p className="text-xs text-muted-foreground">Aptos</p>
            </div>
            <div className="rounded-lg bg-chart-3/10 p-2">
              <p className="text-lg font-bold text-chart-3">{hinosExecutados}</p>
              <p className="text-xs text-muted-foreground">Executados</p>
            </div>
            <div className="rounded-lg bg-primary/10 p-2">
              <p className="text-lg font-bold text-primary">{hinosEstudando}</p>
              <p className="text-xs text-muted-foreground">Estudando</p>
            </div>
          </div>

          {/* Hymns list */}
          <div className="max-h-[400px] space-y-2 overflow-y-auto">
            {sortedHinos.length > 0 ? (
              sortedHinos.map((hino) => (
                <div
                  key={hino.id}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <Music className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">
                        {(hino as { tipo?: string }).tipo === 'coro' ? 'Coro' : 'Hino'} {hino.numero}
                      </p>
                      {hino.categoria && (
                        <Badge variant="secondary" className="text-xs">
                          {hino.categoria}
                        </Badge>
                      )}
                      {(hino as { registrado_por?: string }).registrado_por === 'aluno' && (
                        <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-500 border-purple-500/20">
                          Aluno
                        </Badge>
                      )}
                    </div>
                    <Badge variant="outline" className={cn("mt-1 text-xs", getHinoStatusColor(hino.status))}>
                      {HINO_STATUS_LABELS[hino.status]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={hino.status} onValueChange={(v) => handleUpdateStatus(hino.numero, v as HinoStatus)}>
                      <SelectTrigger className="h-8 w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(HINO_STATUS_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(hino.numero)}
                      disabled={deleteLoading === hino.numero}
                    >
                      {deleteLoading === hino.numero ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Music className="mb-2 h-10 w-10 text-muted-foreground/30" />
                <p className="text-muted-foreground">Nenhum hino adicionado</p>
                <Button variant="link" onClick={() => setDialogOpen(true)} className="mt-1">
                  Adicionar primeiro hino
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add Hymn Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Hino</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select
                  value={formData.tipo}
                  onValueChange={(v) => setFormData({ ...formData, tipo: v as HinoTipo, numero: "" })}
                >
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HINO_TIPOS.map((tipo) => (
                      <SelectItem key={tipo} value={tipo}>
                        {HINO_TIPO_LABELS[tipo]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="numero">
                  Numero ({formData.tipo === 'hino' ? '1-480' : '1-6'})
                </Label>
                <Input
                  id="numero"
                  type="number"
                  min={1}
                  max={formData.tipo === 'hino' ? 480 : 6}
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  placeholder={`Numero do ${formData.tipo}`}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="categoria">Categoria</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(v) => setFormData({ ...formData, categoria: v as HinoCategoria })}
                >
                  <SelectTrigger id="categoria">
                    <SelectValue placeholder="Selecione (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {HINO_CATEGORIAS.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hino-status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as HinoStatus })}
                >
                  <SelectTrigger id="hino-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(HINO_STATUS_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button onClick={handleAddHino} disabled={loading || !formData.numero}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adicionando...
                </>
              ) : (
                "Adicionar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
