const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

class DB {
  constructor() {
    this.db = new Database('./db/database.sqlite', {
      verbose: console.log,
      fileMustExist: true
    });
    this.currentUser = null;
    this.initDatabase();
  }

  async initDatabase() {
  try {
    // Création des tables
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS user (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'vendeur',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS historique (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action_type TEXT NOT NULL,
        table_affected TEXT NOT NULL,
        record_id INTEGER,
        user_id INTEGER,
        description TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    this.createTriggers();

    // Créer un admin par défaut si aucun utilisateur existe
    if (!this.get("SELECT id FROM user LIMIT 1")) {
      const hashedPassword = await bcrypt.hash(
        process.env.DEFAULT_ADMIN_PASSWORD || 'admin123', 
        10
      );
      
      this.run(
        "INSERT INTO user (nom, password, role) VALUES (?, ?, ?)",
        [
          process.env.DEFAULT_ADMIN_NAME || 'admin',
          hashedPassword,
          'admin'
        ]
      );

      console.log('Compte admin par défaut créé');
      
      if (!process.env.DEFAULT_ADMIN_PASSWORD) {
        console.warn('⚠️ Attention: Mot de passe admin par défaut utilisé! Changez-le en production!');
      }
    }

    console.log('Base de données initialisée avec succès');
  } catch (error) {
    console.error('Erreur lors de l\'initialisation de la base de données:', error);
    throw error; // Propage l'erreur pour la gestion externe
  }
}

  createTriggers() {
    // Triggers existants (simplifiés)
 //-- 1. Trigger après insertion dans produits_vrac


    // il y a des trigger dans cette espaces 
  }

  // Méthodes utilisateur simplifiées
  async createUser(nom, password, role = 'vendeur') {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.run(
      "INSERT INTO user (nom, password, role) VALUES (?, ?, ?)",
      [nom, hashedPassword, role]
    );
  }

   async authenticate(nom, password) {
    const user = this.get("SELECT * FROM user WHERE nom = ?", [nom]);
    if (!user) return false;

    const isValid = await bcrypt.compare(password, user.password);
    if (isValid) {
      this.currentUser = user;
      return user;
    }
    return false;
  }

  // Méthodes CRUD de base
  all(sql, params = []) {
    return this.db.prepare(sql).all(...params);
  }

  get(sql, params = []) {
    return this.db.prepare(sql).get(...params);
  }

  run(sql, params = []) {
    return this.db.prepare(sql).run(...params);
  }

  close() {
    this.db.close();
  }
}

module.exports = DB;