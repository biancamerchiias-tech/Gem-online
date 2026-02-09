-- Script para criar tabelas de gamificação para área do aluno

-- Tabela de credenciais de alunos (login separado)
CREATE TABLE IF NOT EXISTS aluno_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL UNIQUE REFERENCES alunos(id) ON DELETE CASCADE,
  codigo_acesso TEXT UNIQUE NOT NULL,
  senha TEXT NOT NULL,
  ultimo_acesso TIMESTAMP WITH TIME ZONE,
  sequencia_dias INTEGER DEFAULT 0,
  ultimo_estudo DATE,
  xp_total INTEGER DEFAULT 0,
  nivel INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de conquistas/badges
CREATE TABLE IF NOT EXISTS conquistas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT UNIQUE NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  icone TEXT NOT NULL,
  cor TEXT DEFAULT '#FFD700',
  xp_recompensa INTEGER DEFAULT 50,
  categoria TEXT DEFAULT 'geral',
  requisito_tipo TEXT NOT NULL, -- 'fases', 'hinos', 'streak', 'xp', 'licoes'
  requisito_valor INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de conquistas desbloqueadas por alunos
CREATE TABLE IF NOT EXISTS aluno_conquistas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  conquista_id UUID NOT NULL REFERENCES conquistas(id) ON DELETE CASCADE,
  desbloqueada_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(aluno_id, conquista_id)
);

-- Tabela de atividades/log de estudo
CREATE TABLE IF NOT EXISTS atividades_estudo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES alunos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL, -- 'fase_concluida', 'hino_estudado', 'licao_praticada', 'login', 'conquista'
  descricao TEXT,
  xp_ganho INTEGER DEFAULT 0,
  data_atividade TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE aluno_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE conquistas ENABLE ROW LEVEL SECURITY;
ALTER TABLE aluno_conquistas ENABLE ROW LEVEL SECURITY;
ALTER TABLE atividades_estudo ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para aluno_credentials
CREATE POLICY "Acesso publico para leitura de credentials" ON aluno_credentials FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de credentials" ON aluno_credentials FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de credentials" ON aluno_credentials FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de credentials" ON aluno_credentials FOR DELETE USING (true);

-- Políticas RLS para conquistas
CREATE POLICY "Acesso publico para leitura de conquistas" ON conquistas FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de conquistas" ON conquistas FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de conquistas" ON conquistas FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de conquistas" ON conquistas FOR DELETE USING (true);

-- Políticas RLS para aluno_conquistas
CREATE POLICY "Acesso publico para leitura de aluno_conquistas" ON aluno_conquistas FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de aluno_conquistas" ON aluno_conquistas FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de aluno_conquistas" ON aluno_conquistas FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de aluno_conquistas" ON aluno_conquistas FOR DELETE USING (true);

-- Políticas RLS para atividades_estudo
CREATE POLICY "Acesso publico para leitura de atividades" ON atividades_estudo FOR SELECT USING (true);
CREATE POLICY "Acesso publico para criacao de atividades" ON atividades_estudo FOR INSERT WITH CHECK (true);
CREATE POLICY "Acesso publico para atualizacao de atividades" ON atividades_estudo FOR UPDATE USING (true);
CREATE POLICY "Acesso publico para exclusao de atividades" ON atividades_estudo FOR DELETE USING (true);

-- Inserir conquistas padrão
INSERT INTO conquistas (codigo, nome, descricao, icone, cor, xp_recompensa, categoria, requisito_tipo, requisito_valor) VALUES
-- Conquistas de Fases
('primeira_fase', 'Primeira Nota', 'Complete sua primeira fase do MSA', 'music', '#22C55E', 100, 'fases', 'fases', 1),
('metade_fases', 'Meio do Caminho', 'Complete 4 fases do MSA', 'target', '#3B82F6', 250, 'fases', 'fases', 4),
('todas_fases', 'Mestre do MSA', 'Complete todas as 8 fases do MSA', 'trophy', '#FFD700', 500, 'fases', 'fases', 8),

-- Conquistas de Hinos
('primeiro_hino', 'Primeiro Hino', 'Aprenda seu primeiro hino', 'book-open', '#8B5CF6', 75, 'hinos', 'hinos', 1),
('cinco_hinos', 'Hinario Iniciante', 'Aprenda 5 hinos', 'music-2', '#EC4899', 200, 'hinos', 'hinos', 5),
('dez_hinos', 'Hinario Avancado', 'Aprenda 10 hinos', 'music-3', '#F59E0B', 400, 'hinos', 'hinos', 10),
('vinte_hinos', 'Mestre dos Hinos', 'Aprenda 20 hinos', 'crown', '#FFD700', 750, 'hinos', 'hinos', 20),

-- Conquistas de Streak
('streak_3', 'Dedicado', 'Estude por 3 dias consecutivos', 'flame', '#F97316', 50, 'streak', 'streak', 3),
('streak_7', 'Semana Perfeita', 'Estude por 7 dias consecutivos', 'zap', '#EF4444', 150, 'streak', 'streak', 7),
('streak_30', 'Mes de Fogo', 'Estude por 30 dias consecutivos', 'star', '#FFD700', 500, 'streak', 'streak', 30),

-- Conquistas de XP
('xp_500', 'Aprendiz', 'Acumule 500 XP', 'sparkles', '#06B6D4', 100, 'xp', 'xp', 500),
('xp_1000', 'Estudante', 'Acumule 1000 XP', 'gem', '#8B5CF6', 200, 'xp', 'xp', 1000),
('xp_5000', 'Veterano', 'Acumule 5000 XP', 'diamond', '#FFD700', 500, 'xp', 'xp', 5000),

-- Conquistas de Licoes
('dez_licoes', 'Praticante', 'Complete 10 licoes', 'pencil', '#10B981', 100, 'licoes', 'licoes', 10),
('cinquenta_licoes', 'Estudioso', 'Complete 50 licoes', 'book', '#3B82F6', 300, 'licoes', 'licoes', 50),
('cem_licoes', 'Mestre das Licoes', 'Complete 100 licoes', 'graduation-cap', '#FFD700', 600, 'licoes', 'licoes', 100)
ON CONFLICT (codigo) DO NOTHING;
