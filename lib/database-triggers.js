//-- Trigger après suppression d'un produit vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_vrac_delete
  AFTER DELETE ON produits_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_produit_vrac',
      'produits_vrac',
      OLD.id,
      'SUPPRESSION Produit vrac: ' || OLD.nom || 
      ' (ID: ' || OLD.id || ') - ' ||
      'Toutes les variantes associées ont été automatiquement supprimées',
      datetime('now')
    );
    
    -- Suppression automatique des variantes associées
    DELETE FROM variantes_vrac WHERE produit_id = OLD.id;
  END;
`);

//-- Trigger après modification d'un produit vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_vrac_update
  AFTER UPDATE ON produits_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'modification_produit_vrac',
      'produits_vrac',
      NEW.id,
      'MODIFICATION Produit vrac: ' || NEW.nom || 
      ' (ID: ' || NEW.id || ') - ' ||
      'Changements: ' || 
      CASE WHEN OLD.nom != NEW.nom THEN 'Nom: ' || OLD.nom || ' → ' || NEW.nom || '; ' ELSE '' END,
      datetime('now')
    );
  END;
`);
//-- Trigger après suppression d'un produit emballé
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_emballe_delete
  AFTER DELETE ON produits_emballes
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_produit_emballe',
      'produits_emballes',
      OLD.id,
      'SUPPRESSION Produit emballé: ' || OLD.nom || 
      ' (ID: ' || OLD.id || ') - ' ||
      'Toutes les variantes associées ont été automatiquement supprimées',
      datetime('now')
    );
    
    -- Suppression automatique des variantes associées
    DELETE FROM variantes_emballees WHERE produit_id = OLD.id;
  END;
`);

//-- Trigger après modification d'un produit emballé
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_produit_emballe_update
  AFTER UPDATE ON produits_emballes
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'modification_produit_emballe',
      'produits_emballes',
      NEW.id,
      'MODIFICATION Produit emballé: ' || NEW.nom || 
      ' (ID: ' || NEW.id || ') - ' ||
      'Changements: ' || 
      CASE WHEN OLD.nom != NEW.nom THEN 'Nom: ' || OLD.nom || ' → ' || NEW.nom || '; ' ELSE '' END,
      datetime('now')
    );
  END;
`);
//-- Trigger après suppression d'une variante vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_vrac_delete
  AFTER DELETE ON variantes_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_variante_vrac',
      'variantes_vrac',
      OLD.id,
      'SUPPRESSION Variante vrac: ' || OLD.type || 
      ' (ID: ' || OLD.id || 
      ', Produit parent: ' || (SELECT nom FROM produits_vrac WHERE id = OLD.produit_id) || ') - ' ||
      'Stock supprimé: ' || OLD.stock,
      datetime('now')
    );
  END;
`);

//-- Trigger après modification d'une variante vrac
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_vrac_update
  AFTER UPDATE ON variantes_vrac
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'modification_variante_vrac',
      'variantes_vrac',
      NEW.id,
      'MODIFICATION Variante vrac: ' || NEW.type || 
      ' (ID: ' || NEW.id || ') - ' ||
      'Changements: ' ||
      CASE WHEN OLD.type != NEW.type THEN 'Type: ' || OLD.type || ' → ' || NEW.type || '; ' ELSE '' END ||
      CASE WHEN OLD.prix_vente != NEW.prix_vente THEN 'Prix: ' || OLD.prix_vente || ' → ' || NEW.prix_vente || '; ' ELSE '' END ||
      CASE WHEN OLD.stock != NEW.stock THEN 'Stock: ' || OLD.stock || ' → ' || NEW.stock || '; ' ELSE '' END,
      datetime('now')
    );
  END;
`);
//-- Trigger après suppression d'une variante emballée
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_emballee_delete
  AFTER DELETE ON variantes_emballees
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_variante_emballee',
      'variantes_emballees',
      OLD.id,
      'SUPPRESSION Variante emballée: ' || OLD.code_barre || 
      ' (ID: ' || OLD.id || 
      ', Produit parent: ' || (SELECT nom FROM produits_emballes WHERE id = OLD.produit_id) || ') - ' ||
      'Stock supprimé: ' || OLD.stock,
      datetime('now')
    );
  END;
