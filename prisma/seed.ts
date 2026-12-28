import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const categories = [
  { name: "Home & Living", slug: "home-living" },
  { name: "Accessories", slug: "accessories" },
  { name: "Wellness", slug: "wellness" },
  { name: "Stationery", slug: "stationery" }
];
const products = [
  { name: "Everyday Ceramic Cup", slug: "everyday-ceramic-cup", category: "home-living", price: 690, stock: 35, featured: true, image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&q=85", description: "A considered ceramic cup for everyday rituals." },
  { name: "Linen Market Tote", slug: "linen-market-tote", category: "accessories", price: 1250, stock: 20, featured: false, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900&q=85", description: "A practical carry-all for everyday errands." },
  { name: "Botanical Care Set", slug: "botanical-care-set", category: "wellness", price: 980, stock: 18, featured: true, image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85", description: "A simple set for a slower self-care routine." },
  { name: "Sculpted Table Vase", slug: "sculpted-table-vase", category: "home-living", price: 1490, stock: 12, featured: false, image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=900&q=85", description: "A sculptural accent for shelves and tables." },
  { name: "Soft Cotton Throw", slug: "soft-cotton-throw", category: "home-living", price: 2190, stock: 10, featured: false, image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85", description: "A soft layer for quiet evenings." },
  { name: "Minimal Desk Journal", slug: "minimal-desk-journal", category: "stationery", price: 450, stock: 50, featured: false, image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=900&q=85", description: "A clean notebook for ideas and plans." }
];
async function main() {
  for (const category of categories) await prisma.category.upsert({ where: { slug: category.slug }, update: category, create: category });
  for (const item of products) {
    const { category, image, ...data } = item;
    const categoryRecord = await prisma.category.findUniqueOrThrow({ where: { slug: category } });
    await prisma.product.upsert({
      where: { slug: data.slug },
      update: { ...data, status: "ACTIVE", images: [image], categoryId: categoryRecord.id },
      create: { ...data, status: "ACTIVE", images: [image], categoryId: categoryRecord.id }
    });
  }
}
main().finally(async () => prisma.$disconnect());
