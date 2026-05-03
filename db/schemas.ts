import mongoose, {
  model,
  models,
  Schema,
  type InferSchemaType,
  type Model,
} from "mongoose";
import {
  productUnitValues,
  shopCategoryValues,
  transactionCategoryValues,
  transactionScopeValues,
  transactionTypeValues,
} from "@/lib/types";

const shopSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    addressLatitude: {
      type: Number,
      default: null,
    },
    addressLongitude: {
      type: Number,
      default: null,
    },
    addressPlaceId: {
      type: String,
      trim: true,
      default: null,
    },
    categories: {
      type: [
        {
          type: String,
          enum: shopCategoryValues,
        },
      ],
      default: [],
    },
    image: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export type ShopDocument = InferSchemaType<typeof shopSchema>;

const existingShopModel = models.Shop as Model<ShopDocument> | undefined;

if (existingShopModel && !existingShopModel.schema.path("addressLatitude")) {
  mongoose.deleteModel("Shop");
}

export const ShopModel =
  (models.Shop as Model<ShopDocument> | undefined) ??
  model<ShopDocument>("Shop", shopSchema);

const productCustomFieldSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
);

const productSchema = new Schema(
  {
    shopId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    ownerId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0.01,
    },
    unit: {
      type: String,
      enum: productUnitValues,
      required: true,
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      trim: true,
      default: null,
    },
    customFields: {
      type: [productCustomFieldSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index({ ownerId: 1, shopId: 1, updatedAt: -1, createdAt: -1 });
productSchema.index({ ownerId: 1, shopId: 1, category: 1 });

export type ProductDocument = InferSchemaType<typeof productSchema>;

const existingProductModel = models.Product as Model<ProductDocument> | undefined;

if (existingProductModel && !existingProductModel.schema.path("images")) {
  mongoose.deleteModel("Product");
}

export const ProductModel =
  (models.Product as Model<ProductDocument> | undefined) ??
  model<ProductDocument>("Product", productSchema);

const transactionReferenceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    _id: false,
  },
);

const transactionSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    shopId: {
      type: String,
      trim: true,
      default: null,
    },
    scope: {
      type: String,
      enum: transactionScopeValues,
      required: true,
    },
    type: {
      type: String,
      enum: transactionTypeValues,
      required: true,
    },
    category: {
      type: String,
      enum: transactionCategoryValues,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    note: {
      type: String,
      trim: true,
      default: null,
    },
    reference: {
      type: transactionReferenceSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
  },
);

transactionSchema.index({ userId: 1, date: -1, createdAt: -1 });
transactionSchema.index({ userId: 1, scope: 1, shopId: 1 });

export type TransactionDocument = InferSchemaType<typeof transactionSchema>;

export const TransactionModel =
  (models.Transaction as Model<TransactionDocument> | undefined) ??
  model<TransactionDocument>("Transaction", transactionSchema);

const notificationDeviceSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    platform: {
      type: String,
      required: true,
      trim: true,
      default: "web",
    },
    userAgent: {
      type: String,
      trim: true,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSeenAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

notificationDeviceSchema.index({ userId: 1, updatedAt: -1 });
notificationDeviceSchema.index({ userId: 1, isActive: 1 });

export type NotificationDeviceDocument = InferSchemaType<
  typeof notificationDeviceSchema
>;

export const NotificationDeviceModel =
  (models.NotificationDevice as Model<NotificationDeviceDocument> | undefined) ??
  model<NotificationDeviceDocument>(
    "NotificationDevice",
    notificationDeviceSchema,
  );
