const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('ticket_variantes_vrac', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    ticket_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'tickets', key: 'id' }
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
    prix_vente: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0 }
    }
  }, {
    tableName: 'ticket_variantes_vrac',
    timestamps: false
  });
};
// file db/models/ticket_variantes_vrac.js