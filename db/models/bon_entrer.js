const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('bon_entrer', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    montant: { 
      type: DataTypes.DECIMAL(10,2), 
      defaultValue: 0.00,
      validate: { min: 0 }
    },
    date_achat: { 
      type: DataTypes.DATEONLY, 
      defaultValue: DataTypes.NOW,
      validate: { isDate: true }
    },
    fournisseur_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      validate: { isInt: true }
    }
  }, {
    tableName: 'bon_entrer',
    timestamps: false
  });
};
//file db/models/bon_entrer.js