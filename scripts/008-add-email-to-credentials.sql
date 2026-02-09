-- Add email column to aluno_credentials for login format
-- Format: nome-sobrenome.gem@ccb.com

DO $$ 
BEGIN
  -- Add email column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'aluno_credentials' AND column_name = 'email') THEN
    ALTER TABLE aluno_credentials ADD COLUMN email TEXT UNIQUE;
  END IF;
END $$;

-- Create index for email lookups
CREATE INDEX IF NOT EXISTS idx_aluno_credentials_email ON aluno_credentials(email);
