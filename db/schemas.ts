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
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    contactEmail: {
      type: String,
      trim: true,
      default: null,
    },
    address: {
      type: String,
      trim: true,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "user",
    id: false,
    strict: false,
    timestamps: false,
    versionKey: false,
  },
);

authUserSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();

  if (!update || Array.isArray(update)) {
    return;
  }

  if ("$set" in update && update.$set && typeof update.$set === "object") {
    update.$set.updatedAt = new Date();
    return;
  }

  this.setUpdate({
    ...update,
    updatedAt: new Date(),
  });
});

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
      index: true,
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
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "shops",
    timestamps: false,
    versionKey: false,
  },
);

shopSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();

  if (!update || Array.isArray(update)) {
    return;
  }

  if ("$set" in update && update.$set && typeof update.$set === "object") {
    update.$set.updatedAt = new Date();
    return;
  }

  this.setUpdate({
    ...update,
    updatedAt: new Date(),
  });
});

export type ShopDocument = InferSchemaType<typeof shopSchema>;

export const ShopModel =
  (models.Shop as Model<ShopDocument> | undefined) ??
  model<ShopDocument>("Shop", shopSchema, "shops");
