USE helpdesk_db;

INSERT INTO categories (name, description) VALUES
('Hardware', 'Problemas físicos com computadores, periféricos, impressoras e monitores'),
('Software', 'Instalação, atualização ou falhas em programas e sistemas operacionais'),
('Rede e Conectividade', 'Problemas de acesso à internet, Wi-Fi, cabeamento ou VPN'),
('Acessos e Permissões', 'Solicitação de criação de conta, redefinição de senha e permissões em sistemas');

INSERT INTO technicians (name, email) VALUES
('Carlos Silva', 'carlos.silva@helpdesk.com.br'),
('Fernanda Oliveira', 'fernanda.oliveira@helpdesk.com.br'),
('Roberto Santos', 'roberto.santos@helpdesk.com.br');

INSERT INTO requesters (name, email, department) VALUES
('Ana Souza', 'ana.souza@empresa.com.br', 'Financeiro'),
('Marcos Pereira', 'marcos.pereira@empresa.com.br', 'Recursos Humanos'),
('Juliana Costa', 'juliana.costa@empresa.com.br', 'Comercial'),
('Lucas Mendes', 'lucas.mendes@empresa.com.br', 'Logística');

INSERT INTO tickets (
  requester_id,
  category_id,
  technician_id,
  title,
  description,
  status,
  priority,
  solution
) VALUES
(
  1, -- Ana Souza (Financeiro)
  1, -- Hardware
  1, -- Carlos Silva
  'Computador não inicia',
  'Ao pressionar o botão de ligar, o gabinete não dá sinal de energia e o monitor permanece desligado.',
  'IN_PROGRESS',
  'HIGH',
  NULL
),
(
  2, -- Marcos Pereira (RH)
  2, -- Software
  NULL, -- Sem técnico atribuído ainda
  'Instalação de pacote Office / LibreOffice',
  'Preciso de um editor de planilhas instalado na nova máquina do setor.',
  'OPEN',
  'LOW',
  NULL
),
(
  3, -- Juliana Costa (Comercial)
  4, -- Acessos e Permissões
  2, -- Fernanda Oliveira
  'Erro ao acessar o sistema ERP',
  'Minha senha expirou e o sistema bloqueou meu usuário após três tentativas.',
  'CLOSED',
  'MEDIUM',
  'Usuário desbloqueado no painel administrativo e senha temporária enviada por e-mail.'
),
(
  4, -- Lucas Mendes (Logística)
  3, -- Rede e Conectividade
  3, -- Roberto Santos
  'Queda constante na conexão VPN',
  'A conexão VPN desconecta a cada 15 minutos ao trabalhar remotamente, impedindo o acesso aos arquivos da rede.',
  'IN_PROGRESS',
  'HIGH',
  NULL
),
(
  1, -- Ana Souza (Financeiro)
  1, -- Hardware
  NULL, -- Sem técnico atribuído ainda
  'Impressora do setor não imprime relatórios',
  'A impressora multifuncional aparece como offline na rede e os documentos ficam presos na fila de impressão.',
  'OPEN',
  'MEDIUM',
  NULL
);
