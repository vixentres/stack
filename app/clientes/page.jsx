'use client';

import React, { useState, useEffect } from 'react';
import {
  Users, Search, Filter, MoreVertical, Phone, Instagram,
  Shield, ShieldAlert, Star, Crown, Ticket, DollarSign,
  Calendar, Edit3, Save, X, MessageCircle, UserPlus,
  Megaphone, Ban, CheckCircle, StickyNote, ChevronRight,
  Link as LinkIcon, Copy, Loader2
} from 'lucide-react';

import { clientsService } from '../../src/services/clients.service';
import BottomNav from '@/src/components/BottomNav';

export default function UsersPanel() {
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const fetchedUsers = await clientsService.getAllUsers();
      setUsers(fetchedUsers);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const selectedUser = users.find(u => u.id === selectedUserId) || null;

  const filteredUsers = users.filter(user => {
    const term = searchQuery.toUpperCase();
    const matchesSearch =
        user.name.toUpperCase().includes(term) ||
        user.instagram.toUpperCase().includes(term) ||
        user.rut.toUpperCase().includes(term);

    if (filterType === 'all') return matchesSearch;
    if (filterType === 'promoters') return matchesSearch && user.role === 'promoter';
    if (filterType === 'banned') return matchesSearch && user.status === 'banned';
    if (filterType === 'vip') return matchesSearch && user.isVip;

    return matchesSearch;
  });

  const togglePromoterStatus = async (userId) => {
      await clientsService.togglePromoterStatus(userId);
      const updatedUsers = await clientsService.getAllUsers(); // Re-fetch to get updated promoterCode
      setUsers(updatedUsers);
      showNotification(selectedUser.role === 'promoter' ? "Promotor Desactivado" : "Promotor Activado", 'success');
  };

  const handlePromoterCodeChange = async (userId, newCode) => {
      const success = await clientsService.updatePromoterCode(userId, newCode);
      if (success) {
          const updatedUsers = await clientsService.getAllUsers();
          setUsers(updatedUsers);
          showNotification("Código de promotor actualizado", 'success');
      }
  };

  const toggleBanStatus = async (userId) => {
      await clientsService.toggleBanStatus(userId);
      const updatedUsers = await clientsService.getAllUsers();
      setUsers(updatedUsers);
      showNotification(selectedUser.status === 'banned' ? "Usuario Desbloqueado" : "Usuario Bloqueado", selectedUser.status === 'banned' ? 'success' : 'error');
  };

  const saveNotes = async (userId, newNotes) => {
      await clientsService.updateNotes(userId, newNotes);
      const updatedUsers = await clientsService.getAllUsers();
      setUsers(updatedUsers);
      showNotification("Notas guardadas", 'success');
  };

  const copyPromoterLink = (code) => {
      const link = `https://hsu-events.cl/login?ref=${code}`;
      try {
        navigator.clipboard.writeText(link);
        showNotification("Link copiado: " + link, 'success');
      } catch (err) {
        showNotification("Copia manual: " + link, 'error');
      }
  };

  const showNotification = (msg, type = 'success') => {
      setNotification({ msg, type });
      setTimeout(() => setNotification(null), 3000);
  };

  const formatCurrency = (val) => val.toLocaleString('es-CL');

  if (loading) return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;

  return (
    <>
      <div className="min-h-screen bg-neutral-900 text-gray-100 font-sans flex flex-col relative pb-24"> {/* Adjusted pb-24 for BottomNav */}

        {/* HEADER */}
        <header className="bg-black border-b border-white/10 px-6 py-4 flex flex-col md:flex-row justify-between items-center sticky top-0 z-30 gap-4">
          <div>
              <h1 className="text-xl font-black text-white italic tracking-tighter">HSU<span className="text-red-600">CLIENTES</span></h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">Gestión de Usuarios & CRM</p>
          </div>

          {/* Buscador */}
          <div className="flex-1 max-w-md w-full relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} />
              <input
                  type="text"
                  placeholder="BUSCAR POR NOMBRE, RUT O INSTAGRAM..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                  className="w-full bg-neutral-900 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:border-red-500 outline-none uppercase placeholder:normal-case"
              />
          </div>

          {/* Estadísticas */}
          <div className="flex gap-4 text-xs">
              <div className="text-center">
                  <span className="block font-bold text-white text-lg">{users.length}</span>
                  <span className="text-gray-500 uppercase text-[9px]">Total</span>
              </div>
              <div className="text-center">
                  <span className="block font-bold text-blue-400 text-lg">{users.filter(u=>u.role==='promoter').length}</span>
                  <span className="text-gray-500 uppercase text-[9px]">Promotores</span>
              </div>
              <div className="text-center">
                  <span className="block font-bold text-green-500 text-lg">{users.filter(u=>u.isVip).length}</span>
                  <span className="text-gray-500 uppercase text-[9px]">VIPs</span>
              </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full flex flex-col lg:flex-row gap-6">

          {/* LISTA DE USUARIOS (Izquierda) */}
          <div className="flex-1 bg-black border border-white/10 rounded-2xl overflow-hidden flex flex-col">

              {/* Tabs Filtros */}
              <div className="flex border-b border-white/10 overflow-x-auto">
                  {[
                      { id: 'all', label: 'Todos', icon: Users },
                      { id: 'promoters', label: 'Promotores', icon: Megaphone },
                      { id: 'vip', label: 'VIPs', icon: Crown },
                      { id: 'banned', label: 'Bloqueados', icon: Ban },
                  ].map((tab) => (
                      <button
                          key={tab.id}
                          onClick={() => setFilterType(tab.id)}
                          className={`flex-1 py-3 px-4 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors border-b-2 ${filterType === tab.id ? 'border-red-600 text-white bg-neutral-900' : 'border-transparent text-gray-500 hover:text-white hover:bg-neutral-900/50'}`}
                      >
                          <tab.icon size={14} /> {tab.label}
                      </button>
                  ))}
              </div>

              {/* Lista Scrollable */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {filteredUsers.map((user) => (
                      <div
                          key={user.id}
                          onClick={() => setSelectedUserId(user.id)}
                          className={`p-3 rounded-xl border flex items-center gap-4 cursor-pointer transition-all hover:bg-neutral-800 ${selectedUserId === user.id ? 'bg-neutral-800 border-red-600/50' : 'bg-transparent border-white/5'}`}
                      >
                          {/* Avatar */}
                          <div className="relative">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${user.status === 'banned' ? 'bg-red-900 grayscale' : 'bg-gradient-to-br from-neutral-700 to-neutral-900 border border-white/10'}`}>
                                  {user.name.charAt(0)}
                              </div>
                              {user.role === 'promoter' && (
                                  <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-0.5 border border-black text-white">
                                      <Megaphone size={8} />
                                  </div>
                              )}
                              {user.isVip && (
                                  <div className="absolute -top-1 -right-1 bg-yellow-500 rounded-full p-0.5 border border-black text-black">
                                      <Crown size={8} />
                                  </div>
                              )}
                          </div>

                          {/* Info Principal */}
                          <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                  <h4 className={`text-sm font-bold truncate uppercase ${user.status === 'banned' ? 'text-gray-500 line-through' : 'text-white'}`}>{user.name}</h4>
                                  {user.status === 'banned' && <span className="text-[9px] bg-red-900/50 text-red-400 px-1.5 py-0.5 rounded uppercase font-bold">Bloqueado</span>}
                              </div>
                              <p className="text-xs text-gray-500 flex items-center gap-1 truncate uppercase">
                                  <Instagram size={10} /> @{user.instagram}
                                  <span className="mx-1">•</span>
                                  <span className="font-mono">{user.rut}</span>
                              </p>
                          </div>

                          {/* Métricas Rápidas */}
                          <div className="text-right hidden sm:block">
                              <p className="text-xs font-bold text-green-400">${(user.stats.totalSpent / 1000).toFixed(0)}k</p>
                              <p className="text-[10px] text-gray-500">{user.stats.ticketsBought} tickets</p>
                          </div>

                          <ChevronRight size={16} className="text-gray-600" />
                      </div>
                  ))}
              </div>
          </div>

          {/* DETALLE USUARIO (Derecha) */}
          {selectedUser ? (
              <div className="w-full lg:w-[400px] bg-black border border-white/10 rounded-2xl flex flex-col h-full animate-slide-up">

                  {/* Header Perfil */}
                  <div className="relative h-32 bg-gradient-to-b from-neutral-800 to-black p-6 flex flex-col items-center justify-end border-b border-white/10">
                      <div className="absolute top-4 right-4 flex gap-2">
                          <button
                              onClick={() => setSelectedUserId(null)}
                              className="p-2 bg-black/50 rounded-full text-white hover:bg-white hover:text-black transition-colors lg:hidden"
                          >
                              <X size={16} />
                          </button>
                      </div>
                      <div className="w-20 h-20 rounded-full bg-neutral-900 border-4 border-black absolute -bottom-10 flex items-center justify-center shadow-xl">
                          <span className="text-3xl font-black text-gray-700">{selectedUser.name.charAt(0)}</span>
                      </div>
                  </div>

                  <div className="mt-12 text-center px-6">
                      <h2 className="text-xl font-bold text-white flex items-center justify-center gap-2 uppercase">
                          {selectedUser.name}
                          {selectedUser.isVip && <Crown size={16} className="text-yellow-500 fill-yellow-500" />}
                      </h2>
                      <p className="text-sm text-gray-500 uppercase">@{selectedUser.instagram}</p>

                      {/* Botones Contacto */}
                      <div className="flex justify-center gap-3 mt-4">
                          <button onClick={() => window.open(`https://wa.me/${selectedUser.phone}`, '_blank')} className="flex items-center gap-2 px-4 py-2 bg-green-900/20 text-green-500 rounded-lg text-xs font-bold hover:bg-green-900/40 transition-colors border border-green-900/30">
                              <MessageCircle size={14} /> WhatsApp
                          </button>
                          <button onClick={() => window.open(`https://instagram.com/${selectedUser.instagram}`, '_blank')} className="flex items-center gap-2 px-4 py-2 bg-pink-900/20 text-pink-500 rounded-lg text-xs font-bold hover:bg-pink-900/40 transition-colors border border-pink-900/30">
                              <Instagram size={14} /> Instagram
                          </button>
                      </div>
                  </div>

                  {/* Panel de Control Usuario */}
                  <div className="p-6 space-y-6 overflow-y-auto flex-1">

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3">
                          <div className="bg-neutral-900 p-3 rounded-xl border border-white/5 text-center">
                              <p className="text-[10px] text-gray-500 uppercase font-bold">Inversión Total</p>
                              <p className="text-lg font-bold text-green-400">${formatCurrency(selectedUser.stats.totalSpent)}</p>
                          </div>
                          <div className="bg-neutral-900 p-3 rounded-xl border border-white/5 text-center">
                              <p className="text-[10px] text-gray-500 uppercase font-bold">Eventos Asistidos</p>
                              <p className="text-lg font-bold text-white">{selectedUser.stats.eventsAttended}</p>
                          </div>
                      </div>

                      {/* Promotor Toggle y Link (MODIFICADO) */}
                      <div className="space-y-2">
                          <div className="bg-neutral-900 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                              <div>
                                  <p className="text-sm font-bold text-white flex items-center gap-2">
                                      <Megaphone size={14} className={selectedUser.role === 'promoter' ? 'text-blue-500' : 'text-gray-500'} />
                                      Modo Promotor
                                  </p>
                                  <p className="text-[10px] text-gray-500">Habilita link de referido y código.</p>
                              </div>
                              <button
                                  onClick={() => togglePromoterStatus(selectedUser.id)}
                                  className={`w-12 h-6 rounded-full p-1 transition-colors ${selectedUser.role === 'promoter' ? 'bg-blue-600' : 'bg-neutral-700'}`}
                              >
                                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${selectedUser.role === 'promoter' ? 'translate-x-6' : 'translate-x-0'}`}></div>
                              </button>
                          </div>

                          {selectedUser.role === 'promoter' && (
                              <div className="bg-blue-900/20 border border-blue-500/30 p-3 rounded-xl space-y-3 animate-fade-in">
                                  <div className="text-center">
                                      <p className="text-[10px] text-blue-300 uppercase font-bold mb-1">Código Promotor (Editable)</p>
                                      <input
                                          type="text"
                                          value={selectedUser.promoterCode || ''}
                                          onChange={(e) => handlePromoterCodeChange(selectedUser.id, e.target.value)}
                                          className="w-full bg-black/50 border border-blue-500/50 rounded-lg text-2xl font-mono font-black text-white text-center tracking-widest focus:border-blue-400 outline-none uppercase p-2"
                                      />
                                  </div>

                                  <div className="flex items-center gap-2 bg-black/50 p-2 rounded-lg border border-white/10">
                                      <div className="flex-1 truncate text-xs text-gray-400 font-mono">
                                          https://hsu-events.cl/login?ref={selectedUser.promoterCode}
                                      </div>
                                      <button
                                          onClick={() => copyPromoterLink(selectedUser.promoterCode)}
                                          className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors flex items-center justify-center shadow-lg"
                                          title="Copiar Link"
                                      >
                                          <Copy size={16} />
                                      </button>
                                  </div>
                              </div>
                          )}
                      </div>

                      {/* Notas Internas */}
                      <div>
                          <div className="flex justify-between items-end mb-2">
                              <p className="text-xs text-gray-500 font-bold uppercase flex items-center gap-1"><StickyNote size={12}/> Notas Internas</p>
                          </div>
                          <textarea
                              value={selectedUser.notes || ''}
                              onChange={(e) => saveNotes(selectedUser.id, e.target.value)}
                              className="w-full bg-neutral-900 border border-white/10 rounded-xl p-3 text-xs text-gray-300 focus:border-red-500 outline-none h-24 resize-none"
                              placeholder="Escribe notas sobre este cliente..."
                          ></textarea>
                      </div>

                      {/* Historial Reciente */}
                      <div>
                          <p className="text-xs text-gray-500 font-bold uppercase mb-2">Últimas Compras</p>
                          <div className="space-y-2">
                              {selectedUser.history.length > 0 ? selectedUser.history.map((h) => (
                                  <div key={h.id} className="flex justify-between items-center p-2 bg-neutral-900 rounded-lg border border-white/5 text-xs">
                                      <div>
                                          <p className="text-white font-bold">{h.event}</p>
                                          <p className="text-gray-500">{h.item}</p>
                                      </div>
                                      <div className="text-right">
                                          <p className="text-white">${formatCurrency(h.amount)}</p>
                                          <p className="text-gray-600">{h.date}</p>
                                      </div>
                                  </div>
                              )) : (
                                  <p className="text-center text-xs text-gray-600 py-2">Sin historial reciente.</p>
                              )}
                          </div>
                      </div>

                      {/* Zona de Peligro */}
                      <div className="pt-4 border-t border-white/10">
                          <button
                              onClick={() => toggleBanStatus(selectedUser.id)}
                              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors ${selectedUser.status === 'banned' ? 'bg-neutral-800 text-gray-400 hover:text-white' : 'bg-red-900/20 text-red-500 border border-red-900/50 hover:bg-red-900/40'}`}
                          >
                              {selectedUser.status === 'banned' ? (
                                  <><CheckCircle size={14} /> DESBLOQUEAR USUARIO</>
                              ) : (
                                  <><Ban size={14} /> BLOQUEAR USUARIO</>
                              )}
                          </button>
                      </div>

                  </div>
              </div>
          ) : (
              // Placeholder cuando no hay selección
              <div className="hidden lg:flex w-[400px] bg-black/50 border border-white/5 rounded-2xl flex-col items-center justify-center text-gray-600 p-8 text-center">
                  <Users size={64} className="mb-4 opacity-20" />
                  <p className="text-lg font-bold">Selecciona un cliente</p>
                  <p className="text-sm">Visualiza su perfil, historial y gestiona su estado.</p>
              </div>
          )}

        </main>

        {/* TOAST */}
        {notification && (
          <div className={`absolute bottom-8 right-8 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up z-50 ${notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
              {notification.type === 'error' ? <AlertTriangle size={18}/> : <CheckCircle size={18} />}
              <span className="font-bold">{notification.msg}</span>
          </div>
        )}

        <style>{`
          @keyframes slide-up {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          .animate-slide-up {
            animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .animate-fade-in {
              animation: fadeIn 0.5s ease-out;
          }
          @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
          }
        `}</style>
      </div>
      <BottomNav />
    </>
  );
}
