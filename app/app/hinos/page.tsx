import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { HymnsOverview } from "@/components/hinos/hymns-overview"
import type { Aluno, Hino } from "@/lib/types"

interface AlunoWithHinos extends Aluno {
  hinos: Hino[]
}

async function getAlunosWithHinos(): Promise<AlunoWithHinos[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("alunos")
    .select(`
      *,
      hinos(*)
    `)
    .order("nome", { ascending: true })

  if (error) {
    console.error("[v0] Error fetching alunos with hinos:", error)
    return []
  }

  return (data || []) as AlunoWithHinos[]
}

export default async function HinosPage() {
  const alunos = await getAlunosWithHinos()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Controle de Hinos</h1>
          <p className="text-muted-foreground">Visao geral do progresso dos alunos nos hinos do hinario</p>
        </div>

        <HymnsOverview alunos={alunos} />
      </main>
    </div>
  )
}
