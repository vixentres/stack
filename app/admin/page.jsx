'use client';

import React, { useState, useEffect } from 'react';
import { eventsService } from '../../src/services/events.service';
import { useGlobalConfig } from '../../src/context/GlobalConfigContext';
import BottomNav from '@/src/components/BottomNav';
import {
  Settings, Calendar, DollarSign, Image as ImageIcon, Save, Plus, Trash2,
  Smartphone, CreditCard, Users, LayoutDashboard, Menu, X, ChevronRight, ChevronLeft,
  ExternalLink, Edit3, CheckCircle, ArrowUp, ArrowDown, Eye, EyeOff, Lock, Ticket, MapPin, History, Loader2, AlertTriangle
} from 'lucide-react';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('events');
  const [notification, setNotification] = useState(null);
  const [events, setEvents] = useState([]);
  const [editingEventId, setEditingEventId] = useState(null);

  const { globalConfig, updateGlobalConfig, loading: configLoading } = useGlobalConfig();

  // Local state to manage changes before saving globally
  const [localGlobalConfig, setLocalGlobalConfig] = useState(globalConfig || {
    bankDetails: {},
    whatsapp: "",
    instagramUser: "", // Mapped from context.instagram
    loginLogoUrl: ""
  });

  useEffect(() => {
    if (!configLoading && globalConfig) {
      setLocalGlobalConfig({
        whatsapp: globalConfig.whatsapp,
        instagramUser: globalConfig.instagram, // Map context.instagram to localGlobalConfig.instagramUser
        loginLogoUrl: globalConfig.loginLogoUrl,
        bankDetails: {
          bankName: globalConfig.bankDetails.bankName,
          accountType: globalConfig.bankDetails.accountType,
          accountNumber: globalConfig.bankDetails.accountNumber,
          rut: globalConfig.bankDetails.rut,
          companyName: globalConfig.bankDetails.companyName,
          email: globalConfig.bankDetails.email,
        }
      });
    }
  }, [configLoading, globalConfig]);

  useEffect(() => {
    const loadEvents = async () => {
      const allEvents = await eventsService.getAllEvents(); // Get all events, active or not
      setEvents(allEvents);
    };
    loadEvents();
  }, []);

  const activeEvent = editingEventId ? events.find(e => e.id === editingEventId) : null;

  // --- HANDLERS ---
  const handleGlobalChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('bankDetails.')) {
      const field = name.split('.')[1];
      setLocalGlobalConfig(prev => ({
        ...prev,
        bankDetails: {
          ...prev.bankDetails,
          [field]: value
        }
      }));
    } else {
      setLocalGlobalConfig(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleEventChange = async (field, value) => {
    await eventsService.updateEvent(editingEventId, { [field]: value });
    setEvents(prev => prev.map(ev => ev.id === editingEventId ? { ...ev, [field]: value } : ev));
  };

  const handleVariationChange = async (variationId, field, value) => {
    const eventToUpdate = events.find(ev => ev.id === editingEventId);
    if (!eventToUpdate) return;

    const updatedVariations = eventToUpdate.variations.map(v =>
      v.id === variationId ? { ...v, [field]: value } : v
    );
    await eventsService.updateEvent(editingEventId, { variations: updatedVariations });
    setEvents(prev => prev.map(ev =>
      ev.id === editingEventId ? { ...ev, variations: updatedVariations } : ev
    ));
  };

  // --- GESTIÓN DE ORDEN Y ESTADO ---
  const toggleEventStatus = async (id, e) => {
    e.stopPropagation();
    const eventToToggle = events.find(ev => ev.id === id);
    if (eventToToggle) {
      await eventsService.updateEvent(id, { isActive: !eventToToggle.isActive });
      setEvents(prev => prev.map(ev => ev.id === id ? { ...ev, isActive: !ev.isActive } : ev));
      showNotification(eventToToggle.isActive ? "Evento ocultado" : "Evento visible", "success");
    }
  };

  const moveEvent = async (id, direction, e) => {
    e.stopPropagation();
    const eventIndex = events.findIndex(ev => ev.id === id);
    if (eventIndex === -1) return;

    const newIndex = eventIndex + direction;
    if (newIndex >= 0 && newIndex < events.length) {
      const updatedEvents = [...events];
      const [movedEvent] = updatedEvents.splice(eventIndex, 1);
      updatedEvents.splice(newIndex, 0, movedEvent);
      setEvents(updatedEvents);
      // In a real application, you'd send an API call to update the order in the backend
      showNotification("Orden de evento actualizada localmente.", "success");
    }
  };


  const addVariation = async () => {
    const newVariation = {
      id: Date.now(),
      name: "Nueva Categoría",
      price: 0,
      originalPrice: 0,
      reservationPrice: 0,
      allowReserve: true
    };
    const eventToUpdate = events.find(ev => ev.id === editingEventId);
    if (!eventToUpdate) return;

    const newVariations = [...(eventToUpdate.variations || []), newVariation];
    await eventsService.updateEvent(editingEventId, { variations: newVariations });
    setEvents(prev => prev.map(ev =>
      ev.id === editingEventId ? { ...ev, variations: newVariations } : ev
    ));
  };

  const removeVariation = async (variationId) => {
    const eventToUpdate = events.find(ev => ev.id === editingEventId);
    if (!eventToUpdate) return;

    const newVariations = eventToUpdate.variations.filter(v => v.id !== variationId);
    await eventsService.updateEvent(editingEventId, { variations: newVariations });
    setEvents(prev => prev.map(ev =>
      ev.id === editingEventId ? { ...ev, variations: newVariations } : ev
    ));
  };

  const deleteEvent = async (id, e) => {
      e.stopPropagation();
      if(window.confirm("¿Estás seguro de eliminar este evento permanentemente?")) {
          await eventsService.deleteEvent(id);
          setEvents(prev => prev.filter(ev => ev.id !== id));
          setEditingEventId(null); // Deselect event after deletion
          showNotification("Evento eliminado exitosamente", "success");
      }
  };

  const saveChanges = async () => {
    if (activeTab === 'global') {
      // The context updateGlobalConfig already handles mapping to service format.
      await updateGlobalConfig(localGlobalConfig);
      setNotification({ msg: "Configuración global guardada exitosamente", type: "success" });
    } else if (activeTab === 'events' && editingEventId && activeEvent) {
        // Event changes are saved on-the-fly by handleEventChange and handleVariationChange
        // This button is more for confirmation/visual feedback now.
        setNotification({ msg: "Cambios del evento guardados automáticamente", type: "success" });
    }
    setTimeout(() => setNotification(null), 3000);
  };

  const createNewEvent = async () => {
      const newEventData = {
          name: "Nuevo Evento (Borrador)",
          image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3",
          mapsLink: "",
          date: '',
          time: '21:00',
          discountTag: "NUEVO",
          variations: [
              { id: 'v1', name: "General", price: 0, originalPrice: 0, reservationPrice: 0, allowReserve: true }
          ],
          isActive: false // New events are initially inactive
      };
      const newEvent = await eventsService.createEvent(newEventData);
      setEvents(prev => [...prev, newEvent]);
      setEditingEventId(newEvent.id);
      showNotification("Nuevo evento creado como borrador", "success");
  };

  // --- HELPERS VISUALES ---
  const safeFormatPrice = (val) => {
      if (typeof val !== 'number') return '0';
      return val.toLocaleString('es-CL');
  };

  const formatDateForPreview = (dateString) => {
      if (!dateString) return 'TBA';
      try {
          const [year, month, day] = dateString.split('-');
          const date = new Date(year, month - 1, day);
          return date.toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
      } catch (e) {
          return dateString;
      }
  };

  if (configLoading) return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;

  return (
    <>
      <div className="min-h-screen bg-neutral-900 text-gray-100 font-sans flex overflow-hidden pb-24"> {/* Adjusted pb-24 for BottomNav */}

        {/* --- SIDEBAR (Removido, ahora en layout) --- */}

        {/* --- MAIN CONTENT --- */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden">

          {/* Header */}
          <header className="h-16 border-b border-white/10 bg-neutral-900 flex items-center justify-between px-6 shrink-0 z-20">
              <div className="md:hidden font-black italic">HSU<span className="text-red-600">ADMIN</span></div>
              <h2 className="hidden md:block text-lg font-bold text-gray-200">
                  {activeTab === 'global' ? 'Configuración Global del Sistema' : editingEventId ? 'Editando Evento' : 'Lista de Eventos Activos'}
              </h2>
              <button onClick={saveChanges} className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-200 transition-colors">
                  <Save size={16} />
                  <span className="hidden sm:inline">Guardar Cambios</span>
              </button>
          </header>

          {/* Scrollable Content Area */}
          <main className="flex-1 overflow-y-auto p-6 relative">

              {/* --- TAB: CONFIGURACIÓN GLOBAL --- */}
              {activeTab === 'global' && localGlobalConfig && (
                  <div className="max-w-4xl mx-auto space-y-6 pb-20">
                      <div className="bg-black border border-white/10 rounded-2xl p-6">
                          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                              <CreditCard size={20} className="text-red-500"/> Datos Bancarios (Se copian al cliente)
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">Nombre Banco</label>
                                  <input name="bankDetails.bankName" value={localGlobalConfig.bankDetails.bankName || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">Tipo de Cuenta</label>
                                  <input name="bankDetails.accountType" value={localGlobalConfig.bankDetails.accountType || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">Número de Cuenta</label>
                                  <input name="bankDetails.accountNumber" value={localGlobalConfig.bankDetails.accountNumber || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">RUT / ID Empresa</label>
                                  <input name="bankDetails.rut" value={localGlobalConfig.bankDetails.rut || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">Email de Pagos</label>
                                  <input name="bankDetails.email" value={localGlobalConfig.bankDetails.email || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                          </div>
                      </div>

                      <div className="bg-black border border-white/10 rounded-2xl p-6">
                          <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
                              <Settings size={20} className="text-red-500"/> Configuración de Marca & Acceso
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">URL Logo Login (Formato 1:1)</label>
                                  <div className="flex gap-2">
                                      <input name="loginLogoUrl" value={localGlobalConfig.loginLogoUrl || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                                      <div className="w-10 h-10 rounded-lg bg-neutral-800 border border-white/10 overflow-hidden shrink-0">
                                          <img src={localGlobalConfig.loginLogoUrl} alt="Logo Preview" className="w-full h-full object-cover" />
                                      </div>
                                  </div>
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">WhatsApp Business</label>
                                  <input name="whatsapp" value={localGlobalConfig.whatsapp || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                              <div className="space-y-1">
                                  <label className="text-xs text-gray-500 uppercase font-bold">Usuario Instagram (sin @)</label>
                                  <input name="instagramUser" value={localGlobalConfig.instagramUser || ''} onChange={handleGlobalChange} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-red-500 outline-none" />
                              </div>
                          </div>
                      </div>
                  </div>
              )}

              {/* --- TAB: LISTA DE EVENTOS --- */}
              {activeTab === 'events' && !editingEventId && (
                  <div className="max-w-6xl mx-auto pb-20">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <button onClick={createNewEvent} className="h-full min-h-[300px] rounded-2xl border-2 border-dashed border-white/10 hover:border-red-500 hover:bg-red-500/5 transition-all flex flex-col items-center justify-center group">
                              <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-white mb-4 group-hover:bg-red-600 transition-colors shadow-lg">
                                  <Plus size={32} />
                              </div>
                              <span className="text-gray-400 font-bold group-hover:text-white text-lg">Crear Nuevo Evento</span>
                          </button>

                          {events.map((ev, index) => (
                              <div
                                  key={ev.id}
                                  onClick={() => setEditingEventId(ev.id)}
                                  className={`bg-black border rounded-2xl overflow-hidden group hover:border-white/40 transition-all cursor-pointer relative shadow-xl flex flex-col ${ev.isActive ? 'border-white/10' : 'border-red-900/30 opacity-70'}`}
                              >
                                  <div className="h-40 overflow-hidden relative">
                                      <img src={ev.image} className={`w-full h-full object-cover transition-all duration-500 ${ev.isActive ? 'grayscale-0' : 'grayscale'}`} alt="" />
                                      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                                      <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-bold text-white border border-white/10 flex items-center gap-1">
                                          <Ticket size={10} /> {ev.variations.length} Tipos
                                      </div>
                                      {!ev.isActive && (
                                          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                                              <div className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                                  <EyeOff size={12}/> DESACTIVADO
                                              </div>
                                          </div>
                                      )}
                                  </div>

                                  <div className="p-5 flex-1 flex flex-col">
                                      <h3 className="font-bold text-white italic truncate text-lg mb-1">{ev.name}</h3>
                                      <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar size={12}/> {formatDateForPreview(ev.date || '')} • {ev.time}</p>

                                      <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                                          <div className="flex bg-neutral-900 rounded-lg p-1 border border-white/5">
                                              <button onClick={(e) => moveEvent(ev.id, -1, e)} disabled={index === 0} className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white disabled:opacity-30"><ArrowUp size={14}/></button>
                                              <button onClick={(e) => moveEvent(ev.id, 1, e)} disabled={index === events.length - 1} className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white disabled:opacity-30"><ArrowDown size={14}/></button>
                                          </div>
                                          <div className="flex gap-2">
                                              <button onClick={(e) => toggleEventStatus(ev.id, e)} className={`p-2 rounded-lg border ${ev.isActive ? 'bg-neutral-900 border-white/10 text-gray-400 hover:text-white' : 'bg-red-900/20 border-red-500/30 text-red-500 hover:bg-red-900/40'}`} title={ev.isActive ? "Ocultar Evento" : "Mostrar Evento"}>{ev.isActive ? <Eye size={16}/> : <EyeOff size={16}/>}</button>
                                              <button onClick={(e) => deleteEvent(ev.id, e)} className="p-2 bg-neutral-900 border border-white/10 rounded-lg text-gray-400 hover:text-red-500 hover:border-red-500/50 transition-colors" title="Eliminar"><Trash2 size={16}/></button>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {/* --- TAB: EDITOR DE EVENTO (SPLIT VIEW) --- */}
              {activeTab === 'events' && editingEventId && activeEvent && (
                  <div className="flex flex-col lg:flex-row gap-8 h-full pb-20">

                      {/* COLUMNA IZQUIERDA: FORMULARIO */}
                      <div className="flex-1 space-y-6 overflow-y-auto pr-2">
                          <div className="flex items-center justify-between mb-2">
                              <button onClick={() => setEditingEventId(null)} className="text-sm text-gray-500 hover:text-white flex items-center gap-1">
                                  <ChevronLeft size={16}/> Volver a lista
                              </button>
                              <span className={`text-xs px-2 py-1 rounded font-bold ${activeEvent.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                  {activeEvent.isActive ? 'VISIBLE AL PÚBLICO' : 'OCULTO (BORRADOR)'}
                              </span>
                          </div>

                          {/* 1. Información Básica */}
                          <div className="bg-black border border-white/10 rounded-2xl p-6">
                              <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Información del Evento</h3>
                              <div className="space-y-4">
                                  <div>
                                      <label className="text-xs text-gray-500 font-bold block mb-1">Nombre del Evento</label>
                                      <input type="text" value={activeEvent.name} onChange={(e) => handleEventChange('name', e.target.value)} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none" />
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                      <div>
                                          <label className="text-xs text-gray-500 font-bold block mb-1">Fecha</label>
                                          <div className="relative">
                                              <input type="date" value={activeEvent.date} onChange={(e) => handleEventChange('date', e.target.value)} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none appearance-none"/>
                                              <Calendar className="absolute right-3 top-2.5 text-gray-500 pointer-events-none" size={16} />
                                          </div>
                                      </div>
                                      <div>
                                          <label className="text-xs text-gray-500 font-bold block mb-1">Hora</label>
                                          <input type="text" value={activeEvent.time} onChange={(e) => handleEventChange('time', e.target.value)} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none" />
                                      </div>
                                  </div>
                                  <div>
                                      <label className="text-xs text-gray-500 font-bold block mb-1">URL Imagen (Banner)</label>
                                      <div className="flex gap-2">
                                          <input type="text" value={activeEvent.image} onChange={(e) => handleEventChange('image', e.target.value)} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none text-xs truncate" />
                                          <button className="p-2 bg-neutral-800 rounded-lg text-gray-400 hover:text-white"><ImageIcon size={18}/></button>
                                      </div>
                                  </div>
                                  <div>
                                      <label className="text-xs text-gray-500 font-bold block mb-1">Link Google Maps (Ubicación)</label>
                                      <div className="flex gap-2">
                                          <input
                                              type="text"
                                              value={activeEvent.mapsLink || ''}
                                              onChange={(e) => handleEventChange('mapsLink', e.target.value)}
                                              placeholder="https://maps.app.goo.gl/..."
                                              className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none text-xs truncate"
                                          />
                                          <button className="p-2 bg-neutral-800 rounded-lg text-gray-400 hover:text-white"><MapPin size={18}/></button>
                                      </div>
                                  </div>
                                  <div>
                                      <label className="text-xs text-gray-500 font-bold block mb-1">Etiqueta Descuento</label>
                                      <input type="text" value={activeEvent.discountTag} onChange={(e) => handleEventChange('discountTag', e.target.value)} className="w-full bg-neutral-900 border border-white/10 rounded-lg px-3 py-2 text-white focus:border-red-500 outline-none" />
                                  </div>
                              </div>
                          </div>

                          {/* 2. Categorías */}
                          <div className="bg-black border border-white/10 rounded-2xl p-6">
                              <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
                                  <h3 className="text-white font-bold text-sm uppercase tracking-wider">Categorías de Entradas</h3>
                                  <button onClick={addVariation} className="text-[10px] bg-white text-black px-2 py-1 rounded font-bold hover:bg-gray-200 flex items-center gap-1">
                                      <Plus size={12}/> Añadir Ticket
                                  </button>
                              </div>

                              <div className="space-y-4">
                                  {activeEvent.variations.map((variant) => (
                                      <div key={variant.id} className="bg-neutral-900/50 border border-white/5 rounded-xl p-4 relative group">
                                          <button onClick={() => removeVariation(variant.id)} className="absolute top-2 right-2 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                              <Trash2 size={16} />
                                          </button>

                                          <div className="grid grid-cols-1 gap-3 mb-3">
                                              <div>
                                                  <label className="text-[10px] text-gray-500 font-bold">Nombre Ticket</label>
                                                  <input value={variant.name} onChange={(e) => handleVariationChange(variant.id, 'name', e.target.value)} className="w-full bg-black border border-white/10 rounded px-2 py-1 text-sm text-white focus:border-red-500 outline-none" />
                                              </div>
                                          </div>

                                          <div className="grid grid-cols-3 gap-3">
                                              <div>
                                                  <label className="text-[10px] text-gray-500 font-bold">Precio Lista (Tachado)</label>
                                                  <input type="number" value={variant.originalPrice} onChange={(e) => handleVariationChange(variant.id, 'originalPrice', parseInt(e.target.value) || 0)} className="w-full bg-black border border-white/10 rounded px-2 py-1 text-sm text-gray-400 focus:border-red-500 outline-none" />
                                              </div>
                                              <div>
                                                  <label className="text-[10px] text-green-500 font-bold">Precio Final</label>
                                                  <input type="number" value={variant.price} onChange={(e) => handleVariationChange(variant.id, 'price', parseInt(e.target.value) || 0)} className="w-full bg-black border border-white/10 rounded px-2 py-1 text-sm text-white font-bold focus:border-red-500 outline-none" />
                                              </div>
                                              <div>
                                                  <label className="text-[10px] text-blue-400 font-bold">Monto Reserva</label>
                                                  <input type="number" value={variant.reservationPrice} onChange={(e) => handleVariationChange(variant.id, 'reservationPrice', parseInt(e.target.value) || 0)} className="w-full bg-black border border-white/10 rounded px-2 py-1 text-sm text-white focus:border-red-500 outline-none" />
                                              </div>
                                          </div>

                                          <div className="mt-3 flex items-center gap-2">
                                              <input
                                                  type="checkbox"
                                                  checked={variant.allowReserve}
                                                  onChange={(e) => handleVariationChange(variant.id, 'allowReserve', e.target.checked)}
                                                  className="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                                              />
                                              <label className="text-xs text-gray-400">Permitir pago parcial (Reserva)</label>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      </div>

                      {/* COLUMNA DERECHA: PREVIEW */}
                      <div className="w-full lg:w-[380px] shrink-0 hidden lg:block">
                          <div className="sticky top-6">
                              <div className="flex items-center justify-between mb-4">
                                  <h3 className="text-white font-bold flex items-center gap-2">
                                      <Smartphone size={18} /> Vista Previa App Cliente
                                  </h3>
                                  <span className="text-[10px] bg-red-600 px-2 py-0.5 rounded text-white font-bold">LIVE</span>
                              </div>

                              <div className="bg-black w-full h-[700px] rounded-[40px] shadow-2xl border-[8px] border-neutral-800 relative overflow-hidden ring-1 ring-white/10 flex flex-col">
                                  {/* Barra Status */}
                                  <div className="bg-black text-white px-6 py-3 flex justify-between text-xs items-center z-10 relative">
                                      <span>23:45</span>
                                      <div className="w-20 h-5 bg-neutral-800 rounded-full absolute left-1/2 transform -translate-x-1/2 top-2"></div>
                                      <div className="flex gap-1"><span>5G</span><span className="text-red-500">100%</span></div>
                                  </div>
                                  {/* Contenido App (Simulado) */}
                                  <div className="p-4 bg-neutral-900 h-full overflow-y-auto pb-20 scrollbar-hide flex flex-col gap-6">
                                      {/* HEADER */}
                                      <div className="flex justify-between items-center px-2">
                                          <div>
                                              <div className="font-black italic text-white text-lg">HARDER<span className="text-red-600">STYLES</span></div>
                                              <div className="text-[8px] uppercase tracking-widest text-gray-500">United Store</div>
                                          </div>
                                          <div className="flex gap-2">
                                              <div className="w-8 h-8 rounded-full bg-neutral-800"></div>
                                              <div className="w-8 h-8 rounded-full bg-red-600"></div>
                                          </div>
                                      </div>
                                      {/* EVENTO PRINCIPAL */}
                                      <div>
                                          <div className="flex justify-between items-center mb-3 ml-1">
                                              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Destacados</h2>
                                              <div className="flex gap-2">
                                                  <div className="p-1.5 bg-neutral-800 rounded-full text-pink-500"><div className="w-3 h-3 bg-current rounded-full"></div></div>
                                                  <div className="p-1.5 bg-neutral-800 rounded-full text-green-500"><div className="w-3 h-3 bg-current rounded-full"></div></div>
                                              </div>
                                          </div>
                                          <div className="bg-neutral-900 rounded-3xl shadow-lg overflow-hidden border border-white/10 relative group">
                                              <div className="h-56 overflow-hidden relative">
                                                  <img src={activeEvent.image} alt={activeEvent.name} className="w-full h-full object-cover opacity-80" />
                                                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                                                  <div className="absolute bottom-4 left-4 right-4">
                                                      <span className="text-white text-[10px] font-bold bg-red-600 px-2 py-0.5 rounded uppercase tracking-wider mb-2 inline-block">
                                                          {activeEvent.discountTag}
                                                      </span>
                                                      <h2 className="text-xl font-black text-white leading-none italic">{activeEvent.name}</h2>
                                                  </div>
                                                  {!activeEvent.isActive && (
                                                      <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                                                          <p className="text-white font-bold uppercase tracking-widest border-2 border-white px-4 py-2">Oculto</p>
                                                      </div>
                                                  )}
                                              </div>
                                              <div className="p-4 bg-neutral-900">
                                                  <div className="flex justify-between items-end mb-4">
                                                      <div>
                                                          <p className="text-gray-400 text-xs flex items-center gap-1"><Calendar size={12}/> {formatDateForPreview(activeEvent.date)} • {activeEvent.time} hrs</p>
                                                          <p className="text-gray-500 text-[10px] mt-1">Movistar Arena, Santiago</p>
                                                      </div>
                                                      <div className="text-right">
                                                          {activeEvent.variations.length > 1 ? (
                                                              <>
                                                                  <span className="block text-gray-400 text-[10px] uppercase">Desde</span>
                                                                  <span className="block text-2xl font-black text-white italic">
                                                                      ${safeFormatPrice(Math.min(...activeEvent.variations.map(v => v.price)))}
                                                                  </span>
                                                              </>
                                                          ) : (
                                                              <>
                                                                  <span className="block text-gray-600 text-xs line-through">${safeFormatPrice(activeEvent.variations[0]?.originalPrice)}</span>
                                                                  <span className="block text-2xl font-black text-white italic">${safeFormatPrice(activeEvent.variations[0]?.price)}</span>
                                                              </>
                                                          )}
                                                      </div>
                                                  </div>
                                                  <div className="w-full bg-white text-black py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-black uppercase tracking-wide">
                                                      {activeEvent.variations.length > 1 ? 'Seleccionar Entrada' : 'Agregar al Carro'}
                                                  </div>
                                              </div>
                                          </div>
                                      </div>
                                      {/* SECCIÓN HISTORIAL SIMULADA */}
                                      <div className="opacity-50">
                                          <div className="flex items-center gap-2 mb-3 ml-1">
                                              <History size={14} className="text-gray-500"/>
                                              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Historial de Eventos</h2>
                                          </div>
                                          <div className="bg-black rounded-lg border border-white/10 flex h-16 overflow-hidden relative grayscale">
                                              <div className="flex-1 p-2 flex flex-col justify-center">
                                                  <h4 className="text-xs font-bold text-white">Evento Pasado</h4>
                                              </div>
                                          </div>
                                      </div>
                                      {/* BOTÓN UBICACIÓN (NUEVO - Debajo de todo) */}
                                      {activeEvent.mapsLink && (
                                          <a
                                              href={activeEvent.mapsLink}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="w-full py-3 bg-neutral-800 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-gray-400 hover:text-white hover:border-white/30 transition-all text-xs font-bold uppercase tracking-wider mt-4"
                                          >
                                              <MapPin size={16} /> Cómo Llegar (Google Maps)
                                          </a>
                                      )}
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              )}

          </main>
        </div>

        {/* TOAST */}
        {notification && (
          <div className={`absolute bottom-8 right-8 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up z-50 ${notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
              {notification.type === 'error' ? <AlertTriangle size={18}/> : <CheckCircle size={18} />}
              <span className="font-bold">{notification.msg}</span>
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
