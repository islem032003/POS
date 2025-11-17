const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('fournisseur', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isEmail: true }
    },
    tel: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { 
        is: /^(\+?\d{1,3}[- ]?)?\d{10}$/ 
      }
    },
    adresse: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'fournisseur',
    timestamps: false
  });
};

//file db/models/fournisseur.js