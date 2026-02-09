import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    console.error("[v0] Reset password error:", error)
    return NextResponse.redirect(
      new URL(`/login?error=Unable to reset password`, request.url)
    )
  }

  if (code) {
    const supabase = createClient()
    
    try {
      // Trocar código por sessão
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

      if (exchangeError) {
        throw exchangeError
      }

      // Redirecionar para página de reset de senha
      return NextResponse.redirect(new URL("/auth/update-password", request.url))
    } catch (err) {
      console.error("[v0] Token exchange error:", err)
      return NextResponse.redirect(
        new URL(`/login?error=Invalid or expired link`, request.url)
      )
    }
  }

  return NextResponse.redirect(new URL("/login?error=Invalid request", request.url))
}
