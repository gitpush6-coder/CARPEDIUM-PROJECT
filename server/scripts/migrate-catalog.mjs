import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/database/connection.js';
import Category from '../src/models/Category.js';
import Collection from '../src/models/Collection.js';
import Product from '../src/models/Product.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SKU_MAP = {
  'heavyweight-boxy-tee': 'CD-TEE-001',
  'atelier-oversized-tee': 'CD-TEE-002',
  'studio-fleece-hoodie': 'CD-HDY-001',
  'monolith-crewneck-sweatshirt': 'CD-CRW-001',
  'heavy-canvas-studio-tote': 'CD-ACC-001',
  'structured-twill-cap': 'CD-ACC-002',
  'personalized-ceramic-tumbler': 'CD-GFT-001',
};

async function runMigration() {
  const demoCatalogUrl = pathToFileURL(
    path.resolve(__dirname, '../../client/src/constants/demoCatalog.js')
  ).href;
  const { DEMO_CATEGORIES, DEMO_COLLECTIONS, DEMO_PRODUCTS } = await import(demoCatalogUrl);

  await connectDatabase();

  let catInserted = 0;
  let colInserted = 0;
  let prodInserted = 0;

  const categoryIdByName = new Map();
  for (let i = 0; i < DEMO_CATEGORIES.length; i += 1) {
    const cat = DEMO_CATEGORIES[i];
    const res = await Category.updateOne(
      { slug: cat.slug.toLowerCase() },
      {
        $setOnInsert: {
          name: cat.name,
          slug: cat.slug.toLowerCase(),
          subtitle: cat.subtitle || '',
          image: cat.image || '',
          sortOrder: i + 1,
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) catInserted += 1;
    const doc = await Category.findOne({ slug: cat.slug.toLowerCase() }).select('_id name');
    if (doc) categoryIdByName.set(doc.name, doc._id);
  }

  const collectionIdByName = new Map();
  for (let i = 0; i < DEMO_COLLECTIONS.length; i += 1) {
    const col = DEMO_COLLECTIONS[i];
    const res = await Collection.updateOne(
      { slug: col.slug.toLowerCase() },
      {
        $setOnInsert: {
          name: col.name,
          slug: col.slug.toLowerCase(),
          description: col.description || '',
          image: col.image || '',
          sortOrder: i + 1,
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) colInserted += 1;
    const doc = await Collection.findOne({ slug: col.slug.toLowerCase() }).select('_id name');
    if (doc) collectionIdByName.set(doc.name, doc._id);
  }

  for (let i = 0; i < DEMO_PRODUCTS.length; i += 1) {
    const p = DEMO_PRODUCTS[i];
    const categoryId = categoryIdByName.get(p.category);
    if (!categoryId) {
      throw new Error(`Missing category for product ${p.slug}: ${p.category}`);
    }
    const collectionId = collectionIdByName.get(p.collection) || undefined;
    const images = Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : [p.image];

    const res = await Product.updateOne(
      { slug: p.slug.toLowerCase() },
      {
        $setOnInsert: {
          name: p.title,
          slug: p.slug.toLowerCase(),
          SKU: SKU_MAP[p.slug] || `CD-ITEM-${String(i + 1).padStart(3, '0')}`,
          description: p.description,
          category: categoryId,
          collectionRef: collectionId,
          images,
          price: p.price,
          sizes: p.sizes || [],
          colors: p.colors || [],
          inventory: 25,
          isCustomizable: p.customizable !== false,
          printMethods: ['DTG', 'Screen Print', 'Embroidery'],
          printPlacements: ['Front Center', 'Left Chest', 'Full Back'],
          printSpecs: p.printSpecs || '',
          badge: p.badge || '',
          isFeatured: true,
          isActive: true,
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) prodInserted += 1;
  }

  const [totalCategories, totalCollections, totalProducts] = await Promise.all([
    Category.countDocuments(),
    Collection.countDocuments(),
    Product.countDocuments(),
  ]);

  console.log(
    JSON.stringify(
      {
        migration: 'idempotent-catalog-restore',
        inserted: {
          categories: catInserted,
          collections: colInserted,
          products: prodInserted,
        },
        totalsInAtlas: {
          categories: totalCategories,
          collections: totalCollections,
          products: totalProducts,
        },
      },
      null,
      2
    )
  );

  await disconnectDatabase();
}

runMigration().catch(async (err) => {
  console.error('Migration failed:', err.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
