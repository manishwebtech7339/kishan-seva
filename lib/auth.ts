import { dbConnect } from "@/db";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

export type AuthUser = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  email: string;
  emailVerified: boolean;
  name: string;
  image?: string | null;
  phone: string;
  address?: string | null;
  addressLatitude?: number | null;
  addressLongitude?: number | null;
  addressPlaceId?: string | null;
};

export type AuthSession = {
  session: unknown;
  user: AuthUser;
};

export type AuthInstance = {
  api: {
    getSession(input: { headers: Headers }): Promise<AuthSession | null>;
    signOut(input: {
      headers: Headers;
      returnHeaders: true;
    }): Promise<{ headers: Headers }>;
    signInEmail(input: {
      body: {
        email: string;
        password: string;
      };
      headers: Headers;
      returnHeaders: true;
    }): Promise<{ headers: Headers; response: { user: AuthUser } }>;
    signUpEmail(input: {
      body: {
        email: string;
        password: string;
        name: string;
        phone: string;
        address?: string | null;
        addressLatitude?: number | null;
        addressLongitude?: number | null;
        addressPlaceId?: string | null;
      };
      headers: Headers;
      returnHeaders: true;
    }): Promise<{ headers: Headers; response: { user: AuthUser } }>;
    updateUser(input: {
      headers: Headers;
      body: Record<string, unknown>;
      returnHeaders: true;
    }): Promise<{ headers: Headers; response: { status: boolean } }>;
  };
  $context: Promise<{
    internalAdapter: {
      findUserByEmail(email: string): Promise<{
        user: AuthUser;
      } | null>;
    };
  }>;
};

declare global {
  var _betterAuthPromise: Promise<unknown> | undefined;
}

export async function getAuth(): Promise<AuthInstance> {
  const authPromise: Promise<unknown> =
    global._betterAuthPromise ??
    (async () => {
      const client = await dbConnect().then((mongoose) =>
        mongoose.connection.getClient(),
      );
      const db = client.db(process.env.MONGODB_NAME);

      return betterAuth({
        database: mongodbAdapter(db, {
          client,
        }),
        emailAndPassword: {
          enabled: true,
        },
        trustedOrigins:[
          "https://kisankalyan.in",
          "https://www.kisankalyan.in",
          "http://localhost:3000",
        ],
        user: {
          additionalFields: {
            phone: {
              type: "string",
              required: true,
              returned: true,
            },
            address: {
              type: "string",
              required: false,
              returned: true,
            },
            addressLatitude: {
              type: "number",
              required: false,
              returned: true,
            },
            addressLongitude: {
              type: "number",
              required: false,
              returned: true,
            },
            addressPlaceId: {
              type: "string",
              required: false,
              returned: true,
            },
          },
        },
        rateLimit: {
          enabled: true,
          window: 60,
          max: 100,
        },
        session: {
          cookieCache: {
            enabled: true,
            maxAge: 5 * 60,
          },
        },
      });
    })();

  if (process.env.NODE_ENV === "development") {
    global._betterAuthPromise = authPromise;
  }

  return authPromise as Promise<AuthInstance>;
}
