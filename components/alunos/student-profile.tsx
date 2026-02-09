"use client"

import { Input } from "@/components/ui/input"

import { Label } from "@/components/ui/label"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, MoreVertical, Edit, Trash2, Calendar, Music, MapPin, Loader2, User, Key, Check, Copy } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { AlunoComDetalhes, AlunoStatus } from "@/lib/types"
import { STATUS_LABELS } from "@/lib/types"
import { cn } from "@/lib/utils"
import { deleteAluno } from "@/app/actions/alunos"
import { useAuth } from "@/lib/auth-context"
import { createClient } from "@/lib/supabase/client"

interface StudentProfileProps {
  aluno: AlunoComDetalhes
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

function formatDate(dateStr: string | null) {
  if (!dateStr) return "-"
  return new Date(dateStr).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function getCurrentPhase(fases: AlunoComDetalhes["fases"]): number {
  if (fases.length === 0) return 0
  const sortedFases = [...fases].sort((a, b) => b.fase - a.fase)
  return sortedFases[0].fase
}

function getCompletedPhases(fases: AlunoComDetalhes["fases"]): number {
  return fases.filter((f) => f.status === "avaliado").length
}

export function StudentProfile({ aluno }: StudentProfileProps) {
  const router = useRouter()
  const { isAdmin } = useAuth()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [accessCodeOpen, setAccessCodeOpen] = useState(false)
  const [accessCode, setAccessCode] = useState<string | null>(null)
  const [accessPassword, setAccessPassword] = useState("")
  const [generatingCode, setGeneratingCode] = useState(false)
  const [copied, setCopied] = useState(false)

  const currentPhase = getCurrentPhase(aluno.fases)
  const completedPhases = getCompletedPhases(aluno.fases)
  const progress = Math.round((completedPhases / 16) * 100)
  const totalHinos = aluno.hinos.length
  const hinosAptos = aluno.hinos.filter((h) => h.status === "apto").length

  const generateAccessCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'GEM-'
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }

  const handleGenerateAccessCode = async () => {
    if (!accessPassword || accessPassword.length < 4) return
    
    setGeneratingCode(true)
    try {
      const supabase = createClient()
      const code = generateAccessCode()
      
      // Check if student already has credentials
      const { data: existing } = await supabase
        .from("aluno_credentials")
        .select("id")
        .eq("aluno_id", aluno.id)
        .maybeSingle()

      if (existing) {
        // Update existing
        await supabase
          .from("aluno_credentials")
          .update({ codigo_acesso: code, senha: accessPassword })
          .eq("aluno_id", aluno.id)
      } else {
        // Create new
        await supabase
          .from("aluno_credentials")
          .insert({
            aluno_id: aluno.id,
            codigo_acesso: code,
            senha: accessPassword,
            xp_total: 0,
            nivel: 1,
            sequencia_dias: 0,
          })
      }

      setAccessCode(code)
    } catch (err) {
      console.error("Error generating code:", err)
    } finally {
      setGeneratingCode(false)
    }
  }

  const handleCopyCode = () => {
    if (accessCode) {
      navigator.clipboard.writeText(`Codigo: ${accessCode}\nSenha: ${accessPassword}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const result = await deleteAluno(aluno.id)
      if (result.error) {
        console.error("[v0] Error deleting aluno:", result.error)
      } else {
        router.push("/app/alunos")
      }
    } catch (err) {
      console.error("[v0] Error:", err)
    } finally {
      setDeleting(false)
      setDeleteOpen(false)
    }
  }

  return (
    <>
      <div className="mb-6 flex items-center gap-4">
        <Link href="/app/alunos">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">Perfil do Aluno</h1>
          <p className="text-muted-foreground">Detalhes e progresso do aluno</p>
        </div>
      </div>

      <Card className="border-border">
        <CardContent className="p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-2 border-border">
                {aluno.foto_url ? (
                  <AvatarImage src={aluno.foto_url || "/placeholder.svg"} alt={aluno.nome} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                  {getInitials(aluno.nome)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-semibold text-foreground">{aluno.nome}</h2>
                  <Badge variant="outline" className={cn("text-xs", getStatusColor(aluno.status))}>
                    {STATUS_LABELS[aluno.status]}
                  </Badge>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Music className="h-4 w-4" />
                    {aluno.instrumento}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {aluno.congregacao}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Inicio: {formatDate(aluno.data_inicio)}
                  </span>
                </div>
                {aluno.instrutor_nome && (
                  <div className="mt-2 flex items-center gap-1 text-sm">
                    <User className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">Instrutor:</span>
                    <span className="font-medium text-foreground">{aluno.instrutor_nome}</span>
                  </div>
                )}
              </div>
            </div>

            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/app/alunos/${aluno.id}/editar`} className="flex items-center gap-2">
                      <Edit className="h-4 w-4" />
                      Editar
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setAccessCodeOpen(true)}>
                    <Key className="mr-2 h-4 w-4" />
                    Gerar Login do Aluno
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Excluir
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Progress Stats */}
          <div className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{currentPhase}/16</p>
              <p className="text-sm text-muted-foreground">Fase Atual</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{completedPhases}</p>
              <p className="text-sm text-muted-foreground">Fases Concluidas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{totalHinos}</p>
              <p className="text-sm text-muted-foreground">Hinos Estudados</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">{hinosAptos}</p>
              <p className="text-sm text-muted-foreground">Hinos Aptos</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progresso Geral</span>
              <span className="font-medium text-foreground">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Timeline dates */}
          {(aluno.inicio_gem || aluno.inicio_ensaios || aluno.data_oficializacao) && (
            <div className="mt-6 border-t border-border pt-6">
              <h3 className="mb-3 font-semibold text-foreground">Marcos Importantes</h3>
              <div className="flex flex-wrap gap-4 text-sm">
                {aluno.inicio_gem && (
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <p className="text-muted-foreground">Inicio GEM</p>
                    <p className="font-medium text-foreground">{formatDate(aluno.inicio_gem)}</p>
                  </div>
                )}
                {aluno.inicio_ensaios && (
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <p className="text-muted-foreground">Inicio Ensaios</p>
                    <p className="font-medium text-foreground">{formatDate(aluno.inicio_ensaios)}</p>
                  </div>
                )}
                {aluno.reuniao_jovens && (
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <p className="text-muted-foreground">Reuniao Jovens</p>
                    <p className="font-medium text-foreground">{formatDate(aluno.reuniao_jovens)}</p>
                  </div>
                )}
                {aluno.culto_oficial && (
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <p className="text-muted-foreground">Culto Oficial</p>
                    <p className="font-medium text-foreground">{formatDate(aluno.culto_oficial)}</p>
                  </div>
                )}
                {aluno.data_oficializacao && (
                  <div className="rounded-lg bg-accent/10 px-3 py-2">
                    <p className="text-accent">Oficializacao</p>
                    <p className="font-medium text-foreground">{formatDate(aluno.data_oficializacao)}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {aluno.observacoes && (
            <div className="mt-6 border-t border-border pt-6">
              <h3 className="mb-2 font-semibold text-foreground">Observacoes</h3>
              <p className="text-sm text-muted-foreground">{aluno.observacoes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Access Code Dialog */}
      <Dialog open={accessCodeOpen} onOpenChange={(open) => {
        setAccessCodeOpen(open)
        if (!open) {
          setAccessCode(null)
          setAccessPassword("")
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              Gerar Login do Aluno
            </DialogTitle>
            <DialogDescription>
              Crie um codigo de acesso para o aluno {aluno.nome} acessar a area gamificada do app.
            </DialogDescription>
          </DialogHeader>

          {!accessCode ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="senha">Senha de acesso</Label>
                <Input
                  id="senha"
                  type="text"
                  placeholder="Minimo 4 caracteres"
                  value={accessPassword}
                  onChange={(e) => setAccessPassword(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  O aluno usara esta senha para fazer login
                </p>
              </div>

              <Button
                onClick={handleGenerateAccessCode}
                disabled={generatingCode || accessPassword.length < 4}
                className="w-full"
              >
                {generatingCode ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Key className="mr-2 h-4 w-4" />
                    Gerar Codigo de Acesso
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg bg-primary/10 border border-primary/20 p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Codigo de Acesso</p>
                <p className="text-2xl font-mono font-bold text-primary tracking-wider">{accessCode}</p>
              </div>
              
              <div className="rounded-lg bg-muted p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Senha</p>
                <p className="text-xl font-medium">{accessPassword}</p>
              </div>

              <Button onClick={handleCopyCode} variant="outline" className="w-full bg-transparent">
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4 text-green-500" />
                    Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar Credenciais
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Envie essas credenciais para o aluno acessar em /login
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir Aluno</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir o aluno {aluno.nome}? Esta acao nao pode ser desfeita e todos os dados
              relacionados serao removidos.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
              {deleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Excluindo...
                </>
              ) : (
                "Excluir"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
