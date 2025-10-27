import { Router } from 'express';
import { query, validationResult } from 'express-validator';
import { getPool } from '../lib/db';

const router = Router();

// Search vendors and menu items
router.get(
  '/',
  query('q').isString().isLength({ min: 1 }),
  query('category').optional().isString(),
  query('minPrice').optional().isInt({ min: 0 }),
  query('maxPrice').optional().isInt({ min: 0 }),
  query('available').optional().isBoolean(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const { q, category, minPrice, maxPrice, available } = req.query;
    const pool = getPool();
    
    try {
      // Search vendors
      let vendorQuery = 'SELECT * FROM vendors WHERE name LIKE :search OR description LIKE :search';
      const vendorParams: any = { search: `%${q}%` };
      
      if (category) {
        vendorQuery += ' AND category = :category';
        vendorParams.category = category;
      }
      
      const [vendors] = await pool.query(vendorQuery, vendorParams);
      
      // Search menu items
      let menuQuery = `
        SELECT mi.*, v.name as vendor_name, v.category as vendor_category
        FROM menu_items mi
        JOIN vendors v ON mi.vendor_id = v.id
        WHERE (mi.name LIKE :search OR mi.description LIKE :search)
      `;
      const menuParams: any = { search: `%${q}%` };
      
      if (minPrice) {
        menuQuery += ' AND mi.price_cents >= :minPrice';
        menuParams.minPrice = Number(minPrice);
      }
      
      if (maxPrice) {
        menuQuery += ' AND mi.price_cents <= :maxPrice';
        menuParams.maxPrice = Number(maxPrice);
      }
      
      if (available !== undefined) {
        menuQuery += ' AND mi.is_available = :available';
        menuParams.available = available === 'true' ? 1 : 0;
      }
      
      if (category) {
        menuQuery += ' AND v.category = :category';
        menuParams.category = category;
      }
      
      menuQuery += ' ORDER BY mi.name ASC';
      
      const [menuItems] = await pool.query(menuQuery, menuParams);
      
      // Get all unique categories for filtering
      const [categories] = await pool.query('SELECT DISTINCT category FROM vendors WHERE category IS NOT NULL');
      
      res.json({
        vendors: vendors as any[],
        menuItems: menuItems as any[],
        categories: categories as any[],
        query: q,
        filters: { category, minPrice, maxPrice, available }
      });
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ message: 'Search failed' });
    }
  }
);

// Get search suggestions/autocomplete
router.get('/suggestions', query('q').isString().isLength({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  
  const { q } = req.query;
  const pool = getPool();
  
  try {
    const search = `%${q}%`;
    
    // Get vendor names
    const [vendors] = await pool.query(
      'SELECT name, category FROM vendors WHERE name LIKE :search LIMIT 5',
      { search }
    );
    
    // Get menu item names
    const [menuItems] = await pool.query(
      'SELECT name FROM menu_items WHERE name LIKE :search LIMIT 5',
      { search }
    );
    
    res.json({
      vendors: vendors as any[],
      menuItems: menuItems as any[]
    });
  } catch (error) {
    console.error('Suggestions error:', error);
    res.status(500).json({ message: 'Failed to get suggestions' });
  }
});

export default router;

