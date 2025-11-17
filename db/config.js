const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(process.cwd(), 'db', 'database.sqlite'),
  logging: console.log,
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  retry: { max: 3 }
});

sequelize.authenticate()
  .then(() => console.log('Connexion à la base de données établie.'))
  .catch(err => console.error('Impossible de se connecter à la base de données:', err));

module.exports = sequelize;