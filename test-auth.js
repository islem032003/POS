const db = require('./lib/db');  // ta connexion MySQL
const bcrypt = require('bcryptjs');

async function registerUser(nom, email, password) {
  try {
    // Générer un hash
    const hashedPassword = await bcrypt.hash(password, 10); // 10 = saltRounds

    // Insérer dans la base
    const sql = "INSERT INTO user (nom, email, password) VALUES (?, ?, ?)";
    const params = [nom, email, hashedPassword];

    await db.run(sql, params);
    console.log("Utilisateur ajouté avec succès !");
  } catch (err) {
    console.error("Erreur d'insertion :", err);
  }
}

// Exemple d'appel
registerUser("admin", "admin@gmail.com", "admin123");
