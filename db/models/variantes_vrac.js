const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('variantes_vrac', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    produit_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'produits_vrac', key: 'id' }
    },
    type: { 
      type: DataTypes.STRING(50), 
      allowNull: true 
    },
    prix_vente: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0 }
    },
    stock: { 
      type: DataTypes.DECIMAL(10,2), 
      defaultValue: 0.00,
      validate: { min: 0 }
    },
    code_balance: { 
      type: DataTypes.STRING(5), 
      allowNull: true, 
      unique: true,
      validate: { len: [3,5] }
    },
    prix_achat: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: true,
      validate: { min: 0 }
    },
    prix_vente_gros: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: true,
      validate: { min: 0 }
    },
    code_barre_sortie: { 
      type: DataTypes.STRING(50), 
      allowNull: true 
    }
  }, {
    tableName: 'variantes_vrac',
    timestamps: false
  });
};

// file db/models/variantes_vrac.js