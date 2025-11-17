const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('bon_entrer_variantes_emballees', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    bon_entrer_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'bon_entrer', key: 'id' }
    },
    variante_emballee_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'variantes_emballees', key: 'id' }
    },
    quantite: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      validate: { min: 1 }
    },
    prix_achat: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0 }
    }
  }, {
    tableName: 'bon_entrer_variantes_emballees',
    timestamps: false
  });
};

//file db/models/bon_entrer_variantes_emballees.js