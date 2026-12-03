import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    organizerId?: string;
    organizerSessionVersion?: number;
  }

  interface Session {
    user: {
      id: string;
      organizerId?: string;
      organizerSessionVersion?: number;
    } & DefaultSession["user"];
  }
}
