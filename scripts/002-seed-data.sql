-- Seed data for GEM - Gestão de Ensino Musical
-- Dados de demonstração

-- Inserir alunos de exemplo
INSERT INTO alunos (nome, congregacao, instrumento, data_inicio, status, observacoes) VALUES
('Carlos Mendes', 'São Paulo - Centro', 'Órgão', '2024-01-15', 'em_estudo', 'Aluno dedicado, bom progresso'),
('Fernanda Lima', 'São Paulo - Norte', 'Violino', '2024-02-01', 'em_estudo', 'Excelente leitura musical'),
('Roberto Alves', 'São Paulo - Sul', 'Clarinete', '2023-06-10', 'gem', 'Já participa do GEM'),
('Juliana Rocha', 'São Paulo - Leste', 'Flauta', '2022-03-20', 'oficializado', 'Oficializada em 2024'),
('Lucas Ferreira', 'São Paulo - Oeste', 'Órgão', '2024-06-01', 'candidato', 'Iniciando os estudos'),
('Ana Paula Santos', 'Campinas', 'Violino', '2023-09-15', 'em_estudo', 'Boa evolução técnica'),
('Pedro Henrique', 'Santos', 'Trompete', '2024-03-10', 'em_estudo', 'Entusiasta'),
('Mariana Costa', 'Ribeirão Preto', 'Flauta', '2023-11-01', 'gem', 'Participando dos ensaios');

-- Atualizar datas para alunos com status avançado
UPDATE alunos SET inicio_gem = '2024-01-01', inicio_ensaios = '2024-03-01' WHERE nome = 'Roberto Alves';
UPDATE alunos SET inicio_gem = '2023-06-01', inicio_ensaios = '2023-09-01', reuniao_jovens = '2023-11-15', culto_oficial = '2024-01-20', data_oficializacao = '2024-02-15' WHERE nome = 'Juliana Rocha';
UPDATE alunos SET inicio_gem = '2024-06-01', inicio_ensaios = '2024-08-01' WHERE nome = 'Mariana Costa';

-- Inserir progresso de fases para os alunos
-- Carlos Mendes - Fase 8
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 1, '1-10', '2024-01-20', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 2, '11-20', '2024-02-05', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 3, '21-30', '2024-02-20', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 4, '31-40', '2024-03-10', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 5, '41-50', '2024-03-25', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 6, '51-60', '2024-04-15', 'avaliado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 7, '61-70', '2024-05-01', 'visto' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 8, '71-80', '2024-05-20', 'em_andamento' FROM alunos WHERE nome = 'Carlos Mendes';

-- Fernanda Lima - Fase 5
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 1, '1-10', '2024-02-10', 'avaliado' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 2, '11-20', '2024-02-28', 'avaliado' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 3, '21-30', '2024-03-15', 'avaliado' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 4, '31-40', '2024-04-01', 'visto' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 5, '41-50', '2024-04-20', 'em_andamento' FROM alunos WHERE nome = 'Fernanda Lima';

-- Roberto Alves - Fase 12 (GEM)
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, generate_series, '', '2023-06-10'::date + (generate_series * 15), 'avaliado' 
FROM alunos, generate_series(1, 11) WHERE nome = 'Roberto Alves';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 12, '111-120', '2024-05-01', 'em_andamento' FROM alunos WHERE nome = 'Roberto Alves';

-- Juliana Rocha - Todas as fases completas (Oficializada)
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, generate_series, '', '2022-03-20'::date + (generate_series * 30), 'avaliado' 
FROM alunos, generate_series(1, 16) WHERE nome = 'Juliana Rocha';

-- Lucas Ferreira - Fase 1 (Candidato iniciando)
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 1, '1-5', '2024-06-10', 'em_andamento' FROM alunos WHERE nome = 'Lucas Ferreira';

-- Ana Paula Santos - Fase 6
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, generate_series, '', '2023-09-15'::date + (generate_series * 20), 'avaliado' 
FROM alunos, generate_series(1, 5) WHERE nome = 'Ana Paula Santos';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 6, '51-60', '2024-04-01', 'em_andamento' FROM alunos WHERE nome = 'Ana Paula Santos';

-- Pedro Henrique - Fase 3
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 1, '1-10', '2024-03-20', 'avaliado' FROM alunos WHERE nome = 'Pedro Henrique';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 2, '11-20', '2024-04-10', 'visto' FROM alunos WHERE nome = 'Pedro Henrique';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 3, '21-30', '2024-05-01', 'em_andamento' FROM alunos WHERE nome = 'Pedro Henrique';

-- Mariana Costa - Fase 10
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, generate_series, '', '2023-11-01'::date + (generate_series * 15), 'avaliado' 
FROM alunos, generate_series(1, 9) WHERE nome = 'Mariana Costa';
INSERT INTO fases (aluno_id, fase, pagina, data, status) 
SELECT id, 10, '91-100', '2024-05-15', 'em_andamento' FROM alunos WHERE nome = 'Mariana Costa';

-- Inserir avaliações
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 1, 'aprovado', '2024-01-25', 'Boa compreensão inicial' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 2, 'aprovado', '2024-02-10', 'Progresso consistente' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 3, 'aprovado', '2024-02-25', 'Excelente' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 4, 'aprovado', '2024-03-15', 'Muito bom' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 5, 'reforco', '2024-03-30', 'Revisar compassos compostos' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 6, 'aprovado', '2024-04-20', 'Superou as dificuldades' FROM alunos WHERE nome = 'Carlos Mendes';

INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 1, 'aprovado', '2024-02-15', 'Excelente início' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 2, 'aprovado', '2024-03-05', 'Muito dedicada' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO avaliacoes (aluno_id, fase, resultado, data_avaliacao, observacao) 
SELECT id, 3, 'aprovado', '2024-03-20', 'Ótimo progresso' FROM alunos WHERE nome = 'Fernanda Lima';

-- Inserir lições do método
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Da Capo', 1, '1-5', '2024-01-20', 'concluido' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Da Capo', 2, '6-10', '2024-01-27', 'concluido' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Da Capo', 3, '11-15', '2024-02-03', 'concluido' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Da Capo', 4, '16-20', '2024-02-10', 'revisado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Da Capo', 5, '21-25', '2024-02-17', 'estudado' FROM alunos WHERE nome = 'Carlos Mendes';

INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Suzuki', 1, '1-8', '2024-02-15', 'concluido' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Suzuki', 2, '9-16', '2024-02-28', 'concluido' FROM alunos WHERE nome = 'Fernanda Lima';
INSERT INTO licoes (aluno_id, metodo, licao, pagina, data, status) 
SELECT id, 'Suzuki', 3, '17-24', '2024-03-15', 'estudado' FROM alunos WHERE nome = 'Fernanda Lima';

-- Inserir controle de hinos
-- Carlos Mendes - alguns hinos estudados
INSERT INTO hinos (aluno_id, numero, status, data_conclusao) 
SELECT id, 1, 'apto', '2024-03-01' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO hinos (aluno_id, numero, status, data_conclusao) 
SELECT id, 2, 'apto', '2024-03-10' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO hinos (aluno_id, numero, status, data_conclusao) 
SELECT id, 3, 'executado', '2024-03-20' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO hinos (aluno_id, numero, status) 
SELECT id, 4, 'estudado' FROM alunos WHERE nome = 'Carlos Mendes';
INSERT INTO hinos (aluno_id, numero, status) 
SELECT id, 5, 'estudado' FROM alunos WHERE nome = 'Carlos Mendes';

-- Juliana Rocha - muitos hinos (oficializada)
INSERT INTO hinos (aluno_id, numero, status, data_conclusao) 
SELECT id, generate_series, 'apto', '2024-01-15'::date + (generate_series * 2)
FROM alunos, generate_series(1, 50) WHERE nome = 'Juliana Rocha';

-- Roberto Alves - hinos em progresso
INSERT INTO hinos (aluno_id, numero, status, data_conclusao) 
SELECT id, numero, 'apto', '2024-02-01'
FROM alunos, generate_series(1, 20) as numero WHERE nome = 'Roberto Alves';
INSERT INTO hinos (aluno_id, numero, status) 
SELECT id, numero, 'executado'
FROM alunos, generate_series(21, 30) as numero WHERE nome = 'Roberto Alves';
INSERT INTO hinos (aluno_id, numero, status) 
SELECT id, numero, 'estudado'
FROM alunos, generate_series(31, 35) as numero WHERE nome = 'Roberto Alves';
