'use strict'

const Sala = use('App/Models/Sala')
const Professor = use('App/Models/Professor')
const Aluno = use('App/Models/Aluno')
const Database = use('Database')

class SalaController {
  // RF09: Permitir que professor cadastre uma nova sala
  async store({ request, response }) {
    try {
      const { numero_sala, capacidade, disponibilidade = true, professor_id } = request.all()

      // RN03: Validar campos obrigatórios
      if (!numero_sala || !capacidade || !professor_id) {
        return response.status(400).json({
          error: 'Campos obrigatórios não preenchidos',
          campos_obrigatorios: ['numero_sala', 'capacidade', 'professor_id']
        })
      }

      // Validar se capacidade é um número positivo
      if (isNaN(capacidade) || capacidade <= 0) {
        return response.status(400).json({
          error: 'Capacidade deve ser um número positivo'
        })
      }

      // Verificar se professor existe
      const professor = await Professor.find(professor_id)
      if (!professor) {
        return response.status(404).json({
          error: 'Professor não encontrado'
        })
      }

      // Verificar se já existe sala com mesmo número
      const existingSala = await Sala.query()
        .where('numero_sala', numero_sala)
        .first()

      if (existingSala) {
        return response.status(409).json({
          error: 'Já existe uma sala com este número'
        })
      }

      const sala = await Sala.create({
        numero_sala,
        capacidade: parseInt(capacidade),
        disponibilidade,
        professor_id
      })

      // Buscar sala com dados do professor
      const salaCompleta = await Database
        .select('s.*', 'p.nome as nome_professor')
        .from('salas as s')
        .innerJoin('professores as p', 's.professor_id', 'p.id')
        .where('s.id', sala.id)
        .first()

      return response.status(201).json({
        message: 'Sala cadastrada com sucesso',
        sala: salaCompleta
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF10: Permitir que professor edite os dados de uma sala
  async update({ params, request, response }) {
    try {
      const sala = await Sala.find(params.id)

      if (!sala) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      const { numero_sala, capacidade, disponibilidade, professor_id } = request.all()

      // RN05: Verificar se o professor que está editando é dono da sala
      if (professor_id && professor_id != sala.professor_id) {
        return response.status(403).json({
          error: 'Apenas o professor que criou a sala pode editá-la'
        })
      }

      sala.merge({
        numero_sala: numero_sala || sala.numero_sala,
        capacidade: capacidade ? parseInt(capacidade) : sala.capacidade,
        disponibilidade: disponibilidade !== undefined ? disponibilidade : sala.disponibilidade
      })

      await sala.save()

      return response.json({
        message: 'Sala atualizada com sucesso',
        sala: sala
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF11: Permitir que professor exclua os dados de uma sala
  async destroy({ params, request, response }) {
    try {
      const sala = await Sala.find(params.id)

      if (!sala) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      await sala.delete()

      return response.json({
        message: 'Sala excluída com sucesso',
        sala_excluida: sala
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF12: Permitir que professor consulte os dados de uma sala
  async show({ params, response }) {
    try {
      const salaData = await Database
        .select('s.*', 'p.nome as nome_professor')
        .from('salas as s')
        .innerJoin('professores as p', 's.professor_id', 'p.id')
        .where('s.id', params.id)
        .first()

      if (!salaData) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      // Contar alunos alocados
      const alunosCount = await Database
        .from('sala_alunos')
        .where('sala_id', params.id)
        .count('* as total')

      salaData.alunos_alocados = alunosCount[0].total

      return response.json({
        sala: salaData
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // Listar todas as salas
  async index({ response }) {
    try {
      const salas = await Database
        .select('s.*', 'p.nome as nome_professor')
        .from('salas as s')
        .innerJoin('professores as p', 's.professor_id', 'p.id')
        .orderBy('s.numero_sala')

      // Adicionar contagem de alunos para cada sala
      for (let sala of salas) {
        const alunosCount = await Database
          .from('sala_alunos')
          .where('sala_id', sala.id)
          .count('* as total')
        
        sala.alunos_alocados = alunosCount[0].total
      }

      return response.json({
        total: salas.length,
        salas: salas
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF13: Permitir que professor aloque um aluno em uma sala
  async alocarAluno({ params, request, response }) {
    try {
      const { aluno_id, professor_id } = request.all()

      if (!aluno_id || !professor_id) {
        return response.status(400).json({
          error: 'aluno_id e professor_id são obrigatórios'
        })
      }

      // Verificar se sala existe
      const sala = await Sala.find(params.id)
      if (!sala) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      // RN05: Verificar se professor é dono da sala
      if (professor_id != sala.professor_id) {
        return response.status(403).json({
          error: 'Apenas o professor que criou a sala pode alocar alunos'
        })
      }

      // Verificar se aluno existe
      const aluno = await Aluno.find(aluno_id)
      if (!aluno) {
        return response.status(404).json({
          error: 'Aluno não encontrado'
        })
      }

      // Verificar disponibilidade da sala
      if (!sala.disponibilidade) {
        return response.status(400).json({
          error: 'Sala não está disponível para alocação'
        })
      }

      // RN03: Verificar se aluno já está na sala
      const existingAllocation = await Database
        .from('sala_alunos')
        .where('sala_id', params.id)
        .where('aluno_id', aluno_id)
        .first()

      if (existingAllocation) {
        return response.status(409).json({
          error: 'Aluno já está alocado nesta sala'
        })
      }

      // RN04: Verificar capacidade da sala
      const currentCount = await Database
        .from('sala_alunos')
        .where('sala_id', params.id)
        .count('* as total')

      if (currentCount[0].total >= sala.capacidade) {
        return response.status(400).json({
          error: 'Sala já atingiu sua capacidade máxima',
          capacidade: sala.capacidade,
          alunos_alocados: currentCount[0].total
        })
      }

      // Alocar aluno na sala
      await Database
        .table('sala_alunos')
        .insert({
          sala_id: params.id,
          aluno_id: aluno_id,
          created_at: new Date(),
          updated_at: new Date()
        })

      return response.status(201).json({
        message: 'Aluno alocado na sala com sucesso',
        alocacao: {
          sala: {
            id: sala.id,
            numero_sala: sala.numero_sala
          },
          aluno: {
            id: aluno.id,
            nome: aluno.nome
          }
        }
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF14: Permitir que professor remova o aluno de uma sala
  async removerAluno({ params, request, response }) {
    try {
      const { professor_id } = request.all()

      if (!professor_id) {
        return response.status(400).json({
          error: 'professor_id é obrigatório'
        })
      }

      // Verificar se sala existe
      const sala = await Sala.find(params.id)
      if (!sala) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      // RN05: Verificar se professor é dono da sala
      if (professor_id != sala.professor_id) {
        return response.status(403).json({
          error: 'Apenas o professor que criou a sala pode remover alunos'
        })
      }

      // Verificar se aluno está alocado na sala
      const allocation = await Database
        .from('sala_alunos')
        .where('sala_id', params.id)
        .where('aluno_id', params.aluno_id)
        .first()

      if (!allocation) {
        return response.status(404).json({
          error: 'Aluno não está alocado nesta sala'
        })
      }

      // Remover aluno da sala
      await Database
        .from('sala_alunos')
        .where('sala_id', params.id)
        .where('aluno_id', params.aluno_id)
        .delete()

      return response.json({
        message: 'Aluno removido da sala com sucesso'
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }

  // RF15: Permitir que professor consulte todos os alunos de uma sala
  async listarAlunos({ params, response }) {
    try {
      // Verificar se sala existe
      const sala = await Sala.find(params.id)
      if (!sala) {
        return response.status(404).json({
          error: 'Sala não encontrada'
        })
      }

      // Buscar todos os alunos da sala
      const alunos = await Database
        .select('a.id', 'a.nome', 'a.email', 'a.matricula', 'sa.created_at as data_alocacao')
        .from('sala_alunos as sa')
        .innerJoin('alunos as a', 'sa.aluno_id', 'a.id')
        .where('sa.sala_id', params.id)
        .orderBy('a.nome')

      return response.json({
        sala: {
          id: sala.id,
          numero_sala: sala.numero_sala,
          capacidade: sala.capacidade
        },
        total_alunos: alunos.length,
        vagas_disponiveis: sala.capacidade - alunos.length,
        alunos: alunos
      })

    } catch (error) {
      return response.status(500).json({
        error: 'Erro interno do servidor',
        details: error.message
      })
    }
  }
}

module.exports = SalaController
