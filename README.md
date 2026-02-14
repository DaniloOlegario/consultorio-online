# 🥗 Nutri Dashboard - Sistema de Gestão Nutricional

### Projeto Freelance: Dra. Tamires Prado

Este projeto é uma solução full-stack personalizada desenvolvida para otimizar o atendimento nutricional, permitindo o acompanhamento em tempo real da evolução dos pacientes, agendamentos e gestão de prontuários.

---

## 🎯 O que o projeto resolve?

Muitas clínicas sofrem com a fragmentação de dados (planilhas soltas, mensagens de WhatsApp, anotações em papel). Este sistema centraliza a jornada do paciente em um ambiente seguro e elegante, resolvendo:

- **Segurança de Dados:** Implementação de hashing de senhas e autenticação via Token.
- **Acompanhamento de Metas:** Registro de evolução de peso e IMC.
- **Gestão de Agenda:** Interface dedicada para controle de consultas.
- **Experiência do Paciente:** Área exclusiva para o paciente visualizar seu progresso.

---

## 🛠️ Tecnologias Utilizadas

### Backend

- **Python 3.12+**
- **FastAPI:** Framework moderno e de alta performance.
- **SQLAlchemy:** ORM para manipulação robusta do banco de dados SQLite.
- **Passlib (Bcrypt):** Segurança de nível bancário para criptografia de senhas.

### Frontend

- **React + TypeScript:** Interface reativa e tipagem de dados segura.
- **Vite:** Ferramenta de build rápida para desenvolvimento moderno.
- **CSS Customizado:** Design minimalista de alto padrão (Luxury Black & Gold).

---

## 🏗️ Estrutura de Pastas

```text
nutri_api/
├── app/                # Código fonte do Servidor (FastAPI)
│   └── main.py         # Endpoints, Modelos e Lógica de Negócio
├── venv/               # Ambiente Virtual Python
├── .env                # Variáveis sensíveis (não commitado)
├── popular_banco.py    # Script de setup inicial de usuários
└── consultorio.db      # Banco de dados SQLite

🚀 Como Executar o Projeto
1. Requisitos
Python 3.12 instalado.

Node.js para o frontend.

2. Configuração do Backend
No terminal, dentro da pasta raiz:

Ative o ambiente virtual: .\venv\Scripts\activate

Instale as dependências: pip install fastapi uvicorn sqlalchemy passlib[bcrypt] python-dotenv

Configure o arquivo .env com as credenciais da clínica.

Inicie o servidor:

Bash
python -m uvicorn app.main:app --reload
3. Setup de Usuários (Primeiro Acesso)
Com o servidor rodando, abra um novo terminal e execute:

Bash
python popular_banco.py
🔒 Segurança Aplicada
Proteção de Rotas: O sistema utiliza um componente ProtectedRoute no React que valida o nível de acesso (MASTER, NUTRI ou PACIENTE) antes de renderizar qualquer página sensível.

Criptografia Unidirecional: Nenhuma senha é armazenada em texto puro. Utilizamos o algoritmo Bcrypt para garantir que apenas o usuário conheça sua senha.
```
