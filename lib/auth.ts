import { dbConnect } from "@/db";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const SESSION_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;
const SESSION_UPDATE_AGE_SECONDS = 60 * 60 * 24;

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
        rememberMe?: boolean;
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
        rememberMe?: boolean;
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
    console.time("better-auth-init");
  const authPromise: Promise<unknown> =
    global._betterAuthPromise ??
    (async () => {
      const client = await dbConnect().then((mongoose) =>
        mongoose.connection.getClient(),
      );
      const db = client.db(process.env.MONGODB_NAME);
      const baseURL = process.env.BETTER_AUTH_URL?.trim();

      return betterAuth({
        ...(baseURL ? { baseURL } : {}),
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
        advanced: {
          useSecureCookies: process.env.NODE_ENV === "production",
        },
        session: {
          expiresIn: SESSION_EXPIRES_IN_SECONDS,
          updateAge: SESSION_UPDATE_AGE_SECONDS,
          cookieCache: {
            enabled: true,
            maxAge: 300,
          },
        },
      });
    })();

  // if (process.env.NODE_ENV === "development") {
  //   global._betterAuthPromise = authPromise;
  // }
  // return authPromise as Promise<AuthInstance>;

  if (!global._betterAuthPromise) {
  global._betterAuthPromise = authPromise;
}
  console.timeEnd("better-auth-init");
return global._betterAuthPromise as Promise<AuthInstance>;
}
