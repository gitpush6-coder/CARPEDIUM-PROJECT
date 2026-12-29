import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    SKU: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category reference is required'],
    },
    collectionRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Collection',
      default: null,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      default: null,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    compareAtPrice: {
      type: Number,
      min: [0, 'Compare-at price cannot be negative'],
      default: null,
    },
    images: {
      type: [String],
      default: [],
    },
    sizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL'],
    },
    colors: {
      type: [String],
      default: ['Jet Black', 'Optical White'],
    },
    inventory: {
      type: Number,
      required: true,
      min: [0, 'Inventory cannot be negative'],
      default: 0,
    },
    badge: {
      type: String,
      trim: true,
      default: '',
    },
    isCustomizable: {
      type: Boolean,
      default: true,
    },
    printMethods: {
      type: [String],
      default: ['DTF High-Def', 'Screen Transfer', 'Sublimation'],
    },
    printPlacements: {
      type: [String],
      default: ['Front Center', 'Left Chest', 'Right Chest', 'Full Front', 'Full Back', 'Left Sleeve', 'Right Sleeve'],
    },
    printableAreas: {
      type: Map,
      of: {
        x: { type: Number, default: 28 },
        y: { type: Number, default: 24 },
        width: { type: Number, default: 44 },
        height: { type: Number, default: 48 },
        maxDpiWidth: { type: Number, default: 3600 },
      },
      default: {
        'Front Center': { x: 28, y: 26, width: 44, height: 48, maxDpiWidth: 3600 },
        'Left Chest': { x: 54, y: 26, width: 18, height: 18, maxDpiWidth: 1200 },
        'Right Chest': { x: 28, y: 26, width: 18, height: 18, maxDpiWidth: 1200 },
        'Full Front': { x: 22, y: 20, width: 56, height: 58, maxDpiWidth: 4200 },
        'Full Back': { x: 24, y: 20, width: 52, height: 56, maxDpiWidth: 4200 },
        'Left Sleeve': { x: 34, y: 32, width: 32, height: 30, maxDpiWidth: 1200 },
        'Right Sleeve': { x: 34, y: 32, width: 32, height: 30, maxDpiWidth: 1200 },
      },
    },
    printSpecs: {
      type: String,
      trim: true,
      default: 'Print-ready PDF & 300 DPI PNG supported',
    },
    additionalCharges: {
      sizeSurcharges: {
        type: Map,
        of: Number,
        default: {},
      },
      colorSurcharges: {
        type: Map,
        of: Number,
        default: {},
      },
      printMethodCharges: {
        type: Map,
        of: Number,
        default: {
          'DTF High-Def': 150,
          'Screen Transfer': 200,
          Sublimation: 180,
        },
      },
      placementCharges: {
        type: Map,
        of: Number,
        default: {
          'Front Center': 0,
          'Left Chest': 0,
          'Full Back': 100,
          'Left Sleeve': 80,
          'Right Sleeve': 80,
        },
      },
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

productSchema.index({ isActive: 1, category: 1, price: 1 });
productSchema.index({ isActive: 1, isFeatured: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
