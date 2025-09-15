'use strict'

const Model = use('Model')

class Sala extends Model {
  static get table() {
    return 'salas'
  }

  // Relacionamento many-to-one com Professor
  professor() {
    return this.belongsTo('App/Models/Professor')
  }

  // Relacionamento many-to-many com Alunos
  alunos() {
    return this.belongsToMany('App/Models/Aluno')
      .pivotTable('sala_alunos')
      .withTimestamps()
  }
}

module.exports = Sala
