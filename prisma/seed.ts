import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { categories } from "./data/categories";
import { wordsA1 } from "./data/words-a1";
import { wordsA2 } from "./data/words-a2";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding categories...");
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: cat,
    });
  }

  const allWords = [...wordsA1, ...wordsA2];
  console.log(`Seeding ${allWords.length} words...`);

  for (const word of allWords) {
    const { categorySlug, ...data } = word;
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });
    if (!category) {
      console.warn(`Category not found: ${categorySlug}`);
      continue;
    }

    const existing = await prisma.word.findFirst({
      where: { dutch: data.dutch, level: data.level, categoryId: category.id },
    });

    if (!existing) {
      await prisma.word.create({ data: { ...data, categoryId: category.id } });
    }
  }

  console.log("Seed complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
