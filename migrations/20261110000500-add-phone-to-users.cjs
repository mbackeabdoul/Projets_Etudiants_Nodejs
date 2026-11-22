'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
  await queryInterface.addColumn("users", "phone",{
    type :Sequelize.STRING(9),
    allowNull:true
  });
  },

  
  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'phone')
  },
}