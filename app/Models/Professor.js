'use strict'

const Model = use('Model')

class Professor extends Model {
  static get table() {
    return 'professores'
  }

  // Relacionamento one-to-many com Salas
  salas() {
    return this.hasMany('App/Models/Sala')
  }
}

module.exports = Professor
