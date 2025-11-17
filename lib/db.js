const Database = require('better-sqlite3');

class DB {
  constructor() {
    this.db = new Database('./db/database.sqlite', {
      verbose: console.log,
      fileMustExist: true
    });
    this.currentUser = null;
    this.initDatabase();
  }

  initDatabase() {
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
        this.run(
          "INSERT INTO user (nom, password, role) VALUES (?, ?, ?)",
          ['admin', 'admin123', 'admin'] // Mot de passe en clair pour le développement
        );
      }

      console.log('Base de données initialisée');
    } catch (error) {
      console.error('Erreur initialisation DB:', error);
    }
  }

  createTriggers() {
    // Triggers existants (simplifiés)
 //-- 1. Trigger après insertion dans produits_vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_vrac_insert
  AFTER INSERT ON produits_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_produit_vrac',
      'produits_vrac',
      NEW.id,
      'AJOUT Produit vrac: ' || NEW.nom || 
      ' (ID: ' || NEW.id || ')',
      datetime('now')
    );
  END;
`);

//-- 2. Trigger après insertion dans produits_emballes
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_emballe_insert
  AFTER INSERT ON produits_emballes
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_produit_emballe',
      'produits_emballes',
      NEW.id,
      'AJOUT Produit emballé: ' || NEW.nom || 
      ' (ID: ' || NEW.id || ')',
      datetime('now')
    );
  END;
`);

//-- 3. Trigger après insertion dans variantes_emballees
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_emballee_insert
  AFTER INSERT ON variantes_emballees
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_variante_emballee',
      'variantes_emballees',
      NEW.id,
      'AJOUT Variante emballée: ' || NEW.code_barre || 
      ' (ID: ' || NEW.id || 
      ', Produit: ' || (SELECT nom FROM produits_emballes WHERE id = NEW.produit_id) || 
      ', Prix: ' || NEW.prix_vente || ')',
      datetime('now')
    );
  END;
`);

//-- 4. Trigger après insertion dans variantes_vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_vrac_insert
  AFTER INSERT ON variantes_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_variante_vrac',
      'variantes_vrac',
      NEW.id,
      'AJOUT Variante vrac: ' || NEW.type || 
      ' (ID: ' || NEW.id || 
      ', Produit: ' || (SELECT nom FROM produits_vrac WHERE id = NEW.produit_id) || 
      ', Prix: ' || NEW.prix_vente || ')',
      datetime('now')
    );
  END;
`);

//-- 5. Trigger après insertion dans tickets
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_insert
  AFTER INSERT ON tickets
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'creation_ticket',
      'tickets',
      NEW.id,
      'NOUVEAU Ticket #' || NEW.num || 
      ' (Montant: ' || NEW.montant || 
      ', Prêt: ' || CASE WHEN NEW.pret THEN 'Oui' ELSE 'Non' END || ')',
      datetime('now')
    );
  END;
`);


//-- 6. Trigger après insertion dans ticket_variantes_emballees
this.db.exec(`
  
  CREATE TRIGGER IF NOT EXISTS after_ticket_variante_emballee_insert
  AFTER INSERT ON ticket_variantes_emballees
  BEGIN
    -- Mise à jour du stock
    UPDATE variantes_emballees
    SET stock = stock - NEW.quantite
    WHERE id = NEW.variante_emballee_id;
    
   
    
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_produit_emballe_ticket',
      'ticket_variantes_emballees',
      NEW.id,
      'AJOUT au ticket #' || (SELECT num FROM tickets WHERE id = NEW.ticket_id) || 
      ': ' || (SELECT code_barre FROM variantes_emballees WHERE id = NEW.variante_emballee_id) || 
      ' x' || NEW.quantite || 
      ' à ' || NEW.prix_vente || ' (Total: ' || (NEW.prix_vente * NEW.quantite) || ')',
      datetime('now')
    );
  END;
`);

//-- 7. Trigger après insertion dans ticket_variantes_vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_variante_vrac_insert
  AFTER INSERT ON ticket_variantes_vrac
  BEGIN
    -- Mise à jour du stock
    UPDATE variantes_vrac
    SET stock = stock - NEW.quantite
    WHERE id = NEW.variante_vrac_id;
    
    
    
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'ajout_produit_vrac_ticket',
      'ticket_variantes_vrac',
      NEW.id,
      'AJOUT Vrac au ticket #' || (SELECT num FROM tickets WHERE id = NEW.ticket_id) || 
      ': ' || (SELECT type FROM variantes_vrac WHERE id = NEW.variante_vrac_id) || 
      ' x' || NEW.quantite || 
      ' à ' || NEW.prix_vente || ' (Total: ' || (NEW.prix_vente * NEW.quantite) || ')',
      datetime('now')
    );
  END;
`);

    // Ajoutez vos autres triggers ici...
  }

  // Méthodes utilisateur simplifiées
  createUser(nom, password, role = 'vendeur') {
    return this.run(
      "INSERT INTO user (nom, password, role) VALUES (?, ?, ?)",
      [nom, password, role] // Stockage direct du mot de passe (à remplacer en production)
    );
  }

  authenticate(nom, password) {
    const user = this.get("SELECT * FROM user WHERE nom = ?", [nom]);
    if (user && user.password === password) { // Comparaison simple (non sécurisée)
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