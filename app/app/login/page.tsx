"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Eye, EyeOff, Music2Icon, AlertCircle, CheckCircle } from "lucide-react"

type LoginMode = "login" | "forgot-password"

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<LoginMode>("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const emailLower = email.toLowerCase().trim()

      // Primeiro verificar na tabela aluno_credentials (alunos e instrutores/admins)
      const { data: credential } = await supabase
        .from("aluno_credentials")
        .select("*, alunos(*)")
        .eq("email", emailLower)
        .maybeSingle()

      if (credential) {
        // Login por senha armazenada na tabela
        if (credential.senha !== password) {
          setError("Email ou senha incorretos")
          setLoading(false)
          return
        }

        // Se e aluno (tem aluno_id vinculado)
        if (credential.aluno_id) {
          localStorage.setItem("aluno_session", JSON.stringify({
            id: credential.aluno_id,
            email: credential.email,
            nome: credential.alunos?.nome,
            foto_url: credential.alunos?.foto_url,
            xp: credential.xp_total,
            nivel: credential.nivel,
            sequencia: credential.sequencia_dias,
          }))
          setTimeout(() => router.push("/app/aluno"), 100)
          return
        }

        // Se e admin ou instrutor (sem aluno_id)
        // Tentar autenticar via Supabase Auth para sessao de admin
        try {
          await supabase.auth.signInWithPassword({
            email: emailLower,
            password,
          })
        } catch {
          // Se Supabase Auth falhar, salvar sessao local para admin
        }

        localStorage.setItem("admin_session", JSON.stringify({
          email: credential.email,
          role: credential.role,
        }))

        setTimeout(() => router.push("/app/dashboard"), 100)
        return
      }

      // Se nao encontrou nas credentials, tentar Supabase Auth direto
      try {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: emailLower,
          password,
        })

        if (authError) {
          setError("Email ou senha incorretos")
          setLoading(false)
          return
        }

        setTimeout(() => router.push("/app/dashboard"), 100)
      } catch {
        setError("Email ou senha incorretos")
        setLoading(false)
      }
    } catch (err) {
      console.error("Login error:", err)
      setError("Erro ao fazer login. Tente novamente.")
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()
      const emailLower = email.toLowerCase().trim()

      // Buscar se existe credencial com este email
      const { data: credential } = await supabase
        .from("aluno_credentials")
        .select("id, auth_user_id, alunos(nome)")
        .eq("email", emailLower)
        .maybeSingle()

      if (credential) {
        // Se tem auth_user_id, usar reset de password do Supabase
        if (credential.auth_user_id) {
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(emailLower, {
            redirectTo: `${window.location.origin}/auth/reset-password`,
          })

          if (resetError) {
            setError("Erro ao enviar email de recuperação. Tente novamente.")
            setLoading(false)
            return
          }

          setSuccess("Email de recuperação de senha enviado! Verifique seu inbox.")
          setTimeout(() => {
            setMode("login")
            setEmail("")
          }, 3000)
          return
        } else {
          // Credencial legada - não tem suporte a reset de senha
          setError("Contate o administrador para resetar sua senha.")
          setLoading(false)
          return
        }
      }

      // Tentar encontrar como admin
      const { error: userError } = await supabase.auth.resetPasswordForEmail(emailLower, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })

      if (userError) {
        setError("Email não encontrado no sistema")
        setLoading(false)
        return
      }

      setSuccess("Email de recuperação de senha enviado! Verifique seu inbox.")
      setTimeout(() => {
        setMode("login")
        setEmail("")
      }, 3000)
    } catch (err) {
      console.error("Forgot password error:", err)
      setError("Erro ao processar solicitação. Tente novamente.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-primary/5 via-background to-background p-4">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary shadow-lg">
          <Music2Icon className="h-12 w-12 text-primary-foreground" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-primary">GEM</h1>
        <p className="mt-1 text-lg font-medium text-muted-foreground">GRUPO DE ENSINO MUSICAL</p>
      </div>

      <Card className="w-full max-w-md border-border/50 shadow-xl">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-xl text-foreground">
            {mode === "login" ? "Entrar no Sistema" : "Recuperar Senha"}
          </CardTitle>
          <CardDescription>
            {mode === "login" 
              ? "Digite seu login e senha para acessar" 
              : "Digite seu email para recuperar a senha"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive flex gap-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email-login">Email</Label>
                <Input
                  id="email-login"
                  type="email"
                  placeholder="seu.email@ccb.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password-login">Senha</Label>
                <div className="relative">
                  <Input
                    id="password-login"
                    type={showPassword ? "text" : "password"}
                    placeholder="Digite sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="h-12 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot-password")
                    setError(null)
                    setSuccess(null)
                  }}
                  className="text-sm text-primary hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>

              <Button type="submit" className="w-full h-12 text-base font-medium" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>
          )}

          {mode === "forgot-password" && (
            <>
              <Button
                type="button"
                onClick={() => {
                  setMode("login")
                  setError(null)
                  setSuccess(null)
                }}
                variant="outline"
                className="w-full mb-6"
              >
                Voltar ao Login
              </Button>

              <form onSubmit={handleForgotPassword} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive flex gap-2">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 flex gap-2">
                    <CheckCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>{success}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email-forgot">Email</Label>
                  <Input
                    id="email-forgot"
                    type="email"
                    placeholder="seu.email@ccb.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12"
                  />
                  <p className="text-xs text-muted-foreground">Enviaremos um link para recuperar sua senha</p>
                </div>

                <Button type="submit" className="w-full h-12 text-base font-medium" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    "Enviar Link de Recuperação"
                  )}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Sistema desenvolvido para Grupo de Ensino Musical
      </p>
    </div>
  )
}
