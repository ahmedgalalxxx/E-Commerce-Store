const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../../../database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening SQLite database:', err.message);
    } else {
        console.log('Connected to SQLite database at:', dbPath);
    }
});

module.exports = {
    query: (text, params = []) => {
        // Convert PostgreSQL $1, $2 to SQLite ?
        let sqliteText = text.replace(/\$\d+/g, '?');
        
        // Process params: Convert arrays to comma-separated strings for SQLite
        const processedParams = params.map(p => Array.isArray(p) ? p.join(',') : p);

        console.log(`Executing SQL: ${sqliteText.substring(0, 100)}${sqliteText.length > 100 ? '...' : ''}`);

        // Check if it's a query with RETURNING
        const hasReturning = sqliteText.toUpperCase().includes('RETURNING');

        if (hasReturning) {
            const upperText = sqliteText.toUpperCase();
            const isInsert = upperText.trim().startsWith('INSERT');
            const isUpdate = upperText.includes('UPDATE');
            const isDelete = upperText.includes('DELETE');

            // Remove RETURNING clause for compatibility
            sqliteText = sqliteText.split(/RETURNING/i)[0].trim();
            
            if (isInsert) {
                return new Promise((resolve, reject) => {
                    db.run(sqliteText, processedParams, function(err) {
                        if (err) {
                            console.error('Database run error (INSERT):', err.message);
                            return reject(err);
                        }
                        console.log('INSERT successful, lastID:', this.lastID);
                        resolve({ 
                            rows: [{ id: this.lastID }], 
                            rowCount: 1 
                        });
                    });
                });
            } else if (isUpdate || isDelete) {
                return new Promise((resolve, reject) => {
                    db.run(sqliteText, processedParams, function(err) {
                        if (err) {
                            console.error('Database run error (UPDATE/DELETE):', err.message);
                            return reject(err);
                        }
                        console.log(`${isUpdate ? 'UPDATE' : 'DELETE'} successful, changes:`, this.changes);
                        resolve({ 
                            rows: this.changes > 0 ? [{ id: params[params.length - 1] }] : [], 
                            rowCount: this.changes 
                        });
                    });
                });
            }
        }

        return new Promise((resolve, reject) => {
            db.all(sqliteText, processedParams, function(err, rows) {
                if (err) {
                    console.error('Database query error:', err.message);
                    return reject(err);
                }
                
                resolve({ 
                    rows: rows || [], 
                    rowCount: rows ? rows.length : 0 
                });
            });
        });
    }
};
