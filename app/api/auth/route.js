import DB from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { username, password } = await request.json();
  const db = new DB();

  try {
    const user = await db.validateUser(username, password);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Identifiants invalides' },
        { status: 401 }
      );
    }

    // Retournez les infos utilisateur sans le mot de passe
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword);
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  } finally {
    db.close();
  }
}