// app/components/Sidebar.jsx
'use client';
import Link from "next/link";
import { ShoppingCart, Package, History, Boxes, LogOut,Home } from "lucide-react";
import { signOut } from "next-auth/react";

const Sidebar = () => {
  const handleLogout = () => {
    signOut({ callbackUrl: '/auth/login' });
  };

  return (
    <aside className="w-64 h-screen bg-gradient-to-b from-teal-600 to-teal-800 text-white shadow-lg fixed flex flex-col">
      <div className="p-6 text-2xl font-bold border-b border-teal-500">
        🧺 Magasin Noix
      </div>
      
      <nav className="mt-6 flex flex-col gap-2 flex-grow">
        <SidebarItem href="/" label="Home" icon={<Home size={20} />} />

        <SidebarItem href="/ventes" label="Ventes" icon={<ShoppingCart size={20} />} />
        <SidebarItem href="/stock" label="Stock" icon={<Package size={20} />} />
        <SidebarItem href="/historique" label="Historique" icon={<History size={20} />} />
        <SidebarItem href="/produits/ajout" label="Produits" icon={<Boxes size={20} />} />
        
      </nav>

      {/* Bouton de déconnexion en bas de la sidebar */}
      <div className="p-4 border-t border-teal-500">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 w-full py-3 px-5 rounded hover:bg-teal-700 transition-all duration-200 text-left"
        >
          <LogOut size={20} />
          <span className="font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

const SidebarItem = ({ href, label, icon }) => {
  return (
    <Link href={href}>
      <div className="flex items-center gap-3 py-3 px-5 hover:bg-teal-700 cursor-pointer transition-all duration-200">
        <span>{icon}</span>
        <span className="font-medium">{label}</span>
      </div>
    </Link>
  );
};

export default Sidebar;