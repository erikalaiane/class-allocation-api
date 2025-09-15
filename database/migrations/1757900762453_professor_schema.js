'use strict'

const Schema = use('Schema')

class ProfessorSchema extends Schema {
  up () {
    this.create('professores', (table) => {
      table.increments()
      table.string('nome', 254).notNullable()
      table.string('email', 254).notNullable().unique()
      table.string('matricula', 50).notNullable().unique()
      table.date('data_nascimento').notNullable()
      table.timestamps()
    })
  }

  down () {
    this.drop('professores')
  }
}

module.exports = ProfessorSchema
