import bcrypt from 'bcryptjs';
import { Role } from '../generated/prisma/enums';
import { prisma } from '../src/lib/prisma';
import 'dotenv/config';

async function main() {
  // 1. Clean the database (Optional, but helpful for re-runs)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.user.deleteMany();
  await prisma.location.deleteMany();
  await prisma.product.deleteMany();

  // 2. Create Locations
  const uk = await prisma.location.create({ data: { name: 'United Kingdom' } });
  const usa = await prisma.location.create({ data: { name: 'United States' } });
  const nga = await prisma.location.create({ data: { name: 'Nigeria' } });

  // 3. Create Products
  const laptop = await prisma.product.create({ data: { name: 'MacBook Pro', category: 'Electronics' } });
  const hoodie = await prisma.product.create({ data: { name: 'Tech Hoodie', category: 'Apparel' } });

  // 4. Create Admin
  const defaultPassword = process.env.DEFAULT_PASSWORD || 'Password123!';
  const saltRounds = 10;
  const password = await bcrypt.hash(defaultPassword, saltRounds);

  // Example: Create Admin with hashed password
  await prisma.user.upsert({
    where: { email: 'admin@ecommerce.com' },
    update: {},
    create: {
      email: 'admin@ecommerce.com',
      password,
      role: Role.ADMIN,
    },
  });

  // 5. Create Location Manager (Scoped to UK)
  await prisma.user.create({
    data: {
      email: 'uk_manager@ecommerce.com',
      role: Role.LOCATION_MANAGER,
      managedLocationId: uk.id,
      password,
    },
  });

  await prisma.user.create({
    data: {
      email: 'usa_manager@ecommerce.com',
      role: Role.LOCATION_MANAGER,
      managedLocationId: usa.id,
      password,
    },
  });

  // 6. Create Product Manager (Scoped to Electronics)
  await prisma.user.create({
    data: {
      email: 'electronics_boss@ecommerce.com',
      role: Role.PRODUCT_MANAGER,
      managedProductId: laptop.id,
      password,
    },
  });

  // 7. Create a Basic Customer with an Order
  await prisma.user.create({
    data: {
      email: 'customer1@gmail.com',
      role: Role.CUSTOMER,
      locationId: uk.id,
      password,
    },
  });
  await prisma.user.create({
    data: {
      email: 'customer2@gmail.com',
      role: Role.CUSTOMER,
      locationId: usa.id,
      password,
    },
  });
  await prisma.user.create({
    data: {
      email: 'customer3@gmail.com',
      role: Role.CUSTOMER,
      locationId: usa.id,
      password,
    },
  });
  await prisma.user.create({
    data: {
      email: 'customer4@gmail.com',
      role: Role.CUSTOMER,
      locationId: nga.id,
      password,
    },
  });
  const customer = await prisma.user.create({
    data: {
      email: 'customer@gmail.com',
      role: Role.CUSTOMER,
      locationId: uk.id,
      password,
    },
  });

  await prisma.order.create({
    data: {
      customerId: customer.id,
      locationId: uk.id,
      items: {
        create: [
          { productId: laptop.id, quantity: 1 },
          { productId: hoodie.id, quantity: 2 },
        ],
      },
    },
  });

//   await prisma.permission.create({
//     data: {
//       name: Role.ADMIN,
//       permissions: ['ALL_ACCESS'],
//     },
//   });
//   await prisma.permission.create({
//     data: {
//       name: Role.LOCATION_MANAGER,
//       permissions: ['READ:CUSTOMER:LOCATION', 'READ:ORDER:LOCATION', 'READ:PRODUCT:LOCATION'],
//     },
//   });
//   await prisma.permission.create({
//     data: {
//       name: Role.PRODUCT_MANAGER,
//       permissions: ['READ:CUSTOMER:PRODUCT', 'READ:ORDER:PRODUCT', 'READ:PRODUCT:PRODUCT'],
//     },
//   });
//   await prisma.permission.create({
//     data: {
//       name: Role.CUSTOMER,
//       permissions: ['READ_CUSTOMER', 'UPDATE_CUSTOMER'],
//     },
//   });

  console.log('Seed data created successfully! 🌱');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });