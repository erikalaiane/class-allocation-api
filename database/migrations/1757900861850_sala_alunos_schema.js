'use strict'

const Schema = use('Schema')

class SalaAlunosSchema extends Schema {
  up () {
    this.create('sala_alunos', (table) => {
      table.increments()
      table.integer('sala_id').unsigned().references('id').inTable('salas').onDelete('CASCADE')
      table.integer('aluno_id').unsigned().references('id').inTable('alunos').onDelete('CASCADE')
      table.timestamps()
      table.unique(['sala_id', 'aluno_id'])
    })
  }

  down () {
    this.drop('sala_alunos')
  }
}

module.exports = SalaAlunosSchema
