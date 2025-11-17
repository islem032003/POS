const DB = require('../lib/db');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  const db = new DB();
  
  try {
    // Vérifie si l'admin existe déjà
    const existingAdmin = db.get("SELECT id FROM user WHERE nom = 'admin1'");
    if (existingAdmin) {
      console.log('Le compte admin existe déjà');
      return;
    }

    const password = 'islem123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      "INSERT INTO user (nom, password, role) VALUES (?, ?, ?)",
      ['islem', hashedPassword, 'vendeur']
    );
    
    console.log(`Admin créé avec succès:
    Nom: islem
    Mot de passe: islem123 (à changer immédiatement)
    Role: vendeur`);
  } catch (error) {
    console.error('Erreur lors de la création admin:', error);
  } finally {
    // Fermeture explicite de la connexion
    db.close();
    // Ajout d'un délai pour permettre la fermeture
    setTimeout(() => process.exit(), 500);
  }
}

createAdmin();