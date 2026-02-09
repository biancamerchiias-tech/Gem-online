"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { AlunoStatus, FaseStatus, HinoStatus, HinoTipo, AvaliacaoResultado } from "@/lib/types"

interface CreateAlunoData {
  nome: string
  congregacao: string
  instrumento: string
  instrutor_nome?: string | null
  foto_url?: string | null
  status: AlunoStatus
  data_inicio: string
  observacoes: string | null
}

export async function createAluno(data: CreateAlunoData) {
  const supabase = await createClient()

  const { data: aluno, error } = await supabase
    .from("alunos")
    .insert([data])
    .select()
    .single()

  if (error) {
    console.error("[v0] Error creating aluno:", error)
    return { error: error.message }
  }

  revalidatePath("/app/alunos")
  revalidatePath("/")

  return { data: aluno }
}

interface UpdateAlunoData extends Partial<CreateAlunoData> {
  id: string
  instrutor_nome?: string | null
  foto_url?: string | null
  inicio_gem?: string | null
  inicio_ensaios?: string | null
  reuniao_jovens?: string | null
  culto_oficial?: string | null
  data_oficializacao?: string | null
}

export async function updateAluno(data: UpdateAlunoData) {
  const supabase = await createClient()
  const { id, ...updateData } = data

  const { data: aluno, error } = await supabase
    .from("alunos")
    .update(updateData)
    .eq("id", id)
    .select()
    .single()

  if (error) {
    console.error("[v0] Error updating aluno:", error)
    return { error: error.message }
  }

  revalidatePath("/app/alunos")
  revalidatePath(`/app/alunos/${id}`)
  revalidatePath("/")

  return { data: aluno }
}

export async function deleteAluno(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from("alunos").delete().eq("id", id)

  if (error) {
    console.error("[v0] Error deleting aluno:", error)
    return { error: error.message }
  }

  revalidatePath("/app/alunos")
  revalidatePath("/")

  return { success: true }
}

interface CreateFaseData {
  aluno_id: string
  fase: number
  pagina?: string
  data?: string
  status?: FaseStatus
  observacoes?: string
}

export async function createOrUpdateFase(data: CreateFaseData) {
  const supabase = await createClient()

  // Check if phase exists
  const { data: existing } = await supabase
    .from("fases")
    .select("id")
    .eq("aluno_id", data.aluno_id)
    .eq("fase", data.fase)
    .single()

  let result
  if (existing) {
    result = await supabase
      .from("fases")
      .update({
        pagina: data.pagina,
        data: data.data,
        status: data.status,
        observacoes: data.observacoes,
      })
      .eq("id", existing.id)
      .select()
      .single()
  } else {
    result = await supabase
      .from("fases")
      .insert([data])
      .select()
      .single()
  }

  if (result.error) {
    console.error("[v0] Error creating/updating fase:", result.error)
    return { error: result.error.message }
  }

  revalidatePath(`/app/alunos/${data.aluno_id}`)
  revalidatePath("/app/fases")

  return { data: result.data }
}

interface CreateAvaliacaoData {
  aluno_id: string
  fase: number
  resultado: AvaliacaoResultado
  data_avaliacao?: string
  observacao?: string
}

export async function createAvaliacao(data: CreateAvaliacaoData) {
  const supabase = await createClient()

  const { data: avaliacao, error } = await supabase
    .from("avaliacoes")
    .upsert([{
      ...data,
      data_avaliacao: data.data_avaliacao || new Date().toISOString().split("T")[0],
    }], { onConflict: "aluno_id,fase" })
    .select()
    .single()

  if (error) {
    console.error("[v0] Error creating avaliacao:", error)
    return { error: error.message }
  }

  // Update fase status to avaliado
  await supabase
    .from("fases")
    .update({ status: "avaliado" })
    .eq("aluno_id", data.aluno_id)
    .eq("fase", data.fase)

  revalidatePath(`/app/alunos/${data.aluno_id}`)
  revalidatePath("/app/fases")

  return { data: avaliacao }
}

interface CreateHinoData {
  aluno_id: string
  numero: number
  tipo?: HinoTipo
  categoria?: string | null
  status?: HinoStatus
  data_conclusao?: string | null
  observacoes?: string
}

export async function createOrUpdateHino(data: CreateHinoData) {
  const supabase = await createClient()

  const { data: hino, error } = await supabase
    .from("hinos")
    .upsert([{
      ...data,
      status: data.status || "estudado",
    }], { onConflict: "aluno_id,numero" })
    .select()
    .single()

  if (error) {
    console.error("[v0] Error creating/updating hino:", error)
    return { error: error.message }
  }

  revalidatePath(`/app/alunos/${data.aluno_id}`)
  revalidatePath("/app/hinos")

  return { data: hino }
}

export async function deleteHino(aluno_id: string, numero: number) {
  const supabase = await createClient()

  const { error } = await supabase
    .from("hinos")
    .delete()
    .eq("aluno_id", aluno_id)
    .eq("numero", numero)

  if (error) {
    console.error("[v0] Error deleting hino:", error)
    return { error: error.message }
  }

  revalidatePath(`/app/alunos/${aluno_id}`)
  revalidatePath("/app/hinos")

  return { success: true }
}
