export type UserRole = 'admin' | 'instrutor'

export type AlunoStatus = 'candidato' | 'em_estudo' | 'gem' | 'oficializado'

export type FaseStatus = 'em_andamento' | 'visto' | 'avaliado'

export type AvaliacaoResultado = 'aprovado' | 'reforco' | 'reprovado'

export type LicaoStatus = 'estudado' | 'revisado' | 'concluido'

export type HinoStatus = 'estudando' | 'executado' | 'apto'

export type HinoTipo = 'hino' | 'coro'

export type HinoCategoria = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6'

export interface Aluno {
  id: string
  nome: string
  congregacao: string
  instrumento: string
  instrutor_id: string | null
  instrutor_nome: string | null
  foto_url: string | null
  data_inicio: string
  status: AlunoStatus
  inicio_gem: string | null
  inicio_ensaios: string | null
  reuniao_jovens: string | null
  culto_oficial: string | null
  data_oficializacao: string | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface Fase {
  id: string
  aluno_id: string
  fase: number
  pagina: string | null
  data: string | null
  status: FaseStatus
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface Avaliacao {
  id: string
  aluno_id: string
  fase: number
  resultado: AvaliacaoResultado
  data_avaliacao: string
  instrutor_avaliador_id: string | null
  observacao: string | null
  created_at: string
}

export interface Licao {
  id: string
  aluno_id: string
  metodo: string
  licao: number
  pagina: string | null
  data: string
  instrutor_id: string | null
  status: LicaoStatus
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface Hino {
  id: string
  aluno_id: string
  numero: number
  tipo: HinoTipo
  categoria: HinoCategoria | null
  status: HinoStatus
  data_conclusao: string | null
  observacoes: string | null
  created_at: string
  updated_at: string
}

export interface Instrutor {
  id: string
  nome: string
  email: string
  congregacao: string | null
  ativo: boolean
  created_at: string
}

export interface AlunoComDetalhes extends Aluno {
  fases: Fase[]
  avaliacoes: Avaliacao[]
  licoes: Licao[]
  hinos: Hino[]
  instrutor?: Instrutor | null
}

export interface DashboardStats {
  totalAlunos: number
  candidatos: number
  emEstudo: number
  gem: number
  oficializados: number
  alunosPorInstrumento: { instrumento: string; count: number }[]
  alunosPorCongregacao: { congregacao: string; count: number }[]
}

export const STATUS_LABELS: Record<AlunoStatus, string> = {
  candidato: 'Candidato',
  em_estudo: 'Em Estudo',
  gem: 'GEM',
  oficializado: 'Oficializado'
}

export const FASE_STATUS_LABELS: Record<FaseStatus, string> = {
  em_andamento: 'Em Andamento',
  visto: 'Visto',
  avaliado: 'Avaliado'
}

export const AVALIACAO_LABELS: Record<AvaliacaoResultado, string> = {
  aprovado: 'Aprovado',
  reforco: 'Reforço',
  reprovado: 'Reprovado'
}

export const HINO_STATUS_LABELS: Record<HinoStatus, string> = {
  estudando: 'Estudando',
  executado: 'Executado',
  apto: 'Apto'
}

export const HINO_TIPOS: HinoTipo[] = ['hino', 'coro']

export const HINO_TIPO_LABELS: Record<HinoTipo, string> = {
  hino: 'Hino',
  coro: 'Coro'
}

export const INSTRUMENTOS = [
  'Órgão',
  'Violino',
  'Viola',
  'Violoncelo',
  'Flauta',
  'Clarinete',
  'Oboé',
  'Fagote',
  'Trompete',
  'Trombone',
  'Trompa',
  'Tuba',
  'Saxofone',
] as const

export const HINO_CATEGORIAS: HinoCategoria[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']
