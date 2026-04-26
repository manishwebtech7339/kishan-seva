import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";
import {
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

export const ShopModel =
  (models.Shop as Model<ShopDocument> | undefined) ??
  model<ShopDocument>("Shop", shopSchema);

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
