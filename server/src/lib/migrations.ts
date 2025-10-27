import type { Pool } from 'mysql2/promise';

export async function columnExists(pool: Pool, table: string, column: string): Promise<boolean> {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table AND COLUMN_NAME = :column`,
    { table, column }
  );
  const r = rows as Array<{ cnt: number }>;
  return (r[0]?.cnt ?? 0) > 0;
}

export async function tableExists(pool: Pool, table: string): Promise<boolean> {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = :table`,
    { table }
  );
  const r = rows as Array<{ cnt: number }>;
  return (r[0]?.cnt ?? 0) > 0;
}

export async function ensureSchemaUpgrades(pool: Pool): Promise<void> {
  // Ensure categories table exists (used by vendor routes)
  if (!(await tableExists(pool, 'categories'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vendor_id INT NOT NULL,
        name VARCHAR(140) NOT NULL,
        sort_index INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // Seed a default vendor if none exists to satisfy FK constraints during initial setup
  try {
    const [[vendorCount]]: any = await pool.query('SELECT COUNT(*) AS cnt FROM vendors');
    if (Number(vendorCount?.cnt ?? 0) === 0) {
      await pool.query("INSERT INTO vendors (name, description, is_open) VALUES ('Demo Vendor', 'Initial demo vendor', 1)");
    }
  } catch {}

  // vendors.category
  if (!(await columnExists(pool, 'vendors', 'category'))) {
    await pool.query(`ALTER TABLE vendors ADD COLUMN category VARCHAR(100) NULL AFTER description`);
  }

  // menu_items.category_id
  if (!(await columnExists(pool, 'menu_items', 'category_id'))) {
    await pool.query(`ALTER TABLE menu_items ADD COLUMN category_id INT NULL AFTER vendor_id`);
  }
  // menu_items.sort_index
  if (!(await columnExists(pool, 'menu_items', 'sort_index'))) {
    await pool.query(`ALTER TABLE menu_items ADD COLUMN sort_index INT NOT NULL DEFAULT 0 AFTER is_available`);
  }

  // email_verification_codes table
  if (!(await tableExists(pool, 'email_verification_codes'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_verification_codes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        email VARCHAR(190) NOT NULL,
        code VARCHAR(12) NOT NULL,
        used TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // password_reset_codes table
  if (!(await tableExists(pool, 'password_reset_codes'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS password_reset_codes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        email VARCHAR(190) NOT NULL,
        code VARCHAR(12) NOT NULL,
        used TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // modifier_groups
  if (!(await tableExists(pool, 'modifier_groups'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS modifier_groups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vendor_id INT NOT NULL,
        name VARCHAR(140) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // modifier_options
  if (!(await tableExists(pool, 'modifier_options'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS modifier_options (
        id INT AUTO_INCREMENT PRIMARY KEY,
        group_id INT NOT NULL,
        name VARCHAR(140) NOT NULL,
        price_cents INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES modifier_groups(id)
      )`);
  }

  // menu_item_modifier_groups link
  if (!(await tableExists(pool, 'menu_item_modifier_groups'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS menu_item_modifier_groups (
        menu_item_id INT NOT NULL,
        group_id INT NOT NULL,
        PRIMARY KEY (menu_item_id, group_id),
        FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
        FOREIGN KEY (group_id) REFERENCES modifier_groups(id) ON DELETE CASCADE
      )`);
  }

  // vendor_branding
  if (!(await tableExists(pool, 'vendor_branding'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vendor_branding (
        vendor_id INT PRIMARY KEY,
        logo_url VARCHAR(512) NULL,
        banner_url VARCHAR(512) NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // vendor_bank_accounts
  if (!(await tableExists(pool, 'vendor_bank_accounts'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vendor_bank_accounts (
        vendor_id INT PRIMARY KEY,
        bank_name VARCHAR(140) NOT NULL,
        account_number VARCHAR(60) NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // vendor_hours
  if (!(await tableExists(pool, 'vendor_hours'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vendor_hours (
        vendor_id INT NOT NULL,
        day_of_week TINYINT NOT NULL,
        open_time VARCHAR(5) NOT NULL,
        close_time VARCHAR(5) NOT NULL,
        PRIMARY KEY (vendor_id, day_of_week),
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // order_ratings
  if (!(await tableExists(pool, 'order_ratings'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        user_id INT NOT NULL,
        rating INT NOT NULL,
        comment TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_order_user (order_id, user_id),
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // driver_ratings
  if (!(await tableExists(pool, 'driver_ratings'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS driver_ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        user_id INT NOT NULL,
        driver_id INT NULL,
        rating INT NOT NULL,
        comment TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_driver_order_user (order_id, user_id),
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // rider locations for GPS tracking
  if (!(await tableExists(pool, 'rider_locations'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS rider_locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        rider_id INT NOT NULL,
        order_id INT NULL,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_rider_order (rider_id, order_id),
        FOREIGN KEY (rider_id) REFERENCES users(id),
        FOREIGN KEY (order_id) REFERENCES orders(id)
      )`);
  }

  // order status history
  if (!(await tableExists(pool, 'order_status_history'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_status_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        status VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      )`);
  }

  // fees config + audit
  if (!(await tableExists(pool, 'fee_config_versions'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS fee_config_versions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        version INT NOT NULL,
        platform_fee_bps INT NOT NULL DEFAULT 0,
        delivery_fee_cents INT NOT NULL DEFAULT 0,
        surge_multiplier DECIMAL(5,2) NOT NULL DEFAULT 1.00,
        notes VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_fee_version (version)
      )`);
  }
  if (!(await tableExists(pool, 'fee_audit_logs'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS fee_audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        actor VARCHAR(120) NOT NULL,
        action VARCHAR(120) NOT NULL,
        details TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`);
  }

  // system settings
  if (!(await tableExists(pool, 'system_settings'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS system_settings (
        ` + '`key`' + ` VARCHAR(120) PRIMARY KEY,
        ` + '`value`' + ` VARCHAR(255) NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`);
  }

  // geo tables
  if (!(await tableExists(pool, 'universities'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS universities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(190) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`);
  }
  if (!(await tableExists(pool, 'campuses'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS campuses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        university_id INT NOT NULL,
        name VARCHAR(190) NOT NULL,
        boundary_json TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (university_id) REFERENCES universities(id)
      )`);
  }
  if (!(await tableExists(pool, 'delivery_zones'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS delivery_zones (
        id INT AUTO_INCREMENT PRIMARY KEY,
        campus_id INT NOT NULL,
        name VARCHAR(190) NOT NULL,
        boundary_json TEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (campus_id) REFERENCES campuses(id)
      )`);
  }

  // campaigns
  if (!(await tableExists(pool, 'campaigns'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS campaigns (
        id INT AUTO_INCREMENT PRIMARY KEY,
        audience VARCHAR(120) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`);
  }

  // payouts
  if (!(await tableExists(pool, 'payouts'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS payouts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vendor_id INT NOT NULL,
        amount_cents INT NOT NULL,
        status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
        reference VARCHAR(190) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        paid_at TIMESTAMP NULL,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id)
      )`);
  }

  // refunds
  if (!(await tableExists(pool, 'refunds'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS refunds (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        user_id INT NOT NULL,
        amount_cents INT NOT NULL,
        reason TEXT NULL,
        status ENUM('requested','approved','processed','rejected') NOT NULL DEFAULT 'requested',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        processed_at TIMESTAMP NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // coupons table (simple demo)
  if (!(await tableExists(pool, 'coupons'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS coupons (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) UNIQUE NOT NULL,
        discount_bps INT NOT NULL DEFAULT 0,
        active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`);
    try { await pool.query("INSERT IGNORE INTO coupons (code, discount_bps, active) VALUES ('DEMO10', 1000, 1)"); } catch {}
  }

  // extend orders for schedule + coupon
  if (!(await columnExists(pool, 'orders', 'scheduled_date'))) {
    await pool.query(`ALTER TABLE orders ADD COLUMN scheduled_date DATE NULL AFTER total_cents`);
  }
  if (!(await columnExists(pool, 'orders', 'scheduled_time'))) {
    await pool.query(`ALTER TABLE orders ADD COLUMN scheduled_time VARCHAR(5) NULL AFTER scheduled_date`);
  }
  if (!(await columnExists(pool, 'orders', 'coupon_code'))) {
    await pool.query(`ALTER TABLE orders ADD COLUMN coupon_code VARCHAR(50) NULL AFTER scheduled_time`);
  }

  // device tokens
  if (!(await tableExists(pool, 'device_tokens'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS device_tokens (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        platform ENUM('ios','android') NOT NULL,
        token VARCHAR(300) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_token (user_id, token),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // addresses
  if (!(await tableExists(pool, 'addresses'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS addresses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        label VARCHAR(100) NOT NULL,
        address_text VARCHAR(255) NOT NULL,
        is_default TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // support_messages
  if (!(await tableExists(pool, 'support_messages'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS support_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }

  // app messages (user <-> support or peer chat)
  if (!(await tableExists(pool, 'messages'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sender_id INT NOT NULL,
        receiver_id INT NULL,
        room VARCHAR(120) NULL,
        body TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_room (room),
        INDEX idx_receiver (receiver_id),
        FOREIGN KEY (sender_id) REFERENCES users(id)
      )`);
  }

  // notifications table
  if (!(await tableExists(pool, 'notifications'))) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(190) NOT NULL,
        body TEXT NOT NULL,
        read_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_created (user_id, created_at),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`);
  }
}


