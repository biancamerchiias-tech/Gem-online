"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
import { Loader2, Save, ArrowLeft, Upload, User } from "lucide-react"
import Link from "next/link"
import { INSTRUMENTOS, STATUS_LABELS, type Aluno, type AlunoStatus } from "@/lib/types"
import { createAluno } from "@/app/actions/alunos"

interface StudentFormProps {
  aluno?: Aluno
}

export function StudentForm({ aluno }: StudentFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    nome: aluno?.nome || "",
    congregacao: aluno?.congregacao || "",
    instrumento: aluno?.instrumento || "",
    instrutor_nome: aluno?.instrutor_nome || "",
    foto_url: aluno?.foto_url || "",
    status: aluno?.status || "candidato",
    data_inicio: aluno?.data_inicio || new Date().toISOString().split("T")[0],
    observacoes: aluno?.observacoes || "",
  })
  const [previewUrl, setPreviewUrl] = useState<string | null>(aluno?.foto_url || null)

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setPreviewUrl(result)
        setFormData(prev => ({ ...prev, foto_url: result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!formData.nome.trim()) throw new Error("Nome e obrigatorio")
      if (!formData.congregacao.trim()) throw new Error("Congregacao e obrigatoria")
      if (!formData.instrumento) throw new Error("Instrumento e obrigatorio")

      const result = await createAluno({
        nome: formData.nome.trim(),
        congregacao: formData.congregacao.trim(),
        instrumento: formData.instrumento,
        instrutor_nome: formData.instrutor_nome.trim() || null,
        foto_url: formData.foto_url || null,
        status: formData.status as AlunoStatus,
        data_inicio: formData.data_inicio,
        observacoes: formData.observacoes.trim() || null,
      })

      if (result.error) {
        throw new Error(result.error)
      }

      router.push("/app/alunos")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar aluno")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg text-foreground">Dados do Aluno</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Foto do Aluno */}
          <div className="flex items-start gap-6">
            <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-full border-2 border-dashed border-muted-foreground/25 bg-muted">
              {previewUrl ? (
                <img src={previewUrl || "/placeholder.svg"} alt="Foto do aluno" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <User className="h-10 w-10 text-muted-foreground/50" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="foto">Foto do Aluno</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="foto"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="max-w-[250px]"
                />
              </div>
              <p className="text-xs text-muted-foreground">JPG, PNG ou GIF. Max 2MB.</p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome Completo *</Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => handleChange("nome", e.target.value)}
                placeholder="Nome do aluno"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="congregacao">Congregacao *</Label>
              <Input
                id="congregacao"
                value={formData.congregacao}
                onChange={(e) => handleChange("congregacao", e.target.value)}
                placeholder="Ex: Sao Paulo - Centro"
                required
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="instrumento">Instrumento *</Label>
              <Select value={formData.instrumento} onValueChange={(v) => handleChange("instrumento", v)}>
                <SelectTrigger id="instrumento">
                  <SelectValue placeholder="Selecione o instrumento" />
                </SelectTrigger>
                <SelectContent>
                  {INSTRUMENTOS.map((inst) => (
                    <SelectItem key={inst} value={inst}>
                      {inst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(v) => handleChange("status", v)}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="instrutor_nome">Nome do Instrutor</Label>
              <Input
                id="instrutor_nome"
                value={formData.instrutor_nome}
                onChange={(e) => handleChange("instrutor_nome", e.target.value)}
                placeholder="Nome do instrutor responsavel"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_inicio">Data de Inicio</Label>
              <Input
                id="data_inicio"
                type="date"
                value={formData.data_inicio}
                onChange={(e) => handleChange("data_inicio", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observacoes</Label>
            <Textarea
              id="observacoes"
              value={formData.observacoes}
              onChange={(e) => handleChange("observacoes", e.target.value)}
              placeholder="Observacoes adicionais sobre o aluno..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-between">
        <Link href="/app/alunos">
          <Button type="button" variant="outline" className="gap-2 bg-transparent">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
        </Link>
        <Button type="submit" disabled={loading} className="gap-2">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Salvar Aluno
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
