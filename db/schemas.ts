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
    role: {
      type: String,
      enum: ["farmer", "seller"],
      required: true,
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
    location: {
      type: String,
      trim: true,
      default: null,
    },
    primaryCrops: {
      type: [String],
      default: [],
    },
    shopName: {
      type: String,
      trim: true,
      default: null,
    },
    shopAddress: {
      type: String,
      trim: true,
      default: null,
    },
    shopCategories: {
      type: [String],
      default: [],
    },
    shopImage: {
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
