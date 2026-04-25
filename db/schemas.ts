import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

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
      type: [String],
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
