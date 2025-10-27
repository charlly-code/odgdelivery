# Seed Data Setup Complete

## Summary

I've created a comprehensive seed data script that populates your database with realistic vendors, menu items, and categories. Here's what has been implemented:

### Files Created/Modified

1. **server/scripts/seedData.ts** - Main seed data script
2. **server/src/lib/migrations.ts** - Added category column migration for vendors
3. **server/src/routes/vendors.ts** - Updated to return category field
4. **server/package.json** - Added `db:seed` script
5. **server/src/lib/db.ts** - Fixed default database name
6. **server/DATA_SETUP.md** - Documentation for using the seed data

### What Gets Seeded

The seed script creates 7 vendors across different categories:

1. **Bella's Italian Kitchen** (Italian) - 4 menu items
2. **Burger Palace** (Burgers) - 4 menu items  
3. **Sushi Masters** (Japanese) - 4 menu items
4. **Chicken Express** (Chicken) - 4 menu items
5. **Shawarma King** (Middle Eastern) - 4 menu items
6. **Grill House** (Grill) - 4 menu items
7. **Fresh Salad Bar** (Salads) - 4 menu items

Total: **28 menu items** with descriptions, prices (in cents), and images

### How to Run

1. Start the server to apply schema migrations:
   ```bash
   npm run dev
   ```

2. Once the server is running, stop it and seed the data:
   ```bash
   npm run db:seed
   ```

### Key Features

- **Realistic data**: Professional names, descriptions, and pricing
- **Categories**: Each vendor has a category (Italian, Burgers, Japanese, etc.)
- **Images**: Unsplash URLs for vendor images and menu items
- **Prices**: In cents (e.g., 4500 = 45.00)
- **Safe**: Clears existing data before inserting (with proper foreign key handling)

### Database Schema Updates

Added `category` column to `vendors` table via migrations to enable category filtering in the mobile app.

### Testing

After seeding, you can:
1. Start the server: `npm run dev`
2. Test API: `GET http://localhost:4000/vendors`
3. Test specific vendor menu: `GET http://localhost:4000/vendors/1/menu`
4. Open mobile app to see the real data displayed

The mobile app will now show:
- Real categories extracted from vendors
- Actual menu items with images
- Vendor information with descriptions

