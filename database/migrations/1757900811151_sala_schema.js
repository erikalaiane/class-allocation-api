'use strict'

const Schema = use('Schema')

class SalaSchema extends Schema {
  up () {
    this.create('salas', (table) => {
      table.increments()
      table.string('numero_sala', 50).notNullable().unique()
      table.integer('capacidade').notNullable()
      table.boolean('disponibilidade').defaultTo(true)
      table.integer('professor_id').unsigned().references('id').inTable('professores').onDelete('CASCADE')
      table.timestamps()
    })
  }

  down () {
    this.drop('salas')
  }
}

module.exports = SalaSchema
