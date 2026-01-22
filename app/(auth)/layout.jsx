'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, Users, ClipboardList, Settings, LogOut, Home, 
  Menu, X
} from 'lucide-react';
import { useSession, clearSession } from '../lib/session';

const Sidebar = ({ isOpen, toggleSidebar, role }) => {
  const router = useRouter();

  const handleLogout = () => {
    clearSession();
    router.push('/login');
  };

  const navItems = [
    { href: '/client', icon: Home, label: 'Inicio Cliente', roles: ['client'] },
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'operator'] },
    { href: '/admin', icon: Settings, label: 'Admin Eventos', roles: ['admin'] },
    { href: '/operaciones', icon: ClipboardList, label: 'Operaciones', roles: ['admin', 'operator'] },
    { href: '/clientes', icon: Users, label: 'Gestión Clientes', roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(role));
  const pathname = usePathname();

  return (
    <div className={`fixed inset-y-0 left-0 bg-black border-r border-white/10 w-64 p-4 flex flex-col z-50 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out`}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-black text-white italic tracking-tighter">HSU<span className="text-red-600">APP</span></h1>
        <button onClick={toggleSidebar} className="md:hidden text-gray-400 hover:text-white"><X size={24} /></button>
      </div>
      
      <nav className="flex-1 space-y-2">
        {filteredNavItems.map(item => (
          <Link key={item.href} href={item.href} passHref>
            <span className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${pathname === item.href ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
              <item.icon size={18} />
              {item.label}
            </span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/10">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-400 hover:bg-red-600 hover:text-white transition-all"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default function PrivateLayout({ children }) {
  const { session, loading } = useSession();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !session) {
      router.push('/login');
    }
  }, [session, loading, router]);

  if (loading) {
    return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;
  }

  if (!session) {
    return null; // Should redirect by useEffect
  }

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex min-h-screen bg-neutral-900">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} role={session.role} />

      <div className={`flex-1 flex flex-col ${isSidebarOpen ? 'ml-64 md:ml-0' : ''} md:ml-64 transition-all duration-200 ease-in-out`}>
        {/* Mobile Header for Sidebar Toggle */}
        <header className="md:hidden bg-black/80 backdrop-blur-md px-4 py-3 flex items-center border-b border-white/10">
          <button onClick={toggleSidebar} className="text-white"><Menu size={24} /></button>
          <h1 className="text-lg font-black text-white italic tracking-tighter ml-4">HSU<span className="text-red-600">APP</span></h1>
        </header>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
