import 'dotenv/config';
import { createPoolConnection } from '../src/lib/db';
import { columnExists, tableExists } from '../src/lib/migrations';

async function applyMigrations() {
  const pool = await createPoolConnection();

  try {
    console.log('Checking and applying schema migrations...');

    // Check if vendors.category column exists
    const hasCategory = await columnExists(pool, 'vendors', 'category');
    
    if (!hasCategory) {
      console.log('Adding category column to vendors table...');
      await pool.query(`ALTER TABLE vendors ADD COLUMN category VARCHAR(100) NULL AFTER description`);
      console.log('✓ Category column added');
    } else {
      console.log('✓ Category column already exists');
    }

    // Check if categories table exists
    const hasCategoriesTable = await tableExists(pool, 'categories');
    
    if (!hasCategoriesTable) {
      console.log('Creating categories table...');
      await pool.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id INT AUTO_INCREMENT PRIMARY KEY,
          vendor_id INT NOT NULL,
          name VARCHAR(140) NOT NULL,
          sort_index INT NOT NULL DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (vendor_id) REFERENCES vendors(id)
        )`);
      console.log('✓ Categories table created');
    } else {
      console.log('✓ Categories table already exists');
    }

    // Check if menu_items has category_id
    const hasCategoryId = await columnExists(pool, 'menu_items', 'category_id');
    
    if (!hasCategoryId) {
      console.log('Adding category_id column to menu_items table...');
      await pool.query(`ALTER TABLE menu_items ADD COLUMN category_id INT NULL AFTER vendor_id`);
      console.log('✓ category_id column added');
    } else {
      console.log('✓ category_id column already exists');
    }

    // Check if menu_items has sort_index
    const hasSortIndex = await columnExists(pool, 'menu_items', 'sort_index');
    
    if (!hasSortIndex) {
      console.log('Adding sort_index column to menu_items table...');
      await pool.query(`ALTER TABLE menu_items ADD COLUMN sort_index INT NOT NULL DEFAULT 0 AFTER is_available`);
      console.log('✓ sort_index column added');
    } else {
      console.log('✓ sort_index column already exists');
    }

    console.log('\n✓ All migrations applied successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error applying migrations:', error);
    process.exit(1);
  }
}

applyMigrations();

