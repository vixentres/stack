'use client';

import React, { useState, useEffect } from 'react';
import {
  ClipboardList, Package, UploadCloud, Search, Filter, CheckCircle, XCircle,
  MessageCircle, Instagram, Link as LinkIcon, DollarSign, User, AlertTriangle,
  Trash2, ArrowRight, Save, LayoutGrid, List, RefreshCw, Hand, ExternalLink,
  Calculator, Edit2, Lock, Unlock, X, FileText, Ban
} from 'lucide-react';

import { ordersService } from '../../src/services/orders.service';
import { inventoryService } from '../../src/services/inventory.service';
import { eventsService } from '../../src/services/events.service'; // Assuming events list is needed
import BottomNav from '@/src/components/BottomNav';

export default function OperationsPanel() {
  const [activeTab, setActiveTab] = useState('validation');
  const [notification, setNotification] = useState(null);
  const [assigningTicketData, setAssigningTicketData] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [eventsList, setEventsList] = useState([]); // Used for context
  const [inventory, setInventory] = useState([]);
  const [validationQueue, setValidationQueue] = useState([]);

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchValidationQueue = async () => {
    const queue = await ordersService.getValidationQueue();
    setValidationQueue(queue);
  };

  const fetchInventory = async () => {
    const inv = await inventoryService.getInventory();
    setInventory(inv);
  };

  const fetchEvents = async () => {
    const events = await eventsService.getAllEvents(); // Get all events for context
    setEventsList(events);
  };

  useEffect(() => {
    fetchEvents();
    if (activeTab === 'validation') {
      fetchValidationQueue();
    } else {
      fetchInventory();
    }
  }, [activeTab]);

  const handleApproveOrder = async (userId, tempId) => {
    await ordersService.approveOrder(userId, tempId);
    showNotification("Orden aprobada!", 'success');
    fetchValidationQueue(); // Refresh queue
    fetchInventory(); // Refresh inventory as tickets might be assigned
  };

  const handleRejectOrder = async (userId, tempId) => {
    await ordersService.rejectOrder(userId, tempId);
    showNotification("Orden rechazada.", 'error');
    fetchValidationQueue(); // Refresh queue
  };

  const handleAssignTicket = async (ticketId, assignmentData) => {
    await inventoryService.assignTicket(ticketId, assignmentData);
    showNotification("Ticket asignado!", 'success');
    fetchInventory();
    setAssigningTicketData(null);
  };

  const handleFreeTicket = async (ticketId) => {
    await inventoryService.freeTicket(ticketId);
    showNotification("Ticket liberado.", 'success');
    fetchInventory();
  };

  return (
    <>
      <div className="min-h-screen bg-neutral-900 text-gray-100 font-sans flex flex-col relative pb-24"> {/* Adjusted pb-24 for BottomNav */}
        {/* HEADER */}
        <header className="bg-black border-b border-white/10 px-6 py-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
          <h1 className="text-xl font-black text-white italic tracking-tighter">HSU<span className="text-red-600">OPS</span></h1>
          <div className="flex gap-1">
              <button onClick={() => setActiveTab('validation')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${activeTab === 'validation' ? 'bg-red-600 text-white' : 'text-gray-400'}`}>
                  <ClipboardList size={16} /> Validación
              </button>
              <button onClick={() => setActiveTab('inventory')} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${activeTab === 'inventory' ? 'bg-red-600 text-white' : 'text-gray-400'}`}>
                  <Package size={16} /> Inventario
              </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {activeTab === 'validation' && (
              <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-1">Validación de Pagos</h2>
                  <div className="grid grid-cols-1 gap-6">
                      {validationQueue.length === 0 ? (
                          <div className="text-center text-gray-500 py-10 border border-white/10 rounded-xl">
                              <CheckCircle size={32} className="mx-auto mb-3 text-green-500"/>
                              <p className="text-sm font-medium">No hay solicitudes de pago pendientes.</p>
                          </div>
                      ) : (
                          validationQueue.map((req) => (
                              <div key={req.userId} className="bg-black border border-white/10 rounded-2xl overflow-hidden shadow-lg">
                                  <div className="bg-neutral-900/80 p-4 border-b border-white/5 flex justify-between items-center">
                                      <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">{req.customerName.charAt(0)}</div>
                                          <div><h3 className="font-bold text-white text-sm">{req.customerName}</h3><span className="flex items-center gap-1 text-xs text-gray-400">@{req.customerIg}</span></div>
                                      </div>
                                  </div>
                                  <div className="divide-y divide-white/5">
                                      {req.tickets.map((t) => (
                                          <div key={t.tempId} className="p-4 flex flex-col md:flex-row gap-4 items-center">
                                              <div className="flex-1 w-full">
                                                  <div className="flex items-center gap-2 mb-1"><span className="text-white font-bold text-sm">{t.eventName}</span><span className="text-[10px] bg-neutral-800 text-gray-400 px-2 py-0.5 rounded border border-white/5">{t.variation}</span></div>
                                                  <div className="flex gap-6 text-xs mt-2">
                                                      <div><p className="text-gray-500 font-bold uppercase text-[9px]">Precio</p><p className="text-white font-mono">${t.salePrice.toLocaleString()}</p></div>
                                                      <div><p className="text-gray-500 font-bold uppercase text-[9px]">Pagado Ahora</p><p className="text-green-400 font-mono font-bold">+${t.payAmount.toLocaleString()}</p></div>
                                                      <div><p className="text-gray-500 font-bold uppercase text-[9px]">Saldo</p><p className={`font-mono font-bold ${t.salePrice - t.payAmount === 0 ? 'text-gray-500' : 'text-red-400'}`}>{t.salePrice - t.payAmount === 0 ? '$0' : `$${(t.salePrice - t.payAmount).toLocaleString()}`}</p></div>
                                                  </div>
                                              </div>
                                              <div className="flex gap-2">
                                                  <button onClick={() => handleApproveOrder(req.userId, t.tempId)} className="p-2 bg-neutral-800 hover:bg-green-600 text-gray-400 hover:text-white rounded-lg"><CheckCircle size={18}/></button>
                                                  <button onClick={() => handleRejectOrder(req.userId, t.tempId)} className="p-2 bg-neutral-800 hover:bg-red-600 text-gray-400 hover:text-white rounded-lg"><XCircle size={18}/></button>
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          ))
                      )}
                  </div>
              </div>
          )}

          {activeTab === 'inventory' && (
              <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-1">Inventario</h2>
                  <div className="grid grid-cols-1 gap-3">
                      {inventory.length === 0 ? (
                          <div className="text-center text-gray-500 py-10 border border-white/10 rounded-xl">
                              <Package size={32} className="mx-auto mb-3 text-gray-600"/>
                              <p className="text-sm font-medium">No hay tickets en el inventario.</p>
                          </div>
                      ) : (
                          inventory.map((item) => {
                              const isPaid = item.isAssigned && item.assignedTo.status === 'paid';
                              const utility = item.isAssigned ? item.assignedTo.paidAmount - item.cost : 0;
                              return (
                                  <div key={item.id} className={`bg-black border rounded-xl p-4 flex flex-col md:flex-row items-center gap-4 transition-all ${item.isAssigned ? (isPaid ? 'border-green-900/30 bg-green-900/5' : 'border-red-900/30 bg-red-900/5') : 'border-white/10'}`}>
                                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${!item.isAssigned ? 'bg-neutral-800 text-gray-500' : (isPaid ? 'bg-green-600 text-white' : 'bg-red-600 text-white')}`}>
                                          {!item.isAssigned ? <Package size={20}/> : (isPaid ? <CheckCircle size={20}/> : <Lock size={20}/>)}
                                      </div>
                                      <div className="flex-1 w-full text-center md:text-left">
                                          <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                                              <span className="text-xs text-gray-500 font-mono">#{item.id}</span>
                                              {item.isAssigned ? <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${isPaid ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{isPaid ? 'PAGADO' : 'RESERVA'}</span> : <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-neutral-800 text-gray-400">LIBRE</span>}
                                          </div>
                                          <span className="text-white font-bold text-sm">{item.name}</span>
                                      </div>
                                      <div className="grid grid-cols-4 gap-4 text-xs bg-neutral-900/50 p-2 rounded-lg border border-white/5 w-full md:w-auto text-center">
                                          <div><p className="text-gray-500 font-bold text-[9px] uppercase">Costo</p><p className="text-gray-300">${item.cost.toLocaleString()}</p></div>
                                          <div><p className="text-gray-500 font-bold text-[9px] uppercase">Venta</p><p className="text-white font-bold">${item.isAssigned ? item.assignedTo.salePrice.toLocaleString() : '-'}</p></div>
                                          <div><p className="text-gray-500 font-bold text-[9px] uppercase">Saldo</p><p className="text-gray-500">${item.isAssigned ? (item.assignedTo.salePrice - item.assignedTo.paidAmount).toLocaleString() : '-'}</p></div>
                                          <div><p className="text-gray-500 font-bold text-[9px] uppercase">Utilidad</p><p className={utility > 0 ? 'text-green-400 font-bold' : 'text-gray-500'}>${item.isAssigned ? utility.toLocaleString() : '-'}</p></div>
                                      </div>
                                      <div className="flex gap-2 shrink-0">
                                          {item.isAssigned ? (
                                              <button onClick={() => handleFreeTicket(item.id)} className="p-2 bg-red-800/20 border border-red-900/30 text-red-400 rounded-lg hover:bg-red-800/40"><Unlock size={18}/></button>
                                          ) : (
                                              <button onClick={() => setAssigningTicketData({ isOpen: true, ticketId: item.id })} className="p-2 bg-green-800/20 border border-green-900/30 text-green-400 rounded-lg hover:bg-green-800/40"><Hand size={18}/></button>
                                          )}
                                      </div>
                                  </div>
                              );
                          })
                      )}
                  </div>
              </div>
          )}
        </main>

        {notification && (
          <div className="absolute bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl z-50">
              {notification.type === 'error' ? <AlertTriangle size={18}/> : <CheckCircle size={18} />}
              <span className="font-bold">{notification.msg}</span>
          </div>
        )}

        {assigningTicketData?.isOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-neutral-900 w-full max-w-xs rounded-2xl border border-white/10 p-5 shadow-2xl animate-slide-up">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-white font-bold text-sm flex items-center gap-2"><Hand size={16}/> Asignar Ticket</h3>
                      <button onClick={() => setAssigningTicketData(null)} className="text-gray-500 hover:text-white"><X size={18}/></button>
                  </div>
                  <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target);
                      handleAssignTicket(assigningTicketData.ticketId, {
                          ticketId: `T-${Date.now()}`,
                          customerName: formData.get('customerName'),
                          customerIg: formData.get('customerIg'),
                          salePrice: parseInt(formData.get('salePrice')) || 0,
                          paidAmount: parseInt(formData.get('paidAmount')) || 0,
                          status: formData.get('status'),
                          manuallyUnlocked: false,
                      });
                  }} className="space-y-3">
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Nombre Cliente</label><input name="customerName" required className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Instagram (sin @)</label><input name="customerIg" className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Precio de Venta</label><input name="salePrice" type="number" required className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Monto Pagado</label><input name="paidAmount" type="number" required className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Estado</label>
                          <select name="status" className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none">
                              <option value="reserved">Reservado</option>
                              <option value="paid">Pagado</option>
                          </select>
                      </div>
                      <button type="submit" className="w-full bg-red-600 text-white font-bold py-2 rounded-lg mt-2 text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"><Save size={14}/> Asignar Ticket</button>
                  </form>
              </div>
          </div>
        )}

        <style>{`
          @keyframes slide-up {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          .animate-slide-up {
            animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .scrollbar-hide::-webkit-scrollbar {
              display: none;
          }
          .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
          }
        `}</style>
      </div>
      <BottomNav />
    </>
  );
}
