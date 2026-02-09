import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { StudentsList } from "@/components/alunos/students-list"
import { AlunosHeader } from "@/components/alunos/alunos-header"
import type { Aluno, Fase } from "@/lib/types"

async function getAlunos() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("alunos")
    .select("*, fases(*)")
    .order("nome", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching alunos:", error)
    return []
  }

  return (data || []) as (Aluno & { fases: Fase[] })[]
}

export default async function AlunosPage() {
  const alunos = await getAlunos()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <AlunosHeader />
        <StudentsList alunos={alunos} />
      </main>
    </div>
  )
}
