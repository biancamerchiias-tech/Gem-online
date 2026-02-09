"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/dashboard/header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus, Loader2, Users, Trash2, Shield, UserCog, GraduationCap, Copy, Check } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface User {
  id: string
  email: string
  nome: string | null
  role: string
  created_at: string
  aluno_id?: string
}

interface Aluno {
  id: string
  nome: string
  foto_url: string | null
}

export default function UsuariosPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    nome: "",
    email_prefix: "",
    password: "123456",
    role: "instrutor",
    aluno_id: "",
  })

  const [alunos, setAlunos] = useState<Aluno[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const [createdCredentials, setCreatedCredentials] = useState<{ codigo: string; senha: string } | null>(null)

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/usuarios")
      if (res.ok) {
        const data = await res.json()
        setUsers(data.users || [])
      }
    } catch (err) {
      console.error("Error fetching users:", err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAlunos = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("alunos")
      .select("id, nome, foto_url")
      .order("nome", { ascending: true })
    setAlunos(data || [])
  }

  useEffect(() => {
    fetchUsers()
    fetchAlunos()
  }, [])

  const handleCreateUser = async () => {
    if (formData.role === "aluno") {
      if (!formData.aluno_id) {
        setError("Selecione um aluno")
        return
      }
    } else {
      if (!formData.nome.trim() || !formData.email_prefix.trim()) {
        setError("Nome e email sao obrigatorios")
        return
      }
    }

    setCreating(true)
    setError(null)
    setCreatedCredentials(null)

    try {
      if (formData.role === "aluno") {
        // Create aluno credentials
        const res = await fetch("/api/usuarios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: "aluno",
            aluno_id: formData.aluno_id,
            password: formData.password,
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          setError(data.error || "Erro ao criar acesso do aluno")
          return
        }

        setCreatedCredentials({ codigo: data.codigo, senha: formData.password })
        setSuccess(`Acesso do aluno criado com sucesso!`)
        fetchUsers()
      } else {
        // Create admin/instrutor
        const email = `${formData.email_prefix.toLowerCase().replace(/\s+/g, ".")}.gem@ccb.com`
        
        const res = await fetch("/api/usuarios", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password: formData.password,
            full_name: formData.nome,
            role: formData.role,
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          setError(data.error || "Erro ao criar usuario")
          return
        }

        setSuccess(`Usuario ${email} criado com sucesso!`)
        setDialogOpen(false)
        setFormData({ nome: "", email_prefix: "", password: "123456", role: "instrutor", aluno_id: "" })
        fetchUsers()
      }
    } catch (err) {
      setError("Erro ao criar usuario")
    } finally {
      setCreating(false)
    }
  }

  const handleCopyCredentials = (text: string, field: string) => {
    navigator.clipboard.writeText(text)
    setCopied(field)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setCreatedCredentials(null)
    setError(null)
    setFormData({ nome: "", email_prefix: "", password: "123456", role: "instrutor", aluno_id: "" })
  }

  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm(`Tem certeza que deseja excluir o usuario ${email}?`)) return

    try {
      const res = await fetch(`/api/usuarios?id=${userId}`, { method: "DELETE" })
      if (res.ok) {
        fetchUsers()
      }
    } catch (err) {
      console.error("Error deleting user:", err)
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-primary text-primary-foreground">Administrador</Badge>
      case "instrutor":
        return <Badge variant="secondary">Instrutor</Badge>
      case "aluno":
        return <Badge className="bg-green-600 text-white">Aluno</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Gerenciar Usuarios</h1>
            <p className="text-sm text-muted-foreground">
              Adicione e gerencie os usuarios do sistema
            </p>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Usuario
          </Button>
        </div>

        {success && (
          <div className="mb-4 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-600">
            {success}
          </div>
        )}

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Usuarios Cadastrados
            </CardTitle>
            <CardDescription>
              Lista de todos os usuarios com acesso ao sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Users className="mb-2 h-10 w-10 text-muted-foreground/30" />
                <p className="text-muted-foreground">Nenhum usuario cadastrado</p>
                <Button variant="link" onClick={() => setDialogOpen(true)} className="mt-1">
                  Criar primeiro usuario
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Funcao</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="w-[80px]">Acoes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.nome || user.email}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{formatDate(user.created_at)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDeleteUser(user.id, user.email)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Create User Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="h-5 w-5" />
              Novo Usuario
            </DialogTitle>
            <DialogDescription>
              Preencha os dados para criar um novo usuario
            </DialogDescription>
          </DialogHeader>

          {createdCredentials ? (
            <div className="space-y-4 py-4">
              <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-center">
                <p className="text-sm text-green-600 mb-2">Acesso criado com sucesso!</p>
                <p className="text-xs text-muted-foreground">Envie essas credenciais para o aluno</p>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground mb-1">URL de Acesso</p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-mono font-bold text-primary break-all">{`${typeof window !== 'undefined' ? window.location.origin : ''}/login`}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopyCredentials(`${typeof window !== 'undefined' ? window.location.origin : ''}/login`, 'url')}
                    >
                      {copied === 'url' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground mb-1">Email de Acesso</p>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-mono font-bold text-primary break-all">{createdCredentials.codigo}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopyCredentials(createdCredentials.codigo, 'codigo')}
                    >
                      {copied === 'codigo' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <div className="rounded-lg bg-muted p-3">
                  <p className="text-xs text-muted-foreground mb-1">Senha</p>
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium">{createdCredentials.senha}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopyCredentials(createdCredentials.senha, 'senha')}
                    >
                      {copied === 'senha' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-3">
                <p className="text-xs text-blue-600">
                  <strong>Passe para o aluno:</strong> URL, Email e Senha acima
                </p>
              </div>

              <DialogFooter>
                <Button onClick={handleCloseDialog} className="w-full">
                  Fechar
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-4">
                {error && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="role">Categoria</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(v) => setFormData({ ...formData, role: v, aluno_id: "" })}
                  >
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Administrador
                        </div>
                      </SelectItem>
                      <SelectItem value="instrutor">
                        <div className="flex items-center gap-2">
                          <UserCog className="h-4 w-4" />
                          Instrutor
                        </div>
                      </SelectItem>
                      <SelectItem value="aluno">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4" />
                          Aluno
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {formData.role === "aluno" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="aluno_id">Selecionar Aluno</Label>
                      <Select
                        value={formData.aluno_id}
                        onValueChange={(v) => {
                          const aluno = alunos.find(a => a.id === v)
                          const emailPrefix = aluno?.nome.toLowerCase().replace(/\s+/g, "-") || ""
                          setFormData({ ...formData, aluno_id: v, email_prefix: emailPrefix })
                        }}
                      >
                        <SelectTrigger id="aluno_id">
                          <SelectValue placeholder="Escolha um aluno cadastrado" />
                        </SelectTrigger>
                        <SelectContent>
                          {alunos.map((aluno) => (
                            <SelectItem key={aluno.id} value={aluno.id}>
                              {aluno.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        O aluno precisa estar cadastrado primeiro na aba Alunos
                      </p>
                    </div>

                    {formData.aluno_id && (
                      <div className="rounded-lg bg-muted p-3">
                        <p className="text-xs text-muted-foreground mb-1">Email de acesso</p>
                        <p className="text-sm font-mono text-primary">
                          {formData.email_prefix}.gem@ccb.com
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="password">Senha de Acesso</Label>
                      <Input
                        id="password"
                        type="text"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Senha para o aluno"
                      />
                      <p className="text-xs text-muted-foreground">Minimo 4 caracteres</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="nome">Nome Completo</Label>
                      <Input
                        id="nome"
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        placeholder="Nome do usuario"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email_prefix">Email</Label>
                      <div className="flex items-center gap-1">
                        <Input
                          id="email_prefix"
                          value={formData.email_prefix}
                          onChange={(e) => setFormData({ ...formData, email_prefix: e.target.value })}
                          placeholder="nome.sobrenome"
                          className="flex-1"
                        />
                        <span className="text-sm text-muted-foreground whitespace-nowrap">.gem@ccb.com</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        O email sera: {formData.email_prefix ? `${formData.email_prefix.toLowerCase().replace(/\s+/g, ".")}.gem@ccb.com` : "usuario.gem@ccb.com"}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Senha</Label>
                      <Input
                        id="password"
                        type="text"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Senha inicial"
                      />
                      <p className="text-xs text-muted-foreground">Senha padrao: 123456</p>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={handleCloseDialog} disabled={creating}>
                  Cancelar
                </Button>
                <Button onClick={handleCreateUser} disabled={creating}>
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Criando...
                    </>
                  ) : (
                    "Criar Usuario"
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
