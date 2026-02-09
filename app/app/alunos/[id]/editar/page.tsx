import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { EditStudentForm } from "@/components/alunos/edit-student-form"
import { notFound } from "next/navigation"
import type { Aluno } from "@/lib/types"

interface PageProps {
  params: Promise<{ id: string }>
}

async function getAluno(id: string): Promise<Aluno | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("alunos")
    .select("*")
    .eq("id", id)
    .single()

  if (error || !data) {
    console.error("[v0] Error fetching aluno:", error)
    return null
  }

  return data as Aluno
}

export default async function EditarAlunoPage({ params }: PageProps) {
  const { id } = await params
  const aluno = await getAluno(id)

  if (!aluno) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Editar Aluno</h1>
          <p className="text-muted-foreground">Atualize os dados do aluno {aluno.nome}</p>
        </div>

        <EditStudentForm aluno={aluno} />
      </main>
    </div>
  )
}
