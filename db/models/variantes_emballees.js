const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('variantes_emballees', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true, 
      autoIncrement: true 
    },
    produit_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: { model: 'produits_emballes', key: 'id' }
    },
    gout: { 
      type: DataTypes.STRING(50), 
      allowNull: true 
    },
    code_barre: { 
      type: DataTypes.STRING(50), 
      allowNull: false, 
      unique: true,
      validate: { notEmpty: true }
    },
    prix_vente: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: false,
      validate: { min: 0 }
    },
    stock: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0,
      validate: { min: 0 }
    },
    date_expiration: { 
      type: DataTypes.DATEONLY, 
      allowNull: true,
      validate: { isDate: true }
    },
    prix_vente_gros: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: true,
      validate: { min: 0 }
    },
    prix_achat: { 
      type: DataTypes.DECIMAL(10,2), 
      allowNull: true,
      validate: { min: 0 }
    },
    code_barre_palette: { 
      type: DataTypes.STRING(50), 
      allowNull: true 
    },
    nbre_pcs_palette: { 
      type: DataTypes.INTEGER, 
      allowNull: true,
      validate: { min: 1 }
    }
  }, {
    tableName: 'variantes_emballees',
    timestamps: false
  });
};


// file db/models/variantes_emballees.js