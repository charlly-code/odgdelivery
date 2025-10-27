import { createPoolConnection } from '../src/lib/db';

async function seedData() {
  const pool = await createPoolConnection();

  try {
    console.log('Starting data seeding...');

    // Clear existing data (disable foreign key checks temporarily)
    console.log('Clearing existing data...');
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE menu_items');
    await pool.query('TRUNCATE TABLE categories');
    await pool.query('TRUNCATE TABLE vendors');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');

    // Insert vendors
    console.log('Inserting vendors...');
    const vendors = [
      {
        name: 'Bella\'s Italian Kitchen',
        description: 'Authentic Italian cuisine with fresh ingredients',
        image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
        category: 'Italian',
        is_open: 1,
        menuItems: [
          { name: 'Margherita Pizza', description: 'Classic pizza with tomato, mozzarella, and basil', price_cents: 4500, image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400' },
          { name: 'Spaghetti Carbonara', description: 'Creamy pasta with bacon and parmesan', price_cents: 5200, image_url: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400' },
          { name: 'Chicken Alfredo', description: 'Creamy chicken with fettuccine', price_cents: 5800, image_url: 'https://images.unsplash.com/photo-1614787880273-b4c29dd0c8ef?w=400' },
          { name: 'Caesar Salad', description: 'Fresh romaine lettuce with caesar dressing', price_cents: 3200, image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400' },
        ]
      },
      {
        name: 'Burger Palace',
        description: 'Juicy burgers and crispy fries',
        image_url: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=800',
        category: 'Burgers',
        is_open: 1,
        menuItems: [
          { name: 'Classic Burger', description: 'Beef patty with lettuce, tomato, and special sauce', price_cents: 3500, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400' },
          { name: 'Double Cheeseburger', description: 'Two beef patties with double cheese', price_cents: 4800, image_url: 'https://images.unsplash.com/photo-1606755962773-d324e788a531?w=400' },
          { name: 'Chicken Burger', description: 'Crispy chicken breast with mayo', price_cents: 4200, image_url: 'https://images.unsplash.com/photo-1606755962773-d324e788a531?w=400' },
          { name: 'Loaded Fries', description: 'Crispy fries with cheese and bacon', price_cents: 2800, image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400' },
        ]
      },
      {
        name: 'Sushi Masters',
        description: 'Fresh sushi and Japanese cuisine',
        image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
        category: 'Japanese',
        is_open: 1,
        menuItems: [
          { name: 'Salmon Sashimi', description: 'Fresh salmon sashimi', price_cents: 6500, image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400' },
          { name: 'California Roll', description: 'Crab, avocado, and cucumber roll', price_cents: 3800, image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400' },
          { name: 'Spicy Tuna Roll', description: 'Spicy tuna with sesame seeds', price_cents: 4200, image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400' },
          { name: 'Teriyaki Chicken Bowl', description: 'Grilled chicken with teriyaki sauce over rice', price_cents: 5800, image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
        ]
      },
      {
        name: 'Chicken Express',
        description: 'Crispy fried chicken and sides',
        image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800',
        category: 'Chicken',
        is_open: 1,
        menuItems: [
          { name: 'Fried Chicken Bucket', description: '8 pieces of crispy fried chicken', price_cents: 8500, image_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400' },
          { name: 'Spicy Chicken Wings', description: 'Hot and spicy chicken wings', price_cents: 4200, image_url: 'https://images.unsplash.com/photo-1527477396000-e77136f9ebcf?w=400' },
          { name: 'Chicken Sandwich', description: 'Crispy chicken fillet sandwich', price_cents: 3800, image_url: 'https://images.unsplash.com/photo-1606755962773-d324e788a531?w=400' },
          { name: 'Chicken Nuggets', description: '6 pieces of crispy chicken nuggets', price_cents: 3200, image_url: 'https://images.unsplash.com/photo-1527477396000-e77136f9ebcf?w=400' },
        ]
      },
      {
        name: 'Shawarma King',
        description: 'Middle Eastern wraps and platters',
        image_url: 'https://images.unsplash.com/photo-1629740067905-b1e49e6b8fd8?w=800',
        category: 'Middle Eastern',
        is_open: 1,
        menuItems: [
          { name: 'Chicken Shawarma', description: 'Marinated chicken with vegetables in pita', price_cents: 4500, image_url: 'https://images.unsplash.com/photo-1629740067905-b1e49e6b8fd8?w=400' },
          { name: 'Beef Shawarma', description: 'Tender beef shawarma wrap', price_cents: 5000, image_url: 'https://images.unsplash.com/photo-1629740067905-b1e49e6b8fd8?w=400' },
          { name: 'Falafel Wrap', description: 'Crispy falafel with hummus and tahini', price_cents: 3800, image_url: 'https://images.unsplash.com/photo-1573060689643-a578b3d83e6d?w=400' },
          { name: 'Mixed Grill Platter', description: 'Chicken and beef with rice and salad', price_cents: 7500, image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
        ]
      },
      {
        name: 'Grill House',
        description: 'Steaks and grilled meats',
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
        category: 'Grill',
        is_open: 1,
        menuItems: [
          { name: 'Ribeye Steak', description: 'Juicy ribeye with mashed potatoes', price_cents: 12000, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
          { name: 'Grilled Chicken', description: 'Herb-marinated grilled chicken breast', price_cents: 6800, image_url: 'https://images.unsplash.com/photo-1527477396000-e77136f9ebcf?w=400' },
          { name: 'BBQ Ribs', description: 'Tender pork ribs with BBQ sauce', price_cents: 8500, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400' },
          { name: 'Mixed Grill', description: 'Chicken, beef, and lamb with sides', price_cents: 9500, image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400' },
        ]
      },
      {
        name: 'Fresh Salad Bar',
        description: 'Healthy salads and bowls',
        image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
        category: 'Salads',
        is_open: 1,
        menuItems: [
          { name: 'Garden Salad', description: 'Mixed greens with vegetables', price_cents: 2800, image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
          { name: 'Caesar Salad', description: 'Romaine lettuce with caesar dressing and croutons', price_cents: 3200, image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400' },
          { name: 'Buddha Bowl', description: 'Quinoa, chickpeas, vegetables, and tahini', price_cents: 4500, image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400' },
          { name: 'Chicken Caesar Salad', description: 'Caesar salad with grilled chicken', price_cents: 4800, image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400' },
        ]
      }
    ];

    for (const vendor of vendors) {
      const [result] = await pool.query(
        'INSERT INTO vendors (name, description, image_url, is_open, category) VALUES (:name, :description, :image_url, :is_open, :category)',
        { name: vendor.name, description: vendor.description, image_url: vendor.image_url, is_open: vendor.is_open, category: vendor.category }
      );
      
      const vendorId = (result as any).insertId;
      console.log(`Created vendor: ${vendor.name} (ID: ${vendorId})`);

      // Insert menu items
      for (let i = 0; i < vendor.menuItems.length; i++) {
        const item = vendor.menuItems[i];
        await pool.query(
          'INSERT INTO menu_items (vendor_id, name, description, price_cents, image_url, is_available, sort_index) VALUES (:vendor_id, :name, :description, :price_cents, :image_url, :is_available, :sort_index)',
          {
            vendor_id: vendorId,
            name: item.name,
            description: item.description,
            price_cents: item.price_cents,
            image_url: item.image_url,
            is_available: 1,
            sort_index: i
          }
        );
      }
    }

    console.log('Data seeding completed successfully!');
    console.log(`Created ${vendors.length} vendors with menu items.`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();

