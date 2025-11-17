const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('historique', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    action_type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['create', 'update', 'delete', 'login', 'logout']]
      }
    },
    table_affected: {
      type: DataTypes.STRING,
      allowNull: false
    },
    record_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'user',
        key: 'id'
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'historique',
    timestamps: false,
    indexes: [
      {
        fields: ['table_affected']
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['timestamp']
      }
    ]
  });
};

// file db/models/historique.js

