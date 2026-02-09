import { Users, GraduationCap, Music, Award } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { DashboardStats } from "@/lib/types"

interface StatsCardsProps {
  stats: DashboardStats
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total de Alunos",
      value: stats.totalAlunos,
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Candidatos",
      value: stats.candidatos,
      icon: Users,
      color: "bg-chart-3/10 text-chart-3",
    },
    {
      title: "Em Estudo",
      value: stats.emEstudo,
      icon: GraduationCap,
      color: "bg-chart-5/10 text-chart-5",
    },
    {
      title: "GEM",
      value: stats.gem,
      icon: Music,
      color: "bg-accent/10 text-accent",
    },
    {
      title: "Oficializados",
      value: stats.oficializados,
      icon: Award,
      color: "bg-success/10 text-success",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.title} className="border-border">
          <CardContent className="flex items-center gap-4 p-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.color}`}>
              <card.icon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{card.title}</p>
              <p className="text-2xl font-bold text-foreground">{card.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
