"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts"
import type { DashboardStats } from "@/lib/types"

interface ChartsProps {
  stats: DashboardStats
}

const COLORS = [
  "oklch(0.45 0.18 250)",  // primary blue
  "oklch(0.55 0.15 145)",  // accent green
  "oklch(0.65 0.18 45)",   // chart-3 orange
  "oklch(0.55 0.15 320)",  // chart-4 pink
  "oklch(0.50 0.12 200)",  // chart-5 teal
]

export function Charts({ stats }: ChartsProps) {
  const statusData = [
    { name: "Candidatos", value: stats.candidatos },
    { name: "Em Estudo", value: stats.emEstudo },
    { name: "GEM", value: stats.gem },
    { name: "Oficializados", value: stats.oficializados },
  ].filter(d => d.value > 0)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Status Distribution */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Distribuicao por Status</CardTitle>
        </CardHeader>
        <CardContent>
          {statusData.length > 0 ? (
            <div className="flex items-center gap-8">
              <div className="h-[200px] w-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2">
                {statusData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-sm text-muted-foreground">{item.name}</span>
                    <span className="ml-auto font-medium text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              Nenhum dado disponivel
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instruments Distribution */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Alunos por Instrumento</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.alunosPorInstrumento.length > 0 ? (
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.alunosPorInstrumento}
                  layout="vertical"
                  margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="instrumento"
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tick={{ fill: "oklch(0.45 0.02 250)", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: "oklch(0.95 0.01 250)" }}
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "1px solid oklch(0.90 0.01 250)",
                      borderRadius: "0.5rem",
                    }}
                    formatter={(value: number) => [value, "Alunos"]}
                  />
                  <Bar dataKey="count" fill="oklch(0.45 0.18 250)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
              Nenhum dado disponivel
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
