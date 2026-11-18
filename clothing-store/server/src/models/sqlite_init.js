const db = require('../config/db');

const createTables = async () => {
    try {
        console.log('Initializing SQLite database schema...');

        // 1. Users
        await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                phone_number VARCHAR(20) NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'customer',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Products
        await db.query(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(50) NOT NULL,
                images TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                user_id INTEGER NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 3. Product Variants
        await db.query(`
            CREATE TABLE IF NOT EXISTS product_variants (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                stock INTEGER NOT NULL DEFAULT 0,
                color VARCHAR(50) NOT NULL,
                size VARCHAR(20) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            )
        `);

        // 4. Addresses
        await db.query(`
            CREATE TABLE IF NOT EXISTS addresses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                street VARCHAR(255) NOT NULL,
                city VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                country VARCHAR(100) NOT NULL,
                postal_code VARCHAR(20) NOT NULL,
                is_default BOOLEAN DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 5. Carts
        await db.query(`
            CREATE TABLE IF NOT EXISTS carts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL UNIQUE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 6. Cart Items
        await db.query(`
            CREATE TABLE IF NOT EXISTS cart_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cart_id INTEGER NOT NULL,
                product_variant_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
                FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
            )
        `);

        // 7. Wishlists
        await db.query(`
            CREATE TABLE IF NOT EXISTS wishlists (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL UNIQUE,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 8. Wishlist Items
        await db.query(`
            CREATE TABLE IF NOT EXISTS wishlist_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                wishlist_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(wishlist_id, product_id),
                FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            )
        `);

        // 9. Orders
        await db.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                status VARCHAR(20) NOT NULL DEFAULT 'pending',
                total DECIMAL(10, 2) NOT NULL,
                shipping_address_id INTEGER NOT NULL,
                payment_status VARCHAR(50) DEFAULT 'pending',
                coupon_code VARCHAR(50),
                discount_amount DECIMAL(10, 2) DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
                FOREIGN KEY (shipping_address_id) REFERENCES addresses(id) ON DELETE RESTRICT
            )
        `);

        // 10. Order Items
        await db.query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                product_variant_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE RESTRICT
            )
        `);

        // 11. Invoices
        await db.query(`
            CREATE TABLE IF NOT EXISTS invoices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL UNIQUE,
                amount DECIMAL(10, 2) NOT NULL,
                billing_address_id INTEGER NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (billing_address_id) REFERENCES addresses(id) ON DELETE RESTRICT
            )
        `);

        // 12. Coupons
        await db.query(`
            CREATE TABLE IF NOT EXISTS coupons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code VARCHAR(50) NOT NULL UNIQUE,
                discount_percentage INTEGER NOT NULL,
                expires_at DATETIME NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 13. Coupon Uses
        await db.query(`
            CREATE TABLE IF NOT EXISTS coupon_uses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                coupon_code VARCHAR(50) NOT NULL,
                used_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // 14. Reviews
        await db.query(`
            CREATE TABLE IF NOT EXISTS reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                rating INTEGER NOT NULL,
                comment TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, product_id),
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
            )
        `);

        // 15. Inventory Alerts
        await db.query(`
            CREATE TABLE IF NOT EXISTS inventory_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_variant_id INTEGER NOT NULL,
                alert_type VARCHAR(50) NOT NULL,
                message TEXT,
                is_resolved BOOLEAN DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                resolved_at DATETIME,
                FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
            )
        `);

        console.log('All tables checked or created successfully in SQLite.');

        // Add Demo Data if users table is empty
        const userCount = await db.query('SELECT COUNT(*) as count FROM users');
        if (userCount.rows[0].count === 0) {
            console.log('Seeding demo data...');
            
            // 1. Create Admin User
            await db.query(`
                INSERT INTO users (first_name, last_name, email, phone_number, password, role)
                VALUES ('Admin', 'Aura', 'admin@auraluxe.com', '1234567890', '$2a$10$b2AswgJfvLm76h9/QI9kZ.Oiz.NPudiUuQJsqw1EeCNzoX3IyvU12', 'admin')
            `);

            // 2. Add Demo Products
            const menProducts = [
                { name: 'OSLO LINEN OVERCOAT', desc: 'A premium heavy-weight linen blend coat for the transition seasons.', cat: 'Men', img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80' },
                { name: 'DESERT CHINO PANT', desc: 'Relaxed fit chinos made from organic Egyptian cotton.', cat: 'Men', img: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80' },
                { name: 'NOMAD KNIT SWEATER', desc: 'Hand-knitted oversized sweater in sand-washed merino wool.', cat: 'Men', img: 'https://images.unsplash.com/photo-1544923246-77307dd654ca?auto=format&fit=crop&w=800&q=80' }
            ];

            const womenProducts = [
                { name: 'AMBER SILK DRESS', desc: 'Flowing midi dress in 100% mulberry silk with a sunset gradient.', cat: 'Women', img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80' },
                { name: 'TERRACOTTA BLAZER', desc: 'Structured wool blazer in deep earth tones. Tailored fit.', cat: 'Women', img: 'https://images.unsplash.com/photo-1548624149-f7b31662df45?auto=format&fit=crop&w=800&q=80' },
                { name: 'LINEN WANDERER SKIRT', desc: 'High-waisted wrap skirt perfect for summer adventures.', cat: 'Women', img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80' }
            ];

            for (const p of [...menProducts, ...womenProducts]) {
                const res = await db.query(`
                    INSERT INTO products (name, description, category, images, user_id)
                    VALUES ($1, $2, $3, $4, 1)
                `, [p.name, p.desc, p.cat, p.img]);
                
                // Get the ID of the inserted product
                const lastIdRes = await db.query('SELECT last_insert_rowid() as id');
                const productId = lastIdRes.rows[0].id;

                // Add variants for each product
                const colors = ['Amber', 'Sand', 'Stone'];
                const sizes = ['S', 'M', 'L'];
                
                for (const color of colors) {
                    for (const size of sizes) {
                        await db.query(`
                            INSERT INTO product_variants (product_id, price, stock, color, size)
                            VALUES ($1, $2, $3, $4, $5)
                        `, [productId, 89.99 + (Math.random() * 50), 10 + Math.floor(Math.random() * 20), color, size]);
                    }
                }
            }
            console.log('Demo data seeded successfully.');
        }
    } catch (error) {
        console.error('Error creating SQLite tables:', error);
    }
};

module.exports = createTables;
