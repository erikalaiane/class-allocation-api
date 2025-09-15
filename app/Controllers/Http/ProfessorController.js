'use strict'

const Professor = use('App/Models/Professor')

class ProfessorController {
  // RF05: Permitir que professor se cadastre na aplicação
  async store({ request, response }) {
    try {
      const { nome, email, matricula, data_nascimento } = request.all()

      // Validações básicas - RN02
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

      // Verificar se já existe professor com mesmo email ou matrícula
      const existingProfessor = await Professor.query()
        .where('email', email)
        .orWhere('matricula', matricula)
        .first()

      if (existingProfessor) {
        return response.status(409).json({
          error: 'Professor já cadastrado com este email ou matrícula'
        })
      }

      const professor = await Professor.create({
        nome,
        email,
        matricula,
        data_nascimento
      })

      return response.status(201).json({
        message: 'Professor cadastrado com sucesso',
        professor: professor
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF06: Permitir que professor edite seus dados de cadastro
  async update({ params, request, response }) {
    try {
      const professor = await Professor.find(params.id)

      if (!professor) {
        return response.status(404).json({
          error: 'Professor não encontrado'
        })
      }

      const { nome, email, matricula, data_nascimento } = request.all()

      professor.merge({
        nome: nome || professor.nome,
        email: email || professor.email,
        matricula: matricula || professor.matricula,
        data_nascimento: data_nascimento || professor.data_nascimento
      })

      await professor.save()

      return response.json({
        message: 'Dados do professor atualizados com sucesso',
        professor: professor
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF07: Permitir que professor exclua seus dados de cadastro
  async destroy({ params, response }) {
    try {
      const professor = await Professor.find(params.id)

      if (!professor) {
        return response.status(404).json({
          error: 'Professor não encontrado'
        })
      }

      await professor.delete()

      return response.json({
        message: 'Professor excluído com sucesso',
        professor_excluido: professor
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF08: Permitir que professor consulte seus dados de cadastro
  async show({ params, response }) {
    try {
      const professor = await Professor.find(params.id)

      if (!professor) {
        return response.status(404).json({
          error: 'Professor não encontrado'
        })
      }

      return response.json({
        professor: professor
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // Listar todos os professores
  async index({ response }) {
    try {
      const professores = await Professor.all()

      return response.json({
        total: professores.rows.length,
        professores: professores
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }
}

module.exports = ProfessorController
