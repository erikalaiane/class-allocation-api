# Class Allocation API

Desafio técnico para vaga de estágio - API para controle de alocação de salas escolares/universitárias.

## Tecnologias

- Node.js
- AdonisJS 4.1
- SQLite
- Lucid ORM

## Como rodar

```bash
# Instalar dependências
npm install

# Rodar migrações
node ace migration:run

# Iniciar servidor
npm start
```

Servidor roda em: http://localhost:3333

## O que foi implementado

**Requisitos Funcionais (16/16):**
- CRUD de alunos (RF01-RF04)
- CRUD de professores (RF05-RF08) 
- CRUD de salas (RF09-RF12)
- Alocação de alunos em salas (RF13-RF14)
- Consultas de alunos por sala e salas por aluno (RF15-RF16)

**Regras de Negócio validadas:**
- Campos obrigatórios para cadastros
- Aluno não pode estar na mesma sala duas vezes
- Sala não pode exceder capacidade
- Professor só gerencia salas que criou
- Validação de email e duplicatas

## Principais endpoints

```
GET    /                           - Status da API
POST   /api/v1/alunos             - Cadastrar aluno
POST   /api/v1/professores        - Cadastrar professor
POST   /api/v1/salas              - Cadastrar sala
POST   /api/v1/salas/:id/alunos   - Alocar aluno na sala
GET    /api/v1/alunos/:id/salas   - Ver salas do aluno
```

## Estrutura do banco

- `alunos` - dados dos alunos
- `professores` - dados dos professores
- `salas` - dados das salas
- `sala_alunos` - relacionamento many-to-many

## Organização do código

### Localização dos Requisitos Funcionais
- **RF01 → RF04 + RF16**: `AlunoController.js`
- **RF05 → RF08**: `ProfessorController.js`  
- **RF09 → RF15**: `SalaController.js`

### Localização das Regras de Negócio
- **RN01 + RN06**: `AlunoController.js`
- **RN02**: `ProfessorController.js`
- **RN03 → RN05**: `SalaController.js`

## Testes realizados

Todos os requisitos foram testados com curl e Insomnia, incluindo:
- Cadastros válidos e inválidos
- Validação de capacidade das salas
- Controle de permissões de professor
- Prevenção de duplicatas

Projeto desenvolvido seguindo as especificações do desafio BACKEND JUNIOR_ESTAGIO node.js - Clicksoft

Feito por Érika Laiane Azevedo