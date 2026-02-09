import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { PhasesOverview } from "@/components/fases/phases-overview"
import type { Aluno, Fase, Avaliacao } from "@/lib/types"

interface AlunoWithProgress extends Aluno {
  fases: Fase[]
  avaliacoes: Avaliacao[]
}

async function getAlunosWithPhases(): Promise<AlunoWithProgress[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("alunos")
    .select(`
      *,
      fases(*),
      avaliacoes(*)
    `)
    .order("nome", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching alunos with phases:", error)
    return []
  }

  return (data || []) as AlunoWithProgress[]
}

export default async function FasesPage() {
  const alunos = await getAlunosWithPhases()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Fases do MSA</h1>
          <p className="text-muted-foreground">Visao geral do progresso dos alunos nas fases do Metodo Simplificado de Aprendizagem</p>
        </div>

        <PhasesOverview alunos={alunos} />
      </main>
    </div>
  )
}
