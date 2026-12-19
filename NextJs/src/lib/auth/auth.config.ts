import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';

const authConfig = {
    trustHost: true,
    providers: [Google],
    session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 90 },

} satisfies NextAuthConfig;

export default authConfig;
