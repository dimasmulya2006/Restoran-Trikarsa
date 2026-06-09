const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');


async function main() {
  console.log('Seeding database...');

  // Create categories
  const makanan = await prisma.menuCategory.upsert({
    where: { id: 1 },
    update: { name: 'Makanan' },
    create: { id: 1, name: 'Makanan', description: 'Menu makanan utama' },
  });

  const appetizer = await prisma.menuCategory.upsert({
    where: { id: 2 },
    update: { name: 'Appetizer' },
    create: { id: 2, name: 'Appetizer', description: 'Hidangan pembuka' },
  });

  const minuman = await prisma.menuCategory.upsert({
    where: { id: 3 },
    update: { name: 'Minuman' },
    create: { id: 3, name: 'Minuman', description: 'Minuman segar' },
  });

  const dessert = await prisma.menuCategory.upsert({
    where: { id: 4 },
    update: { name: 'Dessert' },
    create: { id: 4, name: 'Dessert', description: 'Hidangan penutup' },
  });

  console.log('Categories created:', { makanan, appetizer, minuman, dessert });

  const menus = [
    { id: 1, name: 'Sop Buntut', price: 68000, categoryId: makanan.id, image: 'https://nibble-images.b-cdn.net/nibble/original_images/sop_buntut_enak_di_jakarta_01_9d26b2a816_aLncb5uoS.jfif?class=large', rating: 4.8, isBestSeller: true, isAvailable: true, stock: 50, description: 'Sop buntut gurih rempah hangat dengan topping tomat kentang dipadukan nasi.' },
    { id: 2, name: 'Iga Kuah Cabe Ijo', price: 70000, categoryId: makanan.id, image: 'https://img-global.cpcdn.com/recipes/0e109999699df4a0/1280x1280sq80/photo.webp', rating: 4.7, isBestSeller: true, isAvailable: true, stock: 50, description: 'Sup iga besar dengan kuah cabe ijo pedas gurih ala Thailand, termasuk nasi.' },
    { id: 3, name: 'Soto Betawi Iga Bakar', price: 68000, categoryId: makanan.id, image: 'https://img.merahputih.com/media/2016/09/11/XTlGiKNUox1473573007.jpg', rating: 4.9, isBestSeller: false, isAvailable: true, stock: 50, description: 'Soto betawi creamy gurih dengan iga bakar legit dan kenyal, termasuk nasi.' },
    { id: 4, name: 'Roasted Mediteranian Chicken', price: 68000, categoryId: makanan.id, image: 'https://cdn.pixabay.com/photo/2023/08/08/19/00/mediterranean-chicken-8178024_1280.jpg', rating: 4.6, isBestSeller: false, isAvailable: true, stock: 50, description: 'Ayam kebuli khas dengan nasi tomat sauce yang legit ala Nooma.' },
    { id: 5, name: 'Blackpepper Chicken Karaage', price: 42000, categoryId: makanan.id, image: 'https://www.justataste.com/wp-content/uploads/2010/01/black-pepper-chicken.jpg', rating: 4.5, isBestSeller: false, isAvailable: true, stock: 50, description: 'Nasi Ayam Lada Hitam original legit dengan daging juicy.' },
    { id: 6, name: 'Chicken Katsu Parmigiana', price: 46000, categoryId: makanan.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8PG6Bep89MUVCUywD9Tm0QcUaIU8AgR-qCQ&s', rating: 4.7, isBestSeller: true, isAvailable: true, stock: 50, description: 'Chicken katsu saus marinara dan keju moza gurih dengan nasi dan telur.' },
    { id: 7, name: 'Nasi Goreng Jawa', price: 46000, categoryId: makanan.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFBoEkU6mgcbAcEwd0ksn7um28N5j37JOU8A&s', rating: 4.8, isBestSeller: false, isAvailable: true, stock: 50, description: 'Nasi Goreng beras basmati rempah medok dengan udang fresh.' },
    { id: 8, name: 'Nasi Goreng Kencur Sate Lilit', price: 48000, categoryId: makanan.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSo44sT-hqfhbugxQu_HGOztWHTomBn-F055Q&s', rating: 4.7, isBestSeller: false, isAvailable: true, stock: 50, description: 'Nasi Goreng Kencur gurih berempah dengan sate lilit dan sambal matah.' },
    { id: 9, name: 'Ayam Goreng Rempah', price: 65000, categoryId: makanan.id, image: 'https://asset.kompas.com/crops/4Ak5qJ98JgR8vFBDRVDrqbV_DZY=/0x75:800x608/1200x800/data/photo/2021/01/15/600125ddf14f0.jpg', rating: 4.6, isBestSeller: false, isAvailable: true, stock: 50, description: 'Half Chicken dimasak rempah khusus dengan daging lembut.' },
    { id: 10, name: 'Bebek Goreng Madura', price: 50000, categoryId: makanan.id, image: 'https://samsaka.com/wp-content/uploads/2024/12/Bebek-Sinjay.webp', rating: 4.9, isBestSeller: true, isAvailable: true, stock: 50, description: 'Nasi bebek bumbu hitam rempah khusus, gurih pedas empuk.' },
    { id: 11, name: 'Loaded Truffle Fries', price: 38000, categoryId: appetizer.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSIlF6S-PrHfXeGOKDWhHNxHzi2jzz-cD5CtQ&s', rating: 4.5, isBestSeller: false, isAvailable: true, stock: 50, description: 'French fries renyah dengan taburan keju parmesan dan truffle oil.' },
    { id: 12, name: 'Crispy Mushroom', price: 30000, categoryId: appetizer.id, image: 'https://www.foraged.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2Fwd9gw2dqbhw3%2F3JMDTBbE9RvrUuYZLVWUKY%2F6525c55d1d74ba19296dcd41438370e3%2FStep_One.png&w=2048&q=75', rating: 4.6, isBestSeller: false, isAvailable: true, stock: 50, description: 'Jamur krispi renyah di luar lembut di dalam, disajikan dengan saus tartar.' },
    { id: 13, name: 'Es Kopi Susu Aren', price: 28000, categoryId: minuman.id, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/A_small_cup_of_coffee.JPG/640px-A_small_cup_of_coffee.JPG', rating: 4.9, isBestSeller: true, isAvailable: true, stock: 100, description: 'Kopi espresso dengan susu segar dan manisnya gula aren asli.' },
    { id: 14, name: 'Lychee Mojito', price: 35000, categoryId: minuman.id, image: 'https://mintandtwist.com/wp-content/uploads/2023/01/lychee-mojito.jpg', rating: 4.7, isBestSeller: false, isAvailable: true, stock: 100, description: 'Minuman segar dari perpaduan sirup leci, daun mint, dan air soda.' },
    { id: 15, name: 'Klepon Cake', price: 45000, categoryId: dessert.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQioZY9ne7mAgs9l6yR6fyXkdY0n9Hth22OqA&s', rating: 4.8, isBestSeller: true, isAvailable: true, stock: 50, description: 'Kue spons pandan lembut berlapis krim kelapa dan unti kelapa gula merah.' },
    { id: 16, name: 'Classic Tiramisu', price: 48000, categoryId: dessert.id, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-nqd4NKS1Z-tEMEthgyRnjSmwErkj0Amapg&s', rating: 4.8, isBestSeller: false, isAvailable: true, stock: 50, description: 'Dessert kopi klasik Italia dengan mascarpone dan ladyfingers.' },
  ];

  for (const menu of menus) {
    await prisma.menu.upsert({
      where: { id: menu.id },
      update: {
        name: menu.name,
        price: menu.price,
        categoryId: menu.categoryId,
        image: menu.image,
        rating: menu.rating,
        isBestSeller: menu.isBestSeller,
        isAvailable: menu.isAvailable,
        stock: menu.stock,
        description: menu.description,
      },
      create: menu,
    });
    console.log(`✔ Menu: ${menu.name}`);
  }

  // Seed users
  console.log('Seeding users...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const kitchenPassword = await bcrypt.hash('chef123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@trikarsa.com' },
    update: { password: adminPassword, qrCode: 'QR-ADMIN-TRIKARSA' },
    create: {
      name: 'Trikarsa Admin',
      email: 'admin@trikarsa.com',
      password: adminPassword,
      role: 'SUPER_ADMIN',
      qrCode: 'QR-ADMIN-TRIKARSA',
    },
  });

  const chef = await prisma.user.upsert({
    where: { email: 'kitchen@trikarsa.com' },
    update: { password: kitchenPassword, qrCode: 'QR-CHEF-TRIKARSA' },
    create: {
      name: 'Trikarsa Kitchen',
      email: 'kitchen@trikarsa.com',
      password: kitchenPassword,
      role: 'CHEF',
      qrCode: 'QR-CHEF-TRIKARSA',
    },
  });

  const kasirPassword = await bcrypt.hash('kasir123', 10);
  const kasir = await prisma.user.upsert({
    where: { email: 'kasir@trikarsa.com' },
    update: { password: kasirPassword, qrCode: 'QR-KASIR-TRIKARSA' },
    create: {
      name: 'Trikarsa Kasir',
      email: 'kasir@trikarsa.com',
      password: kasirPassword,
      role: 'CASHIER',
      qrCode: 'QR-KASIR-TRIKARSA',
    },
  });

  console.log('Users seeded:', { admin: admin.email, kitchen: chef.email, kasir: kasir.email });

  console.log('\n✅ Seeding completed! Database has', menus.length, 'menu items.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
