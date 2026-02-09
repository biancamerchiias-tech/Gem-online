import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

export async function POST() {
  // Create admin client with service role key
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )

  const users = [
    {
      email: "adm.gem@ccb.com",
      password: "123456",
      role: "admin",
      full_name: "Administrador GEM",
    },
    {
      email: "instrutor@ccb.com",
      password: "123456",
      role: "instrutor",
      full_name: "Instrutor GEM",
    },
  ]

  const results = []

  for (const user of users) {
    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers()
    const existingUser = existingUsers?.users?.find((u) => u.email === user.email)

    if (existingUser) {
      results.push({ email: user.email, status: "already_exists" })
      continue
    }

    // Create user
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: {
        full_name: user.full_name,
        role: user.role,
      },
    })

    if (error) {
      results.push({ email: user.email, status: "error", error: error.message })
    } else {
      // Update profile
      await supabaseAdmin.from("profiles").upsert({
        id: data.user.id,
        email: user.email,
        role: user.role,
        nome: user.full_name,
      })
      results.push({ email: user.email, status: "created" })
    }
  }

  return NextResponse.json({ results })
}
