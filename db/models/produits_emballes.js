const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('produits_emballes', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    nom: { 
      type: DataTypes.STRING(100), 
      allowNull: false,
      validate: { notEmpty: true }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'produits_emballes',
    timestamps: false
  });
};

//file db/models/produits_emballes.js