const bcrypt = require('bcryptjs');
const pool = require('./db');

async function seed() {
  const conn = await pool.getConnection();
  try {
    console.log('Seeding LootDrop gaming database...');

    const sellerHash = await bcrypt.hash('Seller@123', 10);
    const customerHash = await bcrypt.hash('Customer@123', 10);

    await conn.query(
      `INSERT IGNORE INTO users (username, email, password_hash, role) VALUES
       ('DemoSeller', 'seller@demo.com', ?, 'seller'),
       ('DemoCustomer', 'customer@demo.com', ?, 'customer')`,
      [sellerHash, customerHash]
    );

    const [[seller]] = await conn.query(
      `SELECT id FROM users WHERE email = 'seller@demo.com'`
    );

    const gamingProducts = [
      [1, seller.id, 'HyperPulse Wireless Gaming Headset', '7.1 Surround Sound, 50mm Neodymium Drivers, Detachable Noise-Canceling Mic, 40hr Battery, Low-Latency 2.4GHz Wireless', 'Headphones', 2500.00, 10],
      [2, seller.id, 'ApexStrike Pro Wireless Mouse', '26,000 DPI Optical Sensor, 58g Ultralight Shell, 8000Hz Polling Rate, Optical Switches, USB-C Paracord', 'Mice', 3500.00, 25],
      [3, seller.id, 'NovaView 27" 240Hz Gaming Monitor', '27-inch QHD IPS Panel, 240Hz Refresh Rate, 0.5ms GtG Response, HDR400, G-Sync & FreeSync Compatible', 'Monitors', 18999.00, 12],
      [4, seller.id, 'RTX 4070 Ti Super Gaming GPU', '16GB GDDR6X VRAM, Triple-Fan Vapor Chamber Cooling, DLSS 3.5 Frame Generation, Ray Tracing Cores', 'GPUs', 64999.00, 8],
      [5, seller.id, 'Ryzen 9 9950X Gaming CPU', '16 Cores / 32 Threads, Up to 5.7GHz Boost Clock, 80MB Cache, AM5 Socket, Unlocked for Overclocking', 'CPUs', 54999.00, 0],
      [6, seller.id, 'TitanCore Ergonomic Gaming Chair', '4D Adjustable Armrests, Breathable Carbon PU Leather, Magnetic Memory Foam Headrest, 165-Degree Recline', 'Gaming Chairs', 14999.00, 15],
    ];

    for (const [id, sellerId, name, desc, cat, price, stock] of gamingProducts) {
      await conn.query(
        `INSERT INTO products (id, seller_id, name, description, category, price, stock, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           category = VALUES(category),
           price = VALUES(price),
           stock = VALUES(stock),
           is_active = TRUE`,
        [id, sellerId, name, desc, cat, price, stock]
      );
    }

    await conn.query(
      `INSERT IGNORE INTO coupons (code, discount_percent, max_discount, expires_at, is_active) VALUES
       ('SAVE10', 10, 500.00, DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE),
       ('EXPIRED10', 10, 500.00, DATE_SUB(NOW(), INTERVAL 5 DAY), TRUE)`
    );

    console.log('LootDrop gaming seed completed!');
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    conn.release();
    await pool.end();
  }
}

seed();
