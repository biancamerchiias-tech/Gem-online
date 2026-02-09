-- Atualizar configuração de email confirmado na tabela aluno_credentials
-- Adicionar coluna email_confirmado para rastrear confirmação de email

ALTER TABLE aluno_credentials 
ADD COLUMN IF NOT EXISTS email_confirmado BOOLEAN DEFAULT FALSE;

ALTER TABLE aluno_credentials 
ADD COLUMN IF NOT EXISTS confirmado_em TIMESTAMP WITH TIME ZONE;

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_aluno_credentials_email_confirmado 
ON aluno_credentials(email_confirmado);

-- Adicionar comentários
COMMENT ON COLUMN aluno_credentials.email_confirmado IS 'Indica se o email foi confirmado pelo aluno';
COMMENT ON COLUMN aluno_credentials.confirmado_em IS 'Data e hora da confirmação do email';
