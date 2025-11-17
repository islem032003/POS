const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('user', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [3, 50]
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [6, 255]
      }
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'vendeur',
      validate: {
        isIn: [['admin', 'vendeur', 'gestionnaire']]
      }
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'user',
    timestamps: false,
    hooks: {
      beforeCreate: (user) => {
        // Ici vous pourrez ajouter du hashage de mot de passe
        // Ex: user.password = hashPassword(user.password);
      }
    }
  });
};

//file db/models/user.js