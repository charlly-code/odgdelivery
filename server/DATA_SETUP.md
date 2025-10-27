# Data Setup Instructions

## Seed Sample Data

This project includes a seed data script that populates the database with sample vendors, menu items, and categories.

### Prerequisites

1. Make sure you have the database running
2. Install dependencies: `npm install`
3. Build the project: `npm run build`

### Running the Seed Script

Run the following command to populate your database with sample data:

```bash
npm run db:seed
```

This will create:
- **7 vendors** across different categories (Italian, Burgers, Japanese, Chicken, Middle Eastern, Grill, Salads)
- **28 menu items** with descriptions, prices, and images
- **Categories** associated with each vendor

### What Gets Created

The seed script creates the following vendors:

1. **Bella's Italian Kitchen** (Italian) - Pizza and pasta dishes
2. **Burger Palace** (Burgers) - Classic burgers and fries
3. **Sushi Masters** (Japanese) - Sushi and Japanese cuisine
4. **Chicken Express** (Chicken) - Fried chicken and wings
5. **Shawarma King** (Middle Eastern) - Wraps and grilled meats
6. **Grill House** (Grill) - Steaks and barbecue
7. **Fresh Salad Bar** (Salads) - Healthy salads and bowls

### Important Notes

- The seed script **deletes existing vendors and menu items** before inserting new data
- Each vendor has a `category` field that helps filter them in the mobile app
- All prices are in cents (e.g., 4500 = 45.00)
- Menu items include realistic images from Unsplash

### Viewing the Data

After seeding, you can:
1. Start the server: `npm run dev`
2. Access the vendors API: `http://localhost:4000/vendors`
3. View vendor menus: `http://localhost:4000/vendors/{id}/menu`
4. Open the mobile app to see the data displayed

### Resetting Data

To clear and reseed the database:

```bash
npm run db:seed
```

The script will automatically clear existing data before inserting the sample data.

