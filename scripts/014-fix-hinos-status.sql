-- Script para corrigir inconsistencias na tabela hinos

-- 1. Adicionar coluna 'tipo' para hino/coro
ALTER TABLE hinos ADD COLUMN IF NOT EXISTS tipo TEXT DEFAULT 'hino' CHECK (tipo IN ('hino', 'coro'));

-- 2. Atualizar constraint de status para incluir 'estudando' 
-- Primeiro, remover a constraint antiga
ALTER TABLE hinos DROP CONSTRAINT IF EXISTS hinos_status_check;

-- Criar nova constraint com os valores corretos
ALTER TABLE hinos ADD CONSTRAINT hinos_status_check 
  CHECK (status IN ('estudando', 'estudado', 'executado', 'apto'));

-- 3. Migrar dados existentes de 'estudado' para 'estudando'
UPDATE hinos SET status = 'estudando' WHERE status = 'estudado';

-- 4. Atualizar constraint para remover 'estudado' (agora apenas estudando, executado, apto)
ALTER TABLE hinos DROP CONSTRAINT IF EXISTS hinos_status_check;
ALTER TABLE hinos ADD CONSTRAINT hinos_status_check 
  CHECK (status IN ('estudando', 'executado', 'apto'));

-- 5. Garantir que a coluna categoria existe
ALTER TABLE hinos ADD COLUMN IF NOT EXISTS categoria TEXT CHECK (categoria IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6'));

-- 6. Garantir que a coluna registrado_por existe
ALTER TABLE hinos ADD COLUMN IF NOT EXISTS registrado_por TEXT DEFAULT 'instrutor';
