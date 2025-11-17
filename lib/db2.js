const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

class DB {
  constructor() {
    this.db = new Database('./db/database.sqlite', {
      verbose: console.log,
      fileMustExist: true,
      timeout: 5000
    });
    this.currentUser = null;
    this.initDatabase();
  }

  async initDatabase() {
    try {
      // Création des tables avec compatibilité
      this.db.exec(`
        -- Table utilisateur principale
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          role TEXT DEFAULT 'vendeur',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Vue de compatibilité pour l'ancien code
        CREATE VIEW IF NOT EXISTS user AS SELECT * FROM users;

        -- Tables pour les produits
        CREATE TABLE IF NOT EXISTS produits_vrac (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          prix_vente REAL NOT NULL,
          stock REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS produits_emballes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nom TEXT NOT NULL,
          prix_vente REAL NOT NULL,
          stock INTEGER NOT NULL
        );

        -- Table pour les tickets
        CREATE TABLE IF NOT EXISTS tickets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          num TEXT NOT NULL,
          montant REAL NOT NULL,
          date_ticket DATETIME DEFAULT CURRENT_TIMESTAMP,
          pret BOOLEAN DEFAULT FALSE
        );

        -- Table historique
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
      await this.ensureAdminUser();
      
      console.log('Base de données initialisée avec succès');
    } catch (error) {
      console.error('Erreur initialisation DB:', error);
      throw error;
    }
  }

  async ensureAdminUser() {
    const adminExists = this.get("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(
        process.env.DEFAULT_ADMIN_PASSWORD || 'admin123', 
        10
      );
      
      this.run(
        "INSERT INTO users (nom, password, role) VALUES (?, ?, ?)",
        ['admin', hashedPassword, 'admin']
      );
      console.log('Compte admin créé');
    }
  }

  createTriggers() {
    // Vos triggers existants (gardez cette partie identique)
    // [Coller ici tous vos triggers existants]
  }

  // Méthodes d'authentification
  async authenticate(nom, password) {
    try {
      const user = this.get("SELECT * FROM users WHERE nom = ?", [nom]);
      if (!user) return null;

      const isValid = await bcrypt.compare(password, user.password);
      return isValid ? user : null;
    } catch (error) {
      console.error('Erreur auth:', error);
      return null;
    }
  }

  // Méthodes pour les produits (résout l'erreur JSON)
  async getAllProduits() {
    try {
      return this.db.transaction(() => {
        const vrac = this.all("SELECT *, 'vrac' as type FROM produits_vrac");
        const emballes = this.all("SELECT *, 'emballé' as type FROM produits_emballes");
        return [...vrac, ...emballes];
      })();
    } catch (error) {
      console.error('Erreur getProduits:', error);
      return [];
    }
  }

  // Méthodes pour les tickets
  async getTicketsAujourdhui() {
    try {
      return this.all(`
        SELECT * FROM tickets 
        WHERE date(date_ticket) = date('now')
        ORDER BY date_ticket DESC
      `);
    } catch (error) {
      console.error('Erreur getTickets:', error);
      return [];
    }
  }

  // Méthodes CRUD de base avec gestion d'erreur
  all(sql, params = []) {
    try {
      return this.db.prepare(sql).all(...params);
    } catch (error) {
      console.error('Erreur DB.all:', error, { sql, params });
      return [];
    }
  }

  get(sql, params = []) {
    try {
      return this.db.prepare(sql).get(...params);
    } catch (error) {
      console.error('Erreur DB.get:', error, { sql, params });
      return null;
    }
  }

  run(sql, params = []) {
    try {
      return this.db.prepare(sql).run(...params);
    } catch (error) {
      console.error('Erreur DB.run:', error, { sql, params });
      throw error;
    }
  }

  close() {
    try {
      if (this.db.open) {
        this.db.close();
      }
    } catch (error) {
      console.error('Erreur fermeture DB:', error);
    }
  }
}

module.exports = new DB();