'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthGuard({ children, roles = [] }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    if (!session) {
      router.push('/auth/login');
      return;
    }

    if (roles.length > 0 && !roles.includes(session.user.role)) {
      router.push('/unauthorized');
    }
  }, [session, status, router, roles]);

  if (status === 'loading' || !session) {
    return <div>Chargement...</div>;
  }

  if (roles.length > 0 && !roles.includes(session.user.role)) {
    return <div>Vérification des permissions...</div>;
  }

  return children;
}