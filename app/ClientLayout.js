// app/ClientLayout.js
'use client';

import { usePathname } from 'next/navigation';
import Sidebar from './components/Sidebar';

export default function ClientLayout({ children }) {
  const pathname = usePathname();
  const shouldShowSidebar = !['/auth/login', '/auth/register'].includes(pathname);

  return (
    <>
      {shouldShowSidebar && <Sidebar />}
      {children}
    </>
  );
}