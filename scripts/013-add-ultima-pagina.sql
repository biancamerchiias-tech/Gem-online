-- Adicionar campo para salvar a ultima pagina visitada pelo aluno
ALTER TABLE aluno_credentials ADD COLUMN IF NOT EXISTS ultima_pagina INTEGER DEFAULT NULL;
ALTER TABLE aluno_credentials ADD COLUMN IF NOT EXISTS ultima_fase INTEGER DEFAULT NULL;
