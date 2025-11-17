function initModels(sequelize) {
  const fournisseur = require('./fournisseur')(sequelize);
  const bon_entrer = require('./bon_entrer')(sequelize);
  const produits_emballes = require('./produits_emballes')(sequelize);
  const produits_vrac = require('./produits_vrac')(sequelize);
  const variantes_emballees = require('./variantes_emballees')(sequelize);
  const variantes_vrac = require('./variantes_vrac')(sequelize);
  const tickets = require('./tickets')(sequelize);
  const ticket_variantes_emballees = require('./ticket_variantes_emballees')(sequelize);
  const ticket_variantes_vrac = require('./ticket_variantes_vrac')(sequelize);
  const bon_entrer_variantes_emballees = require('./bon_entrer_variantes_emballees')(sequelize);
  const bon_entrer_variantes_vrac = require('./bon_entrer_variantes_vrac')(sequelize);
   const user = require('./user')(sequelize);
  const historique = require('./historique')(sequelize);
  const {client} = require('./client')(sequelize);

  // Relations fournisseur
  fournisseur.hasMany(bon_entrer, { foreignKey: 'fournisseur_id' });
  bon_entrer.belongsTo(fournisseur, { foreignKey: 'fournisseur_id' });

  // Relations produits
  produits_emballes.hasMany(variantes_emballees, { foreignKey: 'produit_id' });
  variantes_emballees.belongsTo(produits_emballes, { foreignKey: 'produit_id' });

  produits_vrac.hasMany(variantes_vrac, { foreignKey: 'produit_id' });
  variantes_vrac.belongsTo(produits_vrac, { foreignKey: 'produit_id' });

  // Relations tickets
  tickets.belongsToMany(variantes_emballees, {
    through: ticket_variantes_emballees,
    foreignKey: 'ticket_id',
    as: 'variantesEmballes'
  });
  
  tickets.belongsToMany(variantes_vrac, {
    through: ticket_variantes_vrac,
    foreignKey: 'ticket_id',
    as: 'variantesVrac'
  });

  // Relations bon_entrer
  bon_entrer.belongsToMany(variantes_emballees, {
    through: bon_entrer_variantes_emballees,
    foreignKey: 'bon_entrer_id',
    as: 'variantesEmballes'
  });

  bon_entrer.belongsToMany(variantes_vrac, {
    through: bon_entrer_variantes_vrac,
    foreignKey: 'bon_entrer_id',
    as: 'variantesVrac'
  });
   historique.belongsTo(user, {
    foreignKey: 'user_id',
    as: 'utilisateur'
  });

  user.hasMany(historique, {
    foreignKey: 'user_id',
    as: 'historiques'
  });

  // Relations inverses
  variantes_emballees.belongsToMany(tickets, {
    through: ticket_variantes_emballees,
    foreignKey: 'variante_emballee_id'
  });

  variantes_vrac.belongsToMany(tickets, {
    through: ticket_variantes_vrac,
    foreignKey: 'variante_vrac_id'
  });

  variantes_emballees.belongsToMany(bon_entrer, {
    through: bon_entrer_variantes_emballees,
    foreignKey: 'variante_emballee_id'
  });

  variantes_vrac.belongsToMany(bon_entrer, {
    through: bon_entrer_variantes_vrac,
    foreignKey: 'variante_vrac_id'
  });
  

  return {
    fournisseur,
    bon_entrer,
    produits_emballes,
    produits_vrac,
    variantes_emballees,
    variantes_vrac,
    tickets,
    ticket_variantes_emballees,
    ticket_variantes_vrac,
    bon_entrer_variantes_emballees,
    bon_entrer_variantes_vrac,
    user,
    historique,
    client
  };
}

module.exports = initModels;

//file db/models/initModels.js