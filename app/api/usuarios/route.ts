import { createClient } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"

// Create admin client with service role key
function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

// GET - List all users (admin/instrutor + alunos com credenciais)
export async function GET() {
  try {
    const supabaseAdmin = getAdminClient()
    
    // Fetch admin/instrutor users from profiles
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })

    if (profilesError) {
      return NextResponse.json({ error: profilesError.message }, { status: 500 })
    }

    // Fetch alunos with credentials
    const { data: alunoCredentials, error: credError } = await supabaseAdmin
      .from("aluno_credentials")
      .select("*, alunos(id, nome, foto_url)")
      .order("created_at", { ascending: false })

    if (credError) {
      return NextResponse.json({ error: credError.message }, { status: 500 })
    }

    // Transform aluno credentials to user format
    const alunoUsers = (alunoCredentials || []).map((cred: any) => ({
      id: cred.aluno_id,
      email: cred.email,
      nome: cred.alunos?.nome || "Aluno",
      role: "aluno",
      created_at: cred.created_at,
      aluno_id: cred.aluno_id,
    }))

    // Combine both user types
    const allUsers = [...(profiles || []), ...alunoUsers]

    return NextResponse.json({ users: allUsers })
  } catch (err) {
    console.error("[v0] Error fetching users:", err)
    return NextResponse.json({ error: "Erro ao buscar usuarios" }, { status: 500 })
  }
}

// Generate access code for student
function generateAccessCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'GEM-'
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// POST - Create new user
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, full_name, role, aluno_id } = body

    const supabaseAdmin = getAdminClient()

    // Handle student credential creation
    if (role === "aluno" && aluno_id) {
      if (!password || password.length < 4) {
        return NextResponse.json({ error: "Senha deve ter pelo menos 4 caracteres" }, { status: 400 })
      }

      // Check if aluno exists
      const { data: aluno } = await supabaseAdmin
        .from("alunos")
        .select("id, nome")
        .eq("id", aluno_id)
        .single()

      if (!aluno) {
        return NextResponse.json({ error: "Aluno nao encontrado" }, { status: 404 })
      }

      // Generate email from aluno name
      const alunoEmail = `${aluno.nome.toLowerCase().replace(/\s+/g, "-")}.gem@ccb.com`

      // Check if credentials already exist
      const { data: existing } = await supabaseAdmin
        .from("aluno_credentials")
        .select("id, email")
        .eq("aluno_id", aluno_id)
        .maybeSingle()

      // Upsert credentials with email
      const { error: credError } = await supabaseAdmin
        .from("aluno_credentials")
        .upsert({
          aluno_id,
          email: alunoEmail,
          codigo_acesso: generateAccessCode(),
          senha: password,
          xp_total: existing ? undefined : 0,
          nivel: existing ? undefined : 1,
          sequencia_dias: existing ? undefined : 0,
        }, { onConflict: 'aluno_id' })

      if (credError) {
        return NextResponse.json({ error: "Erro ao criar credenciais do aluno" }, { status: 500 })
      }

      return NextResponse.json({ 
        success: true,
        codigo: alunoEmail,
        aluno_nome: aluno.nome,
      })
    }

    // Handle admin/instrutor creation
    if (!email || !password || !full_name) {
      return NextResponse.json({ error: "Dados incompletos" }, { status: 400 })
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
    const existingUser = existingUsers?.users?.find((u) => u.email === email)

    if (existingUser) {
      return NextResponse.json({ error: "Usuario ja existe com este email" }, { status: 400 })
    }

    // Create user in Supabase Auth
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name,
        role: role || "instrutor",
      },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Create or update profile
    const { error: profileError } = await supabaseAdmin.from("profiles").upsert({
      id: data.user.id,
      email,
      role: role || "instrutor",
      nome: full_name,
    }, { onConflict: 'id' })

    if (profileError) {
      // Rollback: delete the auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(data.user.id)
      return NextResponse.json({ error: "Erro ao criar perfil do usuario" }, { status: 500 })
    }

    return NextResponse.json({ 
      user: { 
        id: data.user.id, 
        email, 
        full_name, 
        role: role || "instrutor" 
      } 
    })
  } catch (err) {
    return NextResponse.json({ error: "Erro ao criar usuario" }, { status: 500 })
  }
}

// DELETE - Delete user (admin/instrutor or aluno)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")

    if (!userId) {
      return NextResponse.json({ error: "ID do usuario nao fornecido" }, { status: 400 })
    }

    const supabaseAdmin = getAdminClient()

    // Check if it's an aluno (try to delete from aluno_credentials)
    const { data: alunoCredential } = await supabaseAdmin
      .from("aluno_credentials")
      .select("id")
      .eq("aluno_id", userId)
      .maybeSingle()

    if (alunoCredential) {
      // Delete only aluno credentials - do NOT try to delete from auth
      const { error } = await supabaseAdmin
        .from("aluno_credentials")
        .delete()
        .eq("aluno_id", userId)

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ success: true })
    }

    // For admin/instrutor users: delete from profiles first
    await supabaseAdmin.from("profiles").delete().eq("id", userId)

    // Then delete from auth
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[v0] Error deleting user:", err)
    return NextResponse.json({ error: "Erro ao excluir usuario" }, { status: 500 })
  }
}
