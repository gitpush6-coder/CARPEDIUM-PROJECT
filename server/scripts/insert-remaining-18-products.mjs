import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import Category from '../src/models/Category.js';
import Product from '../src/models/Product.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientPublicDir = path.resolve(__dirname, '../../client/public');

const APPROVED_SIZES = ['X', 'XL', 'L', 'M'];

export const REMAINING_18_PRODUCTS = [
  // Hoodies & Sweats (8 remaining)
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-HDY-002',
    slug: 'drop-shoulder-hoodie-midnight',
    name: 'Drop-Shoulder Pullover Hoodie — Midnight Black',
    price: 1120,
    colors: ['Midnight Black'],
    image: '/images/generated-products/hoodie-01.webp',
    shortDescription: 'Oversized drop-shoulder pullover hoodie in midnight black.',
    description: 'A relaxed midnight black pullover hoodie with a structured hood and spacious front/back print areas.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-CRW-002',
    slug: 'streetwear-hoodie-forest-green',
    name: 'Streetwear Pullover Hoodie — Forest Green',
    price: 980,
    colors: ['Forest Green'],
    image: '/images/generated-products/hoodie-03.webp',
    shortDescription: 'Relaxed pullover hoodie in deep forest green.',
    description: 'A deep forest green streetwear hoodie with clean tonal stitching engineered for studio prints and embroidery.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-HDY-004',
    slug: 'heavy-hooded-pullover-cocoa',
    name: 'Heavy Hooded Pullover — Warm Cocoa',
    price: 1220,
    colors: ['Warm Cocoa'],
    image: '/images/generated-products/hoodie-04.webp',
    shortDescription: 'Warm cocoa heavyweight hooded layer for custom runs.',
    description: 'A warm cocoa hooded outerwear pullover tailored for clean sleeve and left-chest custom branding.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-CRW-004',
    slug: 'studio-boxy-hoodie-cobalt-blue',
    name: 'Studio Boxy Pullover Hoodie — Cobalt Blue',
    price: 940,
    colors: ['Cobalt Blue'],
    image: '/images/generated-products/hoodie-06.webp',
    shortDescription: 'Clean boxy-fit pullover hoodie in vibrant cobalt blue.',
    description: 'A clean cobalt blue boxy pullover hoodie calibrated for crisp white DTF graphics and studio emblems.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-HDY-005',
    slug: 'studio-sweatshirt-chalk-white',
    name: 'No-Drawcord Studio Sweatshirt — Chalk White',
    price: 1080,
    colors: ['Chalk White'],
    image: '/images/generated-products/hoodie-07.webp',
    shortDescription: 'Clean minimalist crewneck sweatshirt in chalk white.',
    description: 'A crisp chalk white crewneck sweatshirt designed for high-contrast custom illustrations and typography.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-HDY-006',
    slug: 'minimalist-hoodie-heather-grey',
    name: 'Minimalist Pullover Hoodie — Heather Grey',
    price: 1040,
    colors: ['Heather Grey'],
    image: '/images/generated-products/hoodie-08.webp',
    shortDescription: 'Classic relaxed streetwear hoodie in heather grey.',
    description: 'A structured heather grey pullover hoodie tailored for streetwear drops, chest logos and tonal back prints.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-CRW-005',
    slug: 'archival-knit-pullover-espresso',
    name: 'Archival Knit Crew Pullover — Espresso',
    price: 990,
    colors: ['Espresso'],
    image: '/images/generated-products/hoodie-09.webp',
    shortDescription: 'Textured rib-knit crew pullover in dark espresso.',
    description: 'A textured archival knit pullover in deep espresso crafted for subtle studio monograms.',
  },
  {
    categorySlug: 'hoodies-sweats',
    SKU: 'CD-HDY-007',
    slug: 'atelier-fleece-hoodie-mist-grey',
    name: 'Atelier Fleece Hoodie — Mist Grey',
    price: 1275,
    colors: ['Mist Grey'],
    image: '/images/generated-products/hoodie-10.webp',
    shortDescription: 'Minimalist fleece pullover hoodie in cool mist grey.',
    description: 'A cool mist grey fleece hoodie offering generous front-chest and full-back custom print placement zones.',
  },

  // Merchandise (10 remaining)
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-001',
    slug: 'canvas-carryall-tote-sand',
    name: 'Structured Canvas Carryall Tote — Sand',
    price: 910,
    colors: ['Sand'],
    image: '/images/generated-products/merchandise-01.webp',
    shortDescription: 'Heavyweight everyday carryall canvas tote in warm sand.',
    description: 'A structured sand canvas carryall tote ready for custom studio screen prints and corporate event kits.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-002',
    slug: 'insulated-studio-bottle-olive',
    name: 'Insulated Matte Studio Bottle — Olive',
    price: 950,
    colors: ['Olive'],
    image: '/images/generated-products/merchandise-02.webp',
    shortDescription: 'Matte olive insulated bottle with tonal screw cap.',
    description: 'A minimalist matte olive studio bottle built for custom corporate branding and welcome kits.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-003',
    slug: 'stainless-bottle-brushed-steel',
    name: 'Double-Wall Stainless Bottle — Brushed Steel',
    price: 995,
    colors: ['Brushed Steel'],
    image: '/images/generated-products/merchandise-03.webp',
    shortDescription: 'Brushed stainless steel reusable bottle with loop cap.',
    description: 'A minimalist brushed steel bottle suited for custom studio wraps, launch kits and team merchandise.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-004',
    slug: 'knit-apparel-bundle-charcoal',
    name: 'Curated Knit Beanie & Apparel Bundle — Charcoal',
    price: 1050,
    colors: ['Charcoal'],
    image: '/images/generated-products/merchandise-04.webp',
    shortDescription: 'Coordinated knitwear & seasonal merch gift bundle.',
    description: 'A curated knit accessories and apparel merchandise set prepared for custom studio gifting programs.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-005',
    slug: 'hardcover-studio-journal-ivory',
    name: 'Minimalist Hardcover Studio Journal — Ivory',
    price: 899,
    colors: ['Ivory'],
    image: '/images/generated-products/merchandise-05.webp',
    shortDescription: 'Clean ivory studio notebook for creative teams.',
    description: 'An editorial ivory hardcover studio journal suited to custom cover embossing and brand events.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-006',
    slug: 'canvas-weekender-duffel-tan',
    name: 'Heavy Canvas Weekender Duffel — Tan',
    price: 1140,
    colors: ['Sand'],
    image: '/images/generated-products/merchandise-06.webp',
    shortDescription: 'Durable sand canvas & leather-trim weekender duffel.',
    description: 'A clean canvas weekender duffel ready for crisp center emblems, embroidered patches and team travel.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-007',
    slug: 'ceramic-espresso-saucer-obsidian',
    name: 'Minimalist Ceramic Saucer & Espresso Cup — Obsidian',
    price: 1190,
    colors: ['Jet Black'],
    image: '/images/generated-products/merchandise-07.webp',
    shortDescription: 'Minimalist black saucer & porcelain demitasse pairing.',
    description: 'A sleek obsidian saucer and espresso cup pairing designed for hospitality brands and studio lounges.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-008',
    slug: 'ceramic-espresso-tray-cream',
    name: 'Minimalist Ceramic Espresso Cup & Tray — Cream',
    price: 930,
    colors: ['Bone'],
    image: '/images/generated-products/merchandise-08.webp',
    shortDescription: 'Sculpted cream ceramic espresso cup with oval resting tray.',
    description: 'A minimalist bone-cream ceramic espresso cup and matching tray for custom cafe decals and gifting.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-009',
    slug: 'canvas-studio-backpack-olive',
    name: 'Heavy Canvas Studio Backpack — Olive',
    price: 1240,
    colors: ['Olive'],
    image: '/images/generated-products/merchandise-09.webp',
    shortDescription: 'Olive canvas flap backpack for studio & commute merch.',
    description: 'A rugged olive canvas flap backpack ideal for custom woven patches and creator merchandise lines.',
  },
  {
    categorySlug: 'merchandise',
    SKU: 'CD-MER-010',
    slug: 'matte-ceramic-mug-blush-clay',
    name: 'Matte Ceramic Studio Mug — Blush Clay',
    price: 1020,
    colors: ['Sand'],
    image: '/images/generated-products/merchandise-10.webp',
    shortDescription: 'Soft matte blush-clay ceramic studio mug.',
    description: 'A clean matte ceramic mug crafted for custom studio editions, cafe hospitality and welcome boxes.',
  },
];

