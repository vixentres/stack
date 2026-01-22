'use client';

import React, { useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/src/services/auth.service';
import {
  Home,
  LayoutDashboard,
  Settings,
  DollarSign,
  Users,
  LogOut,
} from 'lucide-react';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  // Detecta rol actual desde sesión
  const role = useMemo(() => {
    const session = authService.getSession?.();
    return session?.role || 'client';
  }, []);

  const items = useMemo(() => {
    if (role === 'admin') {
      return [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Admin', href: '/admin', icon: Settings },
        { label: 'Operaciones', href: '/operaciones', icon: DollarSign },
        { label: 'Clientes', href: '/clientes', icon: Users },
      ];
    }

    if (role === 'operator') {
      return [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Operaciones', href: '/operaciones', icon: DollarSign },
      ];
    }

    // client por defecto
    return [{ label: 'Eventos', href: '/client', icon: Home }];
  }, [role]);

  const isActive = (href) => {
    if (!pathname) return false;
    return pathname === href || pathname.startsWith(href + '/');
  };

  const handleLogout = () => {
    authService.logout?.();
    router.push('/login');
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto max-w-4xl px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center justify-around">
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition
                    ${active ? 'text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <Icon size={18} className={active ? 'text-red-500' : ''} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold text-gray-400 hover:text-white transition"
          >
            <LogOut size={18} />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </div>
  );
}
