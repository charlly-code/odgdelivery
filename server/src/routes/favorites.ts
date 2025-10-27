import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Get user's favorite vendors
router.get('/vendors', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  
  try {
    const [rows] = await pool.query(
      `SELECT v.id, v.name, v.description, v.image_url, v.category,
              f.created_at as favorited_at
       FROM favorites_vendors f
       JOIN vendors v ON f.vendor_id = v.id
       WHERE f.user_id = :userId
       ORDER BY f.created_at DESC`,
      { userId }
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching favorite vendors:', error);
    res.status(500).json({ message: 'Failed to fetch favorites' });
  }
});

// Add vendor to favorites
router.post('/vendors/:vendorId', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const vendorId = Number(req.params.vendorId);
  const pool = getPool();
  
  try {
    // Check if already favorited
    const [existing] = await pool.query(
      'SELECT id FROM favorites_vendors WHERE user_id = :userId AND vendor_id = :vendorId',
      { userId, vendorId }
    );
    
    if ((existing as any[]).length > 0) {
      return res.status(200).json({ message: 'Already in favorites', favorited: true });
    }
    
    await pool.query(
      'INSERT INTO favorites_vendors (user_id, vendor_id) VALUES (:userId, :vendorId)',
      { userId, vendorId }
    );
    
    res.json({ message: 'Added to favorites', favorited: true });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({ message: 'Failed to add to favorites' });
  }
});

// Remove vendor from favorites
router.delete('/vendors/:vendorId', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const vendorId = Number(req.params.vendorId);
  const pool = getPool();
  
  try {
    await pool.query(
      'DELETE FROM favorites_vendors WHERE user_id = :userId AND vendor_id = :vendorId',
      { userId, vendorId }
    );
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({ message: 'Failed to remove from favorites' });
  }
});

// Get user's favorite menu items
router.get('/menu-items', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  
  try {
    const [rows] = await pool.query(
      `SELECT mi.id, mi.name, mi.description, mi.price_cents, mi.image_url,
              v.id as vendor_id, v.name as vendor_name,
              f.created_at as favorited_at
       FROM favorites_menu_items f
       JOIN menu_items mi ON f.menu_item_id = mi.id
       JOIN vendors v ON mi.vendor_id = v.id
       WHERE f.user_id = :userId
       ORDER BY f.created_at DESC`,
      { userId }
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching favorite menu items:', error);
    res.status(500).json({ message: 'Failed to fetch favorites' });
  }
});

// Add menu item to favorites
router.post('/menu-items/:menuItemId', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const menuItemId = Number(req.params.menuItemId);
  const pool = getPool();
  
  try {
    // Check if already favorited
    const [existing] = await pool.query(
      'SELECT id FROM favorites_menu_items WHERE user_id = :userId AND menu_item_id = :menuItemId',
      { userId, menuItemId }
    );
    
    if ((existing as any[]).length > 0) {
      return res.status(200).json({ message: 'Already in favorites', favorited: true });
    }
    
    await pool.query(
      'INSERT INTO favorites_menu_items (user_id, menu_item_id) VALUES (:userId, :menuItemId)',
      { userId, menuItemId }
    );
    
    res.json({ message: 'Added to favorites', favorited: true });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({ message: 'Failed to add to favorites' });
  }
});

// Remove menu item from favorites
router.delete('/menu-items/:menuItemId', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const menuItemId = Number(req.params.menuItemId);
  const pool = getPool();
  
  try {
    await pool.query(
      'DELETE FROM favorites_menu_items WHERE user_id = :userId AND menu_item_id = :menuItemId',
      { userId, menuItemId }
    );
    
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({ message: 'Failed to remove from favorites' });
  }
});

// Check if vendor is favorited
router.get('/vendors/:vendorId/check', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const vendorId = Number(req.params.vendorId);
  const pool = getPool();
  
  try {
    const [rows] = await pool.query(
      'SELECT id FROM favorites_vendors WHERE user_id = :userId AND vendor_id = :vendorId',
      { userId, vendorId }
    );
    
    res.json({ favorited: (rows as any[]).length > 0 });
  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({ message: 'Failed to check favorite status' });
  }
});

// Check if menu item is favorited
router.get('/menu-items/:menuItemId/check', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const menuItemId = Number(req.params.menuItemId);
  const pool = getPool();
  
  try {
    const [rows] = await pool.query(
      'SELECT id FROM favorites_menu_items WHERE user_id = :userId AND menu_item_id = :menuItemId',
      { userId, menuItemId }
    );
    
    res.json({ favorited: (rows as any[]).length > 0 });
  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({ message: 'Failed to check favorite status' });
  }
});

export default router;


