const db = require('better-sqlite3')('./db/database.sqlite');

// Test de connexion directe
console.log('Tables disponibles :', 
  db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
);

// Test de requête
const produits = db.prepare('SELECT * FROM variantes_vrac LIMIT 5').all();
console.log('Exemple de données :', produits);

db.close();