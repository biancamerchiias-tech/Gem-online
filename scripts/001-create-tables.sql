-- GEM - Gestão de Ensino Musical
-- Database Schema

-- Tabela de Instrutores (vinculada ao auth.users)
CREATE TABLE instrutores (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  congregacao TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE instrutores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Instrutores podem ver todos os instrutores" ON instrutores FOR SELECT TO authenticated USING (true);
CREATE POLICY "Instrutores podem atualizar seus próprios dados" ON instrutores FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Tabela de Alunos
CREATE TABLE alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  congregacao TEXT NOT NULL,
  instrumento TEXT NOT NULL,
  instrutor_id UUID REFERENCES instrutores(id),
  data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'candidato' CHECK (status IN ('candidato', 'em_estudo', 'gem', 'oficializado')),
  inicio_gem DATE,
  inicio_ensaios DATE,
  reuniao_jovens DATE,
  culto_oficial DATE,
  data_oficializacao DATE,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários autenticados podem ver todos os alunos" ON alunos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem criar alunos" ON alunos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuários autenticados podem atualizar alunos" ON alunos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem deletar alunos" ON alunos FOR DELETE TO authenticated USING (true);

-- Tabela de Fases do MSA (Método Simplificado de Aprendizagem)
CREATE TABLE fases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  fase INTEGER NOT NULL CHECK (fase >= 1 AND fase <= 16),
  pagina TEXT,
  data DATE,
  status TEXT NOT NULL DEFAULT 'em_andamento' CHECK (status IN ('em_andamento', 'visto', 'avaliado')),
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, fase)
);

ALTER TABLE fases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários autenticados podem ver todas as fases" ON fases FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem criar fases" ON fases FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuários autenticados podem atualizar fases" ON fases FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem deletar fases" ON fases FOR DELETE TO authenticated USING (true);

-- Tabela de Avaliações por Fase
CREATE TABLE avaliacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  fase INTEGER NOT NULL CHECK (fase >= 1 AND fase <= 16),
  resultado TEXT NOT NULL CHECK (resultado IN ('aprovado', 'reforco', 'reprovado')),
  data_avaliacao DATE NOT NULL DEFAULT CURRENT_DATE,
  instrutor_avaliador_id UUID REFERENCES instrutores(id),
  observacao TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, fase)
);

ALTER TABLE avaliacoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários autenticados podem ver todas as avaliações" ON avaliacoes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem criar avaliações" ON avaliacoes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuários autenticados podem atualizar avaliações" ON avaliacoes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem deletar avaliações" ON avaliacoes FOR DELETE TO authenticated USING (true);

-- Tabela de Lições do Método
CREATE TABLE licoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  metodo TEXT NOT NULL,
  licao INTEGER NOT NULL,
  pagina TEXT,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  instrutor_id UUID REFERENCES instrutores(id),
  status TEXT NOT NULL DEFAULT 'estudado' CHECK (status IN ('estudado', 'revisado', 'concluido')),
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE licoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários autenticados podem ver todas as lições" ON licoes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem criar lições" ON licoes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuários autenticados podem atualizar lições" ON licoes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem deletar lições" ON licoes FOR DELETE TO authenticated USING (true);

-- Tabela de Controle de Hinos
CREATE TABLE hinos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  numero INTEGER NOT NULL CHECK (numero >= 1 AND numero <= 480),
  status TEXT NOT NULL DEFAULT 'estudado' CHECK (status IN ('estudado', 'executado', 'apto')),
  data_conclusao DATE,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(aluno_id, numero)
);

ALTER TABLE hinos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários autenticados podem ver todos os hinos" ON hinos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem criar hinos" ON hinos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Usuários autenticados podem atualizar hinos" ON hinos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Usuários autenticados podem deletar hinos" ON hinos FOR DELETE TO authenticated USING (true);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER update_alunos_updated_at
  BEFORE UPDATE ON alunos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fases_updated_at
  BEFORE UPDATE ON fases
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_licoes_updated_at
  BEFORE UPDATE ON licoes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hinos_updated_at
  BEFORE UPDATE ON hinos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
