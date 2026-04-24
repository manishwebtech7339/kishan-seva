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
  profileCompleted: boolean;
  contactEmail?: string | null;
  address?: string | null;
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
        profileCompleted: boolean;
        contactEmail?: string | null;
        address?: string | null;
      };
      headers: Headers;
      returnHeaders: true;
    }): Promise<{ headers: Headers; response: { user: AuthUser } }>;
    updateUser(input: {
      headers: Headers;
      body: Record<string, unknown>;
    }): Promise<{ status: boolean }>;
  };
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
      const db = client.db();

      return betterAuth({
        database: mongodbAdapter(db, {
          client,
        }),
        emailAndPassword: {
          enabled: true,
        },
        user: {
          additionalFields: {
            phone: {
              type: "string",
              required: true,
              returned: true,
            },
            profileCompleted: {
              type: "boolean",
              returned: true,
              defaultValue: false,
            },
            contactEmail: {
              type: "string",
              required: false,
              returned: true,
            },
            address: {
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
