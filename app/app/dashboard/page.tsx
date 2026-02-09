import { createClient } from "@/lib/supabase/server"
import { Header } from "@/components/dashboard/header"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentStudents } from "@/components/dashboard/recent-students"
import { Charts } from "@/components/dashboard/charts"
import { StudentRanking } from "@/components/dashboard/student-ranking"
import type { DashboardStats, Aluno, Fase, Hino } from "@/lib/types"

async function getDashboardData() {
  const supabase = await createClient()

  // Fetch all students with their phases and hymns
  const { data: alunos, error: alunosError } = await supabase
    .from("alunos")
    .select("*, fases(*), hinos(*)")
    .order("created_at", { ascending: false })

  if (alunosError) {
    console.error("[v0] Error fetching alunos:", alunosError)
    return { stats: null, recentAlunos: [], rankedAlunos: [] }
  }

  const alunosList = (alunos || []) as (Aluno & { fases: Fase[]; hinos: Hino[] })[]

  // Calculate stats
  const stats: DashboardStats = {
    totalAlunos: alunosList.length,
    candidatos: alunosList.filter((a) => a.status === "candidato").length,
    emEstudo: alunosList.filter((a) => a.status === "em_estudo").length,
    gem: alunosList.filter((a) => a.status === "gem").length,
    oficializados: alunosList.filter((a) => a.status === "oficializado").length,
    alunosPorInstrumento: [],
    alunosPorCongregacao: [],
  }

  // Group by instrument
  const instrumentMap = new Map<string, number>()
  alunosList.forEach((a) => {
    instrumentMap.set(a.instrumento, (instrumentMap.get(a.instrumento) || 0) + 1)
  })
  stats.alunosPorInstrumento = Array.from(instrumentMap.entries())
    .map(([instrumento, count]) => ({ instrumento, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Group by congregation
  const congregacaoMap = new Map<string, number>()
  alunosList.forEach((a) => {
    congregacaoMap.set(a.congregacao, (congregacaoMap.get(a.congregacao) || 0) + 1)
  })
  stats.alunosPorCongregacao = Array.from(congregacaoMap.entries())
    .map(([congregacao, count]) => ({ congregacao, count }))
    .sort((a, b) => b.count - a.count)

  // Calculate ranking based on completed phases and approved hymns
  const rankedAlunos = alunosList
    .map((a) => {
      const fasesConcluidas = a.fases.filter((f) => f.status === "avaliado").length
      const hinosAptos = a.hinos.filter((h) => h.status === "apto").length
      // Score: phases are worth more than hymns
      const score = fasesConcluidas * 10 + hinosAptos
      return {
        id: a.id,
        nome: a.nome,
        foto_url: a.foto_url,
        instrumento: a.instrumento,
        congregacao: a.congregacao,
        fases_concluidas: fasesConcluidas,
        hinos_aptos: hinosAptos,
        score,
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)

  return { stats, recentAlunos: alunosList.slice(0, 5), rankedAlunos }
}

export default async function DashboardPage() {
  const { stats, recentAlunos, rankedAlunos } = await getDashboardData()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Visao geral do sistema de ensino musical</p>
        </div>

        {stats ? (
          <div className="space-y-8">
            <StatsCards stats={stats} />
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <Charts stats={stats} />
              </div>
              <div>
                <RecentStudents alunos={recentAlunos} />
              </div>
            </div>
            
            {/* Student Ranking */}
            <StudentRanking alunos={rankedAlunos} />
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">Erro ao carregar dados do dashboard</p>
          </div>
        )}
      </main>
    </div>
  )
}
