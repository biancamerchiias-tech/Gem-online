import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { StudentProfile } from "@/components/alunos/student-profile"
import { PhaseTimeline } from "@/components/alunos/phase-timeline"
import { HymnProgress } from "@/components/alunos/hymn-progress"
import { notFound } from "next/navigation"
import type { AlunoComDetalhes } from "@/lib/types"

interface PageProps {
  params: Promise<{ id: string }>
}

async function getAluno(id: string): Promise<AlunoComDetalhes | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("alunos")
    .select(`
      *,
      fases(*),
      avaliacoes(*),
      licoes(*),
      hinos(*)
    `)
    .eq("id", id)
    .single()

  if (error || !data) {
    console.error("[v0] Error fetching aluno:", error)
    return null
  }

  return data as AlunoComDetalhes
}

export default async function AlunoDetailPage({ params }: PageProps) {
  const { id } = await params
  const aluno = await getAluno(id)

  if (!aluno) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <StudentProfile aluno={aluno} />

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <PhaseTimeline aluno={aluno} />
          <HymnProgress aluno={aluno} />
        </div>
      </main>
    </div>
  )
}
