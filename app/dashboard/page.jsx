'use client';

import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, TrendingUp, Users, CreditCard, Calendar,
  ArrowUpRight, ArrowDownRight, Bell, Search, Menu,
  MoreVertical, DollarSign, Ticket, Activity, Clock, CheckCircle,
  Crown, Megaphone, BarChart3, UserPlus
} from 'lucide-react';

import { dashboardService } from '../../src/services/dashboard.service';
import BottomNav from '@/src/components/BottomNav';

export default function DashboardPanel() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [dashboardData, setDashboardData] = useState({});
  const [topClients, setTopClients] = useState([]);
  const [topPromoters, setTopPromoters] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const loadDashboardEvents = async () => {
      const allEvents = await dashboardService.getDashboardEvents();
      setEvents(allEvents);
      if (allEvents.length > 0) {
        setSelectedEvent(allEvents[0].id); // Select the first active event by default
      }
    };
    loadDashboardEvents();
  }, []);

  useEffect(() => {
    const loadEventSpecificData = async () => {
      if (selectedEvent) {
        const data = await dashboardService.getDashboardDataByEventId(selectedEvent);
        setDashboardData(prev => ({ ...prev, [selectedEvent]: data }));

        const clients = await dashboardService.getTopClients();
        setTopClients(clients);

        const promoters = await dashboardService.getTopPromoters();
        setTopPromoters(promoters);

        const activity = await dashboardService.getRecentActivity();
        setRecentActivity(activity);
      }
    };
    loadEventSpecificData();
  }, [selectedEvent]);

  const activeEventConfig = events.find(e => e.id === selectedEvent) || events[0];
  const currentData = dashboardData[selectedEvent] || {};

  const formatCurrency = (val) => val.toLocaleString('es-CL');

  return (
    <>
      <div className="min-h-screen bg-neutral-900 text-gray-100 font-sans flex flex-col pb-24"> {/* Adjusted pb-24 for BottomNav */}
        {/* HEADER */}
        <header className="bg-black/50 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center sticky top-0 z-30">
          <div className="flex items-center gap-4">
              <h1 className="text-xl font-black text-white italic tracking-tighter">HSU<span className="text-red-600">DASH</span></h1>
              <div className="hidden md:flex items-center bg-neutral-900 rounded-lg p-1 border border-white/10 gap-1">
                  {events.map(ev => (
                      <button
                          key={ev.id}
                          onClick={() => setSelectedEvent(ev.id)}
                          className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${selectedEvent === ev.id ? `${ev.brandColor} text-white shadow-lg` : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                      >
                          {selectedEvent === ev.id && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>}
                          {ev.name.split(':')[0]}
                      </button>
                  ))}
              </div>
          </div>
          <div className="flex items-center gap-4">
              <button className="relative p-2 text-gray-400 hover:text-white"><Bell size={20} /><span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-black animate-pulse"></span></button>
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                  <div className="text-right hidden sm:block"><p className="text-xs font-bold text-white">Admin User</p><p className="text-[10px] text-gray-500">Productor</p></div>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-red-600 to-orange-600 border-2 border-neutral-800"></div>
              </div>
          </div>
        </header>

        {/* MAIN */}
        <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-black border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
                  <div className="flex justify-between items-start mb-4 relative z-10">
                      <div><p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Ingresos Totales</p><h3 className="text-2xl font-black text-white mt-1">${formatCurrency(currentData.stats?.totalRevenue || 0)}</h3></div>
                      <div className="p-2 bg-green-900/20 text-green-500 rounded-lg"><DollarSign size={20}/></div>
                  </div>
                  <div className="flex items-center gap-1 text-green-400 text-xs font-bold relative z-10"><ArrowUpRight size={14} /><span>{currentData.stats?.growth || '0%'}</span></div>
              </div>
              <div className="bg-black border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
                  <div className="flex justify-between items-start mb-4 relative z-10"><div><p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Tickets Vendidos</p><h3 className="text-2xl font-black text-white mt-1">{currentData.stats?.totalTickets || 0}</h3></div><div className="p-2 bg-blue-900/20 text-blue-500 rounded-lg"><Ticket size={20}/></div></div>
                  <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 relative z-10"><div className="bg-blue-500 h-full w-[65%]"></div></div>
              </div>
              <div className="bg-black border border-red-900/30 rounded-2xl p-5 relative overflow-hidden group hover:border-red-500/50 transition-all cursor-pointer">
                  <div className="absolute inset-0 bg-red-900/5 animate-pulse"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10"><div><p className="text-red-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1"><Clock size={12}/> Pendientes</p><h3 className="text-2xl font-black text-white mt-1">{currentData.stats?.pendingValidations || 0}</h3></div><div className="p-2 bg-red-900/20 text-red-500 rounded-lg"><Activity size={20}/></div></div>
                  <div className="mt-3 relative z-10"><span className="text-[10px] font-bold text-white bg-red-600 px-2 py-1 rounded">IR A VALIDAR</span></div>
              </div>
              <div className="bg-black border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-white/20 transition-all">
                  <div className="flex justify-between items-start mb-4 relative z-10"><div><p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Clientes Nuevos</p><h3 className="text-2xl font-black text-white mt-1">{currentData.stats?.newClients || '0'}</h3></div><div className="p-2 bg-purple-900/20 text-purple-500 rounded-lg"><Users size={20}/></div></div>
                  <div className="flex -space-x-2 relative z-10 mt-1"><div className="w-6 h-6 rounded-full border border-black bg-neutral-700 flex items-center justify-center text-[8px] font-bold">+</div></div>
              </div>
          </div>

          {/* GRÁFICO HISTÓRICO */}
          <div className="bg-black border border-white/10 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-white font-bold text-lg flex items-center gap-2"><BarChart3 size={18} className="text-green-500"/> Histórico de Ventas</h3>
                  <div className="text-right"><p className="text-[10px] text-gray-400 uppercase font-bold">Meta</p><p className="text-white font-bold text-sm">{activeEventConfig.date}</p></div>
              </div>
              <div className="flex items-end justify-between gap-2 h-48 w-full px-2 border-b border-white/5 pb-2">
                  {(currentData.salesHistory || []).map((item, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2 w-full group cursor-pointer">
                          <div className="w-full bg-neutral-800/50 rounded-t-sm relative flex items-end overflow-hidden group-hover:bg-neutral-800 transition-colors" style={{ height: '100%' }}>
                              <div className={`w-full bg-gradient-to-t opacity-80 group-hover:opacity-100 transition-all duration-700 ${activeEventConfig.gradient}`} style={{ height: item.height }}></div>
                          </div>
                          <span className="text-[10px] font-bold uppercase text-gray-600">{item.label}</span>
                      </div>
                  ))}
              </div>
          </div>

          {/* TOPS Y STOCK */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-black border border-white/10 rounded-2xl p-6 flex flex-col gap-6">
                  <div>
                      <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2"><Crown size={16} className="text-yellow-500"/> Top Clientes</h3>
                      <div className="space-y-3">
                          {topClients.map((client, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors">
                                  <div className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-bold text-gray-400">{idx + 1}</div><span className="text-sm text-gray-300 font-medium">{client.name}</span></div>
                                  <div className="text-right"><p className="text-xs font-bold text-white">{client.tickets} tkts</p><p className="text-[10px] text-gray-500">${formatCurrency(client.spent)}</p></div>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
              <div className="bg-black border border-white/10 rounded-2xl p-6">
                  <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2"><Ticket size={16} className="text-purple-500"/> Estado del Inventario</h3>
                  <div className="space-y-6">
                      {(currentData.ticketCategories || []).map((cat, idx) => (
                          <div key={idx}>
                              <div className="flex justify-between text-sm mb-2"><span className="text-gray-300 font-medium">{cat.name}</span><span className="text-white font-bold">{cat.sold}/{cat.total}</span></div>
                              <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden"><div className={`h-full rounded-full ${cat.color}`} style={{ width: `${(cat.sold / cat.total) * 100}%` }}></div></div>
                              <div className="flex justify-end mt-1"><span className="text-[10px] text-gray-500">{Math.round((cat.sold / cat.total) * 100)}% Vendido</span></div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
        </main>
      </div>
      <BottomNav />
    </>
  );
}
