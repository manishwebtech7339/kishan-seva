import {
  model,
  models,
  Schema,
  Types,
  type InferSchemaType,
  type Model,
} from "mongoose";
import {
  type AddressDetails,
  type GeoPoint,
  productUnitValues,
  shopCategoryValues,
  transactionCategoryValues,
  transactionScopeValues,
  transactionTypeValues,
} from "@/lib/types";

const geoPointSchema = new Schema<GeoPoint>(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (value: number[]) =>
          Array.isArray(value) &&
          value.length === 2 &&
          value.every((coordinate) => Number.isFinite(coordinate)),
        message: "GeoJSON point coordinates must be [longitude, latitude]",
      },
    },
  },
  {
    _id: false,
  },
);

const addressDetailsSchema = new Schema<AddressDetails>(
  {
    formattedAddress: {
      type: String,
      required: true,
      trim: true,
    },
    placeId: {
      type: String,
      trim: true,
      default: null,
    },
    state: {
      type: String,
      trim: true,
      default: null,
    },
    stateCode: {
      type: String,
      trim: true,
      default: null,
    },
    district: {
      type: String,
      trim: true,
      default: null,
    },
    city: {
      type: String,
      trim: true,
      default: null,
    },
    postalCode: {
      type: String,
      trim: true,
      default: null,
    },
    country: {
      type: String,
      trim: true,
      default: null,
    },
    countryCode: {
      type: String,
      trim: true,
      default: null,
    },
    locality: {
      type: String,
      trim: true,
      default: null,
    },
    sublocality: {
      type: String,
      trim: true,
      default: null,
    },
    location: {
      type: geoPointSchema,
      default: null,
    },
  },
  {
    _id: false,
  },
);

const betterAuthUserSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      index: true,
      default: "",
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    collection: "user",
    strict: false,
    timestamps: true,
  },
);

export type BetterAuthUserDocument = InferSchemaType<typeof betterAuthUserSchema> & {
  _id: Types.ObjectId;
};

export const BetterAuthUserModel =
  (models.BetterAuthUser as Model<BetterAuthUserDocument> | undefined) ??
  model<BetterAuthUserDocument>("BetterAuthUser", betterAuthUserSchema);

const shopSchema = new Schema(
  {
    ownerId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    addressDetails: {
      type: addressDetailsSchema,
      required: true,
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

shopSchema.index(
  { slug: 1 },
  { unique: true },
);
shopSchema.index({ "addressDetails.location": "2dsphere" });

export type ShopDocument = InferSchemaType<typeof shopSchema>; 

export const ShopModel =
  (models.Shop as Model<ShopDocument> | undefined) ??
  model<ShopDocument>("Shop", shopSchema);

const userAddressSchema = new Schema(
  {
    userId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
    },
    addressDetails: {
      type: addressDetailsSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

userAddressSchema.index({ userId: 1 }, { unique: true });
userAddressSchema.index({ "addressDetails.location": "2dsphere" });

export type UserAddressDocument = InferSchemaType<typeof userAddressSchema>;

export const UserAddressModel =
  (models.UserAddress as Model<UserAddressDocument> | undefined) ??
  model<UserAddressDocument>("UserAddress", userAddressSchema);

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
    },
    ownerId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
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

productSchema.index(
  { shopId: 1, slug: 1 },
  { unique: true },
);
productSchema.index({ ownerId: 1, shopId: 1, updatedAt: -1, createdAt: -1 });
productSchema.index({ ownerId: 1, shopId: 1, category: 1 });

export type ProductDocument = InferSchemaType<typeof productSchema>;
 
export const ProductModel =
  (models.Product as Model<ProductDocument> | undefined) ??
  model<ProductDocument>("Product", productSchema);

const contactSchema = new Schema(
  {
    userId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
      index: true,
    },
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
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    totalGiven: {
      type: Number,
      min: 0,
      default: 0,
    },
    totalReceived: {
      type: Number,
      min: 0,
      default: 0,
    },
    pendingBalance: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

contactSchema.index({ userId: 1, name: 1 });
contactSchema.index(
  { userId: 1, phone: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phone: { $type: "string", $gt: "" },
    },
  },
);

export type ContactDocument = InferSchemaType<typeof contactSchema>;

export const ContactModel =
  (models.Contact as Model<ContactDocument> | undefined) ??
  model<ContactDocument>("Contact", contactSchema);

const transactionSchema = new Schema(
  {
    userId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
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
    },
    note: {
      type: String,
      trim: true,
      default: null,
    },
    contactId: {
      type: Schema.Types.ObjectId,
      ref: "Contact",
      required: false,
      index: true,
      default: null,
    },
    billImageUrl: {
      type: String,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

transactionSchema.index({ userId: 1, date: -1, createdAt: -1 });
transactionSchema.index({ userId: 1, scope: 1, shopId: 1 });
transactionSchema.index({ userId: 1, contactId: 1, date: -1 });

export type TransactionDocument = InferSchemaType<typeof transactionSchema>;

export const TransactionModel =
  (models.Transaction as Model<TransactionDocument> | undefined) ??
  model<TransactionDocument>("Transaction", transactionSchema);

const notificationDeviceSchema = new Schema(
  {
    userId: {
      type: String,
      ref: "BetterAuthUser",
      required: true,
      trim: true,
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
