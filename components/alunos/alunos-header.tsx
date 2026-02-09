"use client"

import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { AdminOnly } from "@/components/ui/admin-only"

export function AlunosHeader() {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Alunos</h1>
        <p className="text-muted-foreground">Gerencie os alunos do programa de ensino musical</p>
      </div>
      <AdminOnly>
        <Link href="/app/alunos/novo">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Aluno
          </Button>
        </Link>
      </AdminOnly>
    </div>
  )
}
