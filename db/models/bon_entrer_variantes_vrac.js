const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('bon_entrer_variantes_vrac', {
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
    variante_vrac_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'variantes_vrac', key: 'id' }
    },
    quantite: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0.01 }
    },
    prix_achat: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0 }
    }
  }, {
    tableName: 'bon_entrer_variantes_vrac',
    timestamps: false
  });
};

//file db/models/bon_entrer_variantes_vrac.js