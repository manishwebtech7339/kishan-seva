import {
  model,
  models,
  Schema,
  type InferSchemaType,
  type Model,
} from "mongoose";

const authUserSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String,
      default: null,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    collection: "user",
    timestamps: true,
  },
);

export type AuthUserDocument = InferSchemaType<typeof authUserSchema>;

export const AuthUserModel =
  (models.AuthUser as Model<AuthUserDocument> | undefined) ??
  model<AuthUserDocument>("AuthUser", authUserSchema, "user");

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
    collection: "shops",
    timestamps: true,
  },
);

export type ShopDocument = InferSchemaType<typeof shopSchema>;

export const ShopModel =
  (models.Shop as Model<ShopDocument> | undefined) ??
  model<ShopDocument>("Shop", shopSchema, "shops");
