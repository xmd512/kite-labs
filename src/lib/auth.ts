import { NextAuthOptions } from "next-auth";
import type { OAuthConfig } from "next-auth/providers/oauth";
import { JWT } from "next-auth/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "meetup",
      name: "Meetup",
      type: "oauth",
      clientId: process.env.MEETUP_CLIENT_ID!,
      clientSecret: process.env.MEETUP_CLIENT_SECRET!,
      authorization: {
        url: "https://secure.meetup.com/oauth2/authorize",
        params: {
          scope: "basic",
        },
      },
      token: "https://secure.meetup.com/oauth2/access",
      userinfo: "https://api.meetup.com/2/member/self",
      profile(profile) {
        return {
          id: profile.id.toString(),
          name: profile.name,
          email: profile.email,
          image: profile.photo?.photo_link,
        };
      },
    } as OAuthConfig<any>,
    {
      id: "eventbrite",
      name: "Eventbrite",
      type: "oauth",
      clientId: process.env.EVENTBRITE_CLIENT_ID!,
      clientSecret: process.env.EVENTBRITE_CLIENT_SECRET!,
      authorization: {
        url: "https://www.eventbrite.com/oauth/authorize",
        params: {
          scope: "user",
        },
      },
      token: "https://www.eventbrite.com/oauth/token",
      userinfo: "https://www.eventbriteapi.com/v3/users/me/",
      profile(profile) {
        return {
          id: profile.id,
          name: profile.name,
          email: profile.emails?.[0]?.email,
          image: profile.image_url,
        };
      },
    } as OAuthConfig<any>,
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (account && user) {
        token.accessToken = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
}; 