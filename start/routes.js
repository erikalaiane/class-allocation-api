'use strict'

const Route = use('Route')

// Rota de status da API
Route.get('/', () => {
  return {
    message: 'Class Allocation API - AdonisJS',
    version: '1.0.0',
    status: 'online ✅',
    framework: 'AdonisJS 4.1',
    database: 'SQLite',
    projeto: 'Desafio Backend Node.js - Clicksoft',
    requisitos_funcionais: '16/16 implementados ✅',
    regras_negocio: 'Todas validadas ✅',
    endpoints: {
      status: 'GET /',
      alunos: {
        listar: 'GET /api/v1/alunos',
        cadastrar: 'POST /api/v1/alunos',
        consultar: 'GET /api/v1/alunos/:id',
        editar: 'PUT /api/v1/alunos/:id',
        excluir: 'DELETE /api/v1/alunos/:id',
        salas: 'GET /api/v1/alunos/:id/salas'
      },
      professores: {
        listar: 'GET /api/v1/professores',
        cadastrar: 'POST /api/v1/professores',
        consultar: 'GET /api/v1/professores/:id',
        editar: 'PUT /api/v1/professores/:id',
        excluir: 'DELETE /api/v1/professores/:id'
      },
      salas: {
        listar: 'GET /api/v1/salas',
        cadastrar: 'POST /api/v1/salas',
        consultar: 'GET /api/v1/salas/:id',
        editar: 'PUT /api/v1/salas/:id',
        excluir: 'DELETE /api/v1/salas/:id',
        alocar_aluno: 'POST /api/v1/salas/:id/alunos',
        remover_aluno: 'DELETE /api/v1/salas/:id/alunos/:aluno_id',
        listar_alunos: 'GET /api/v1/salas/:id/alunos'
      }
    },
    requisitos_atendidos: [
      'RF01 ✅ Cadastro de aluno',
      'RF02 ✅ Edição de aluno',
      'RF03 ✅ Exclusão de aluno',
      'RF04 ✅ Consulta de aluno',
      'RF05 ✅ Cadastro de professor',
      'RF06 ✅ Edição de professor',
      'RF07 ✅ Exclusão de professor',
      'RF08 ✅ Consulta de professor',
      'RF09 ✅ Cadastro de sala',
      'RF10 ✅ Edição de sala',
      'RF11 ✅ Exclusão de sala',
      'RF12 ✅ Consulta de sala',
      'RF13 ✅ Alocação de aluno',
      'RF14 ✅ Remoção de aluno',
      'RF15 ✅ Consulta alunos da sala',
      'RF16 ✅ Consulta salas do aluno'
    ],
    github: 'https://github.com/erikalaiane/class-allocation-api'
  }
})

// Rotas da API v1
Route.group(() => {
  // RF01-RF04, RF16: Rotas de Alunos
  Route.resource('alunos', 'AlunoController')
  Route.get('alunos/:id/salas', 'AlunoController.salas')

  // RF05-RF08: Rotas de Professores
  Route.resource('professores', 'ProfessorController')

  // RF09-RF15: Rotas de Salas
  Route.resource('salas', 'SalaController')
  Route.post('salas/:id/alunos', 'SalaController.alocarAluno')
  Route.delete('salas/:id/alunos/:aluno_id', 'SalaController.removerAluno')
  Route.get('salas/:id/alunos', 'SalaController.listarAlunos')

}).prefix('api/v1')
