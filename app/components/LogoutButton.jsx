'use client';
import { signOut } from 'next-auth/react';

export default function LogoutButton() {
  const handleLogout = () => {
    signOut({
      callbackUrl: '/auth/login',
      redirect: true
    });
  };

  return (
    <button 
      onClick={handleLogout}
      className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
    >
      Déconnexion
    </button>
  );
}