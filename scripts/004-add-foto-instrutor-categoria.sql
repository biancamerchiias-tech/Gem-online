-- Adicionar campo de foto e instrutor_nome na tabela de alunos
ALTER TABLE alunos ADD COLUMN IF NOT EXISTS foto_url TEXT;
ALTER TABLE alunos ADD COLUMN IF NOT EXISTS instrutor_nome TEXT;

-- Adicionar campo de categoria na tabela de hinos (C1-C6)
ALTER TABLE hinos ADD COLUMN IF NOT EXISTS categoria TEXT CHECK (categoria IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6'));
