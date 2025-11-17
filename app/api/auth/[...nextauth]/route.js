import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import db from '@/lib/db2';
import bcrypt from 'bcryptjs';

export const authOptions = {
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        username: { label: "Nom", type: "text" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials) {
        try {
          // Debug important
          console.log('Credentials reçus:', credentials);
          
          const user = db.get("SELECT * FROM user WHERE nom = ?", [credentials.username]);
          console.log('Utilisateur trouvé en DB:', user);
          
          if (!user) {
            console.log('Aucun utilisateur trouvé');
            return null;
          }

          console.log('Comparaison du mot de passe...');
          const isValid = await bcrypt.compare(credentials.password, user.password);
          console.log('Résultat comparaison:', isValid);
          
          if (!isValid) {
            console.log('Mot de passe incorrect');
            return null;
          }

          // Format REQUIS par NextAuth
          return {
            id: user.id.toString(),
            name: user.nom,
            email: `${user.nom}@votredomaine.com`, // Email obligatoire
            role: user.role
          };
        } catch (error) {
          console.error('Erreur dans authorize:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login'
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60 // 1 jour
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: true // Activez le debug
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };