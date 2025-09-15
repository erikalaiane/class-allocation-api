'use strict'

const Aluno = use('App/Models/Aluno')
const Database = use('Database')

class AlunoController {
  // RF01: Permitir que aluno se cadastre na aplicação
  async store({ request, response }) {
    try {
      const { nome, email, matricula, data_nascimento } = request.all()

      // Validações básicas - RN01
      if (!nome || !email || !matricula || !data_nascimento) {
        return response.status(400).json({
          error: 'Todos os campos são obrigatórios',
          campos_obrigatorios: ['nome', 'email', 'matricula', 'data_nascimento']
        })
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return response.status(400).json({
          error: 'Email deve ter formato válido'
        })
      }

      // Verificar se já existe aluno com mesmo email ou matrícula
      const existingAluno = await Aluno.query()
        .where('email', email)
        .orWhere('matricula', matricula)
        .first()

      if (existingAluno) {
        return response.status(409).json({
          error: 'Aluno já cadastrado com este email ou matrícula'
        })
      }

      const aluno = await Aluno.create({
        nome,
        email,
        matricula,
        data_nascimento
      })

      return response.status(201).json({
        message: 'Aluno cadastrado com sucesso',
        aluno: aluno
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF02: Permitir que aluno edite seus dados de cadastro
  async update({ params, request, response }) {
    try {
      const aluno = await Aluno.find(params.id)

      if (!aluno) {
        return response.status(404).json({
          error: 'Aluno não encontrado'
        })
      }

      const { nome, email, matricula, data_nascimento } = request.all()

      aluno.merge({
        nome: nome || aluno.nome,
        email: email || aluno.email,
        matricula: matricula || aluno.matricula,
        data_nascimento: data_nascimento || aluno.data_nascimento
      })

      await aluno.save()

      return response.json({
        message: 'Dados do aluno atualizados com sucesso',
        aluno: aluno
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF03: Permitir que aluno exclua seus dados de cadastro
  async destroy({ params, response }) {
    try {
      const aluno = await Aluno.find(params.id)

      if (!aluno) {
        return response.status(404).json({
          error: 'Aluno não encontrado'
        })
      }

      await aluno.delete()

      return response.json({
        message: 'Aluno excluído com sucesso',
        aluno_excluido: aluno
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF04: Permitir que aluno consulte seus dados de cadastro
  async show({ params, response }) {
    try {
      const aluno = await Aluno.find(params.id)

      if (!aluno) {
        return response.status(404).json({
          error: 'Aluno não encontrado'
        })
      }

      return response.json({
        aluno: aluno
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // Listar todos os alunos
  async index({ response }) {
    try {
      const alunos = await Aluno.all()

      return response.json({
        total: alunos.rows.length,
        alunos: alunos
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF16: Permitir que aluno consulte todas as salas que deverá comparecer
  async salas({ params, response }) {
    try {
      const aluno = await Aluno.find(params.id)

      if (!aluno) {
        return response.status(404).json({
          error: 'Aluno não encontrado'
        })
      }

      // RN06: Retornar nome do aluno e array com professor e número da sala
      const salas = await Database
        .select('p.nome as nome_professor', 's.numero_sala')
        .from('sala_alunos as sa')
        .innerJoin('salas as s', 'sa.sala_id', 's.id')
        .innerJoin('professores as p', 's.professor_id', 'p.id')
        .where('sa.aluno_id', params.id)
        .orderBy('s.numero_sala')

      return response.json({
        nome_aluno: aluno.nome,
        salas: salas
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }
}

module.exports = AlunoController