async function run() {
  const dryRun = process.argv.includes('--dry-run');
  const db = await connectDatabase();
  if (!db.connected) throw new Error('Atlas connection failed: ' + db.reason);
  if (mongoose.connection.name !== 'carpe_diem') {
    throw new Error('Unexpected database: ' + mongoose.connection.name);
  }

  const cats = await Category.find({ slug: { $in: ['hoodies-sweats', 'merchandise'] }, isActive: true }).lean();
  const catBySlug = new Map(cats.map((c) => [c.slug, c._id]));

  const readyToInsert = [];
  const missingImages = [];

  for (const item of REMAINING_18_PRODUCTS) {
    const absPath = path.join(clientPublicDir, item.image.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) {
      missingImages.push({ SKU: item.SKU, image: item.image });
      continue;
    }
    const existing = await Product.exists({ $or: [{ SKU: item.SKU }, { slug: item.slug }] });
    if (existing) continue;
    const categoryId = catBySlug.get(item.categorySlug);
    if (!categoryId) throw new Error('Missing category for ' + item.categorySlug);

    readyToInsert.push({
      name: item.name,
      slug: item.slug,
      shortDescription: item.shortDescription,
      description: item.description,
      SKU: item.SKU,
      category: categoryId,
      price: item.price,
      images: [item.image],
      sizes: APPROVED_SIZES,
      colors: item.colors,
      inventory: 0,
      isCustomizable: true,
      isFeatured: true,
      isActive: true,
    });
  }

  let inserted = [];
  if (!dryRun && readyToInsert.length > 0) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        inserted = await Product.insertMany(readyToInsert, { session, ordered: true });
      });
    } finally {
      await session.endSession();
    }
  }

  console.log(
    JSON.stringify(
      {
        dryRun,
        host: mongoose.connection.host,
        database: mongoose.connection.name,
        collection: Product.collection.collectionName,
        readyToInsertCount: readyToInsert.length,
        insertedCount: inserted.length,
        missingImagesCount: missingImages.length,
        missingImages,
        inserted: inserted.map((p) => ({
          id: p._id,
          SKU: p.SKU,
          slug: p.slug,
          name: p.name,
          price: p.price,
          inventory: p.inventory,
          images: p.images,
        })),
      },
      null,
      2
    )
  );
  await disconnectDatabase();
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (invokedDirectly) {
  run().catch(async (err) => {
    console.error(err.message);
    await disconnectDatabase();
    process.exit(1);
  });
}
