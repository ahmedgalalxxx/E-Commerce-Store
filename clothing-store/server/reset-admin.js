const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

async function resetAdmin() {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    
    try {
        await db.query('UPDATE users SET password = $1 WHERE email = $2', [hash, 'admin@auraluxe.com']);
        console.log('Admin password reset to: admin123');
        process.exit(0);
    } catch (err) {
        console.error('Error resetting admin:', err);
        process.exit(1);
    }
}

resetAdmin();