`);

//-- Trigger après modification d'une variante emballée
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_variante_emballee_update
  AFTER UPDATE ON variantes_emballees
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'modification_variante_emballee',
      'variantes_emballees',
      NEW.id,
      'MODIFICATION Variante emballée: ' || NEW.code_barre || 
      ' (ID: ' || NEW.id || ') - ' ||
      'Changements: ' ||
      CASE WHEN OLD.code_barre != NEW.code_barre THEN 'Code barre: ' || OLD.code_barre || ' → ' || NEW.code_barre || '; ' ELSE '' END ||
      CASE WHEN OLD.prix_vente != NEW.prix_vente THEN 'Prix: ' || OLD.prix_vente || ' → ' || NEW.prix_vente || '; ' ELSE '' END ||
      CASE WHEN OLD.stock != NEW.stock THEN 'Stock: ' || OLD.stock || ' → ' || NEW.stock || '; ' ELSE '' END ||
      CASE WHEN OLD.date_expiration != NEW.date_expiration THEN 'Expiration: ' || OLD.date_expiration || ' → ' || NEW.date_expiration || '; ' ELSE '' END,
      datetime('now')
    );
  END;
`);
//-- Trigger après suppression d'un ticket
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_delete
  AFTER DELETE ON tickets
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_ticket',
      'tickets',
      OLD.id,
      'SUPPRESSION Ticket #' || OLD.num || 
      ' (Montant: ' || OLD.montant || 
      ', Date: ' || OLD.date_ticket || ') - ' ||
      'Tous les articles associés ont été automatiquement supprimés',
      datetime('now')
    );
    
    -- Suppression automatique des articles associés
    DELETE FROM ticket_variantes_emballees WHERE ticket_id = OLD.id;
    DELETE FROM ticket_variantes_vrac WHERE ticket_id = OLD.id;
  END;
`);

//-- Trigger après modification d'un ticket
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_update
  AFTER UPDATE ON tickets
  BEGIN
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'modification_ticket',
      'tickets',
      NEW.id,
      'MODIFICATION Ticket #' || NEW.num || 
      ' (ID: ' || NEW.id || ') - ' ||
      'Changements: ' ||
      CASE WHEN OLD.montant != NEW.montant THEN 'Montant: ' || OLD.montant || ' → ' || NEW.montant || '; ' ELSE '' END ||
      CASE WHEN OLD.pret != NEW.pret THEN 'Prêt: ' || CASE WHEN OLD.pret THEN 'Oui' ELSE 'Non' END || ' → ' || CASE WHEN NEW.pret THEN 'Oui' ELSE 'Non' END || '; ' ELSE '' END,
      datetime('now')
    );
  END;
`);
//-- Trigger après suppression d'un article emballé d'un ticket
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_variante_emballee_delete
  AFTER DELETE ON ticket_variantes_emballees
  BEGIN
    -- Restauration du stock
    UPDATE variantes_emballees
    SET stock = stock + OLD.quantite
    WHERE id = OLD.variante_emballee_id;
    
    -- Mise à jour du montant du ticket
    UPDATE tickets
    SET montant = montant - (OLD.prix_vente * OLD.quantite)
    WHERE id = OLD.ticket_id;
    
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_article_emballe_ticket',
      'ticket_variantes_emballees',
      OLD.id,
      'SUPPRESSION Article du ticket #' || (SELECT num FROM tickets WHERE id = OLD.ticket_id) || 
      ': ' || (SELECT code_barre FROM variantes_emballees WHERE id = OLD.variante_emballee_id) || 
      ' x' || OLD.quantite || 
      ' (Remboursement: ' || (OLD.prix_vente * OLD.quantite) || ')',
      datetime('now')
    );
  END;
`);

//-- Trigger après suppression d'un article vrac d'un ticket
this.db.exec(`
  CREATE TRIGGER IF NOT EXISTS after_ticket_variante_vrac_delete
  AFTER DELETE ON ticket_variantes_vrac
  BEGIN
    -- Restauration du stock
    UPDATE variantes_vrac
    SET stock = stock + OLD.quantite
    WHERE id = OLD.variante_vrac_id;
    
    -- Mise à jour du montant du ticket
    UPDATE tickets
    SET montant = montant - (OLD.prix_vente * OLD.quantite)
    WHERE id = OLD.ticket_id;
    
    INSERT INTO historique (
      action_type, 
      table_affected, 
      record_id,
      description,
      timestamp
    )
    VALUES (
      'suppression_article_vrac_ticket',
      'ticket_variantes_vrac',
      OLD.id,
      'SUPPRESSION Article vrac du ticket #' || (SELECT num FROM tickets WHERE id = OLD.ticket_id) || 
      ': ' || (SELECT type FROM variantes_vrac WHERE id = OLD.variante_vrac_id) || 
      ' x' || OLD.quantite || 
      ' (Remboursement: ' || (OLD.prix_vente * OLD.quantite) || ')',
      datetime('now')
    );
  END;
`);