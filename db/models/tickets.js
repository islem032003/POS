const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('tickets', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    num: { 
      type: DataTypes.INTEGER, 
      allowNull: false, 
      unique: false,
      validate: { min: 1 }
    },
    montant: { 
      type: DataTypes.DECIMAL(10,2), 
      defaultValue: 0.00,
      validate: { min: 0 }
    },
    pret: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    date_ticket: { 
      type: DataTypes.DATEONLY, 
      defaultValue: DataTypes.NOW,
      validate: { isDate: true }
    },
    client_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    tableName: 'tickets',
    timestamps: false
  });
};

// file db/models/tickets.js