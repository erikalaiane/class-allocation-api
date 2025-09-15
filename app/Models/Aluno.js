'use strict'

const Model = use('Model')

class Aluno extends Model {
  static get table() {
    return 'alunos'
  }

  // Relacionamento many-to-many com Salas
  salas() {
    return this.belongsToMany('App/Models/Sala')
      .pivotTable('sala_alunos')
      .withTimestamps()
  }
}

module.exports = Aluno
