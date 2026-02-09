import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")
  const error_description = searchParams.get("error_description")

  if (error) {
    console.error("[v0] Auth error:", error, error_description)
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(error_description || error)}`, request.url)
    )
  }

  if (code) {
    const supabase = createClient()
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error("[v0] Exchange error:", exchangeError)
      return NextResponse.redirect(new URL("/login?error=Email não confirmado", request.url))
    }

    // Obter usuário autenticado
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      // Verificar se existe credencial de aluno
      const { data: credential } = await supabase
        .from("aluno_credentials")
        .select("aluno_id")
        .eq("auth_user_id", user.id)
        .maybeSingle()

      if (credential) {
        // É um aluno - atualizar status de email confirmado
        await supabase
          .from("aluno_credentials")
          .update({ email_confirmado: true })
          .eq("auth_user_id", user.id)

        // Redirecionar para login
        const response = NextResponse.redirect(new URL("/login?success=Email confirmado! Faça login agora.", request.url))
        return response
      }

      // É um admin/instrutor - redirecionar para login
      return NextResponse.redirect(new URL("/login?success=Email confirmado! Faça login agora.", request.url))
    }
  }

  return NextResponse.redirect(new URL("/login?error=Erro na autenticação", request.url))
}
