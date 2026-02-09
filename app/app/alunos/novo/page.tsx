import { Header } from "@/components/dashboard/header"
import { StudentForm } from "@/components/alunos/student-form"

export default function NovoAlunoPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Novo Aluno</h1>
          <p className="text-muted-foreground">Preencha os dados para cadastrar um novo aluno</p>
        </div>

        <StudentForm />
      </main>
    </div>
  )
}
