const sequelize = require('../config');
const models = require('../models/initModels')(sequelize);

async function seedDatabase() {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables créées avec succès');

    // Création des fournisseurs
    const fournisseurs = await models.fournisseur.bulkCreate([
      { 
        nom: "Primeur du Marché", 
        email: "contact@primeur.fr", 
        tel: "0123456789",
        adresse: "123 Rue des Primeurs, Paris"
      },
      { 
        nom: "Grossiste Alimentaire", 
        email: "contact@grossiste.com", 
        tel: "0987654321",
        adresse: "456 Avenue des Grossistes, Lyon"
      }
    ]);

    // Création des produits vrac
    const produitsVrac = await models.produits_vrac.bulkCreate([
      { nom: "Pommes", description: "Pommes fraîches" },
      { nom: "Bananes", description: "Bananes bio" }
    ]);

    // Création des produits emballés
    const produitsEmballes = await models.produits_emballes.bulkCreate([
      { nom: "Céréales", description: "Céréales complètes" },
      { nom: "Biscuits", description: "Biscuits artisanaux" }
    ]);

    // Création des variantes vrac
    await models.variantes_vrac.bulkCreate([
      {
        produit_id: produitsVrac[0].id,
        type: "Golden",
        prix_vente: 2.99,
        stock: 50.5,
        code_balance: "P001",
        prix_achat: 1.50
      },
      {
        produit_id: produitsVrac[1].id,
        type: "Cavendish",
        prix_vente: 1.99,
        stock: 30.2,
        code_balance: "B001",
        prix_achat: 0.80
      }
    ]);
      await models.user.create({
      nom: 'admin',
      password: 'admin123', // Dans un vrai projet, hashage obligatoire!
      role: 'admin'
    });

      // Ajout d'une entrée d'historique exemple
    await models.historique.create({
      action_type: 'create',
      table_affected: 'user',
      user_id: 1,
      description: 'Initialisation des données système'
    });

    // Création des variantes emballées
    await models.variantes_emballees.bulkCreate([
      {
        produit_id: produitsEmballes[0].id,
        gout: "Chocolat",
        code_barre: "123456789012",
        prix_vente: 3.49,
        stock: 42,
        prix_achat: 2.00
      },
      {
        produit_id: produitsEmballes[1].id,
        gout: "Nature",
        code_barre: "987654321098",
        prix_vente: 2.29,
        stock: 75,
        prix_achat: 1.20
      }
    ]);

    console.log("Base de données initialisée avec des données de test!");
  } catch (error) {
    console.error("Erreur lors de l'initialisation:", error);
  } finally {
    await sequelize.close();
  }
}

seedDatabase();