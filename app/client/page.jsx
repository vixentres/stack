'use client';

import React, { useState, useEffect } from 'react';
import {
  ShoppingBag, X, Plus, Minus, Smartphone, ArrowRight, Heart, Landmark, Ticket,
  QrCode, Calendar, Clock, Lock, CheckCircle, Clock3, Share2, Settings, Eye,
  EyeOff, History, ChevronRight, ChevronLeft, MessageCircle, Instagram, Crown,
  Star, Tag, Banknote, Loader2, Save, AlertTriangle
} from 'lucide-react';

import { authService } from "@/src/services/auth.service";
import { eventsService } from '../../src/services/events.service';
import { useGlobalConfig } from '../../src/context/GlobalConfigContext';
import { clientsService } from '../../src/services/clients.service';
import { ordersService } from '../../src/services/orders.service';
import BottomNav from '@/src/components/BottomNav';

export default function HomePage() {
  // --- ESTADOS GLOBALES ---
    const [loading, setLoading] = useState(true);
    // This is a local loading state for the data fetching in this component.
    // The global config loading is handled by useGlobalConfig().
  const [notification, setNotification] = useState(null);
  const { globalConfig, loading: configLoading } = useGlobalConfig();

  // --- ESTADOS DE DATOS ---
  const [userProfile, setUserProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState({});

  const [eventsList, setEventsList] = useState([]);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);

  const [cart, setCart] = useState([]);
  const [tickets, setTickets] = useState([]);

  // --- ESTADOS DE UI ---
  const [showSettings, setShowSettings] = useState(false);
  const [promoterSession, setPromoterSession] = useState({ code: '', isLocked: false });

  // --- MODALES ---
  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: null, item: null, totalToPay: 0, ticketId: null });
  const [amountInputModal, setAmountInputModal] = useState({ isOpen: false, ticketId: null, maxAmount: 0 });
  const [ticketSelectorModal, setTicketSelectorModal] = useState({ isOpen: false, event: null });
  const [customAmount, setCustomAmount] = useState("");

  const activeEvent = eventsList.length > 0 ? eventsList[currentEventIndex] : null;
  const featuredEvents = eventsList; // Para los dots del slider

  // Bancos
  const banks = [
    { name: 'BancoEstado', scheme: 'bancoestado://', bgColor: 'bg-[#FF6600]', textColor: 'text-white' },
    { name: 'Banco de Chile', scheme: 'bancochile://', bgColor: 'bg-[#002C6A]', textColor: 'text-white' },
    { name: 'Santander', scheme: 'santander://', bgColor: 'bg-[#EC0000]', textColor: 'text-white' },
    { name: 'Banco Falabella', scheme: 'bancofalabella://', bgColor: 'bg-[#3F9C35]', textColor: 'text-white' },
    { name: 'Bci', scheme: 'bci://', bgColor: 'bg-[#00A1DE]', textColor: 'text-white' },
    { name: 'Scotiabank', scheme: 'scotiago://', bgColor: 'bg-[#EC111A]', textColor: 'text-white' }
  ];

  // --- CARGA INICIAL ---
  useEffect(() => {
    const initData = async () => {
        try {
            const session = authService.getSession();

            // globalConfig is now from context

            const events = await eventsService.getEvents();

            if (events && events.length > 0) {
                const formattedEvents = events.map(ev => ({
                    id: ev.id,
                    name: ev.name,
                    image: ev.image || ev.image_url || "https://images.unsplash.com/photo-1514525253440-b393452e8d26?ixlib=rb-4.0.3",
                    date: ev.date,
                    time: ev.time,
                    discount: ev.discountTag || "TICKETS",
                    mapsLink: ev.mapsLink,
                    variations: ev.event_tiers ? ev.event_tiers.map(t => ({
                        id: t.id,
                        name: t.name,
                        price: t.price,
                        originalPrice: t.original_price,
                        reservationPrice: t.reservation_price
                    })) : [],
                    price: ev.event_tiers?.[0]?.price || 0,
                    originalPrice: ev.event_tiers?.[0]?.original_price || 0,
                    reservationPrice: ev.event_tiers?.[0]?.reservation_price || 0,
                    hasVariations: (ev.event_tiers?.length || 0) > 1
                }));
                setEventsList(formattedEvents);
            }

            if (session) {
                const profile = await clientsService.getUserProfile(session.id);
                setUserProfile(profile);
                setEditingProfile(profile || {});
                fetchMyTickets(session.id);
            }

        } catch (error) {
            console.error("Error init:", error);
        } finally {
            setLoading(false);
        }
    };

    initData();
  }, []);

  const fetchMyTickets = async (userId) => {
      const data = await eventsService.getTicketsForUser(userId); // Placeholder, actual tickets would be dynamic

      if (data && data.length > 0) {
          setTickets(data.map(t => ({
              id: t.id,
              name: t.events?.name,
              image: t.events?.image_url || "https://images.unsplash.com/photo-1514525253440-b393452e8d26",
              date: t.events?.date,
              time: t.events?.time,
              tierName: t.event_tiers?.name,
              totalPrice: t.sale_price,
              paidAmount: t.paid_amount,
              status: t.status,
              isCourtesy: t.is_courtesy
          })));
      } else {
          setTickets([]);
      }
  };

  // --- LÓGICA DE INTERACCIÓN ---

  const nextEvent = () => setCurrentEventIndex((prev) => (prev + 1) % eventsList.length);
  const prevEvent = () => setCurrentEventIndex((prev) => (prev - 1 + eventsList.length) % eventsList.length);

  const initiateAddToBag = () => {
    if (activeEvent?.hasVariations) setTicketSelectorModal({ isOpen: true, event: activeEvent });
    else if (activeEvent) addToBag(activeEvent);
  };

  const addToBag = (eventItem, variation = null) => {
    const priceData = variation || { price: eventItem.price, originalPrice: eventItem.originalPrice, reservationPrice: eventItem.reservationPrice, name: "General" };
    const itemToAdd = {
        id: `${eventItem.id}-${variation?.id || 'gen'}`,
        eventId: eventItem.id,
        tierId: variation?.id,
        name: `${eventItem.name} (${priceData.name})`,
        image: eventItem.image,
        date: eventItem.date,
        time: eventItem.time,
        price: priceData.price,
        originalPrice: priceData.originalPrice,
        reservationPrice: priceData.reservationPrice,
        promoterCode: promoterSession.code,
        quantity: 1
    };

    setCart(prev => {
      const exists = prev.find(i => i.id === itemToAdd.id);
      if (exists) return prev.map(i => i.id === itemToAdd.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, itemToAdd];
    });

    setTicketSelectorModal({ isOpen: false, event: null });

    if (promoterSession.code) {
        showNotification(`¡Ticket agregado con código ${promoterSession.code}!`);
    } else {
        showNotification("¡Ticket agregado!");
    }
  };

  const updateQuantity = (id, delta) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === id) return { ...item, quantity: Math.max(0, item.quantity + delta) };
      return item;
    }).filter(i => i.quantity > 0));
  };

  // --- PAGO LOGIC ---
  const preparePayment = (item, type, ticketId = null, amount = null) => {
    const totalToPay = amount || (type === 'reserve' ? item.reservationPrice : item.price) * (item.quantity || 1);
    setModalConfig({ isOpen: true, type, item, totalToPay, ticketId });
  };

  const preparePayAll = () => {
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    setModalConfig({ isOpen: true, type: 'pay_all_cart', item: null, totalToPay: total });
  };

  const openBalancePaymentInput = (ticket) => {
      const validating = ticket.pendingReviewAmount || 0;
      const pending = ticket.totalPrice - ticket.paidAmount - validating;
      setCustomAmount(pending.toString());
      setAmountInputModal({ isOpen: true, ticketId: ticket.id, maxAmount: pending });
  };

  const confirmCustomAmount = () => {
      const amount = parseInt(customAmount) || 0;
      if (amount <= 0) return showNotification("Monto inválido");
      setAmountInputModal({ ...amountInputModal, isOpen: false });
      setModalConfig({ isOpen: true, type: 'balance', item: null, totalToPay: amount, ticketId: amountInputModal.ticketId });
  };

  const handleBankSelection = async (bankOrOther) => {
    const { item, type, ticketId, totalToPay } = modalConfig;
    const session = authService.getSession();

    if (!session) {
        showNotification("Debes iniciar sesión para comprar", "error");
        return;
    }

    try {
        const newOrder = {
          userId: session.id,
          totalAmount: totalToPay,
          status: 'pending_validation',
          paymentMethod: bankOrOther.name || 'manual',
          tickets: cart.map(cartItem => ({
            tempId: cartItem.id,
            eventName: cartItem.name,
            variation: cartItem.name.split('(')[1]?.replace(')', '') || 'General',
            salePrice: cartItem.price,
            payAmount: cartItem.reservationPrice, // Assuming reservation for initial payment in mock
            isBalancePayment: (type === 'reserve' || type === 'balance'),
            approvalStatus: 'pending'
          }))
        };

        // Simulate order creation
        await ordersService.createOrder(newOrder);

        if (type !== 'balance') {
             if (type === 'pay_all_cart') setCart([]);
             else setCart(prev => prev.filter(c => c.id !== item.id));
        }

        showNotification("Solicitud enviada a validación.");
        setModalConfig({ ...modalConfig, isOpen: false });
        fetchMyTickets(session.id);

    } catch (err) {
        console.error("Error pago:", err);
        showNotification("Error procesando solicitud", "error");
    }
  };

  // --- UTILS ---
  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleDemoLinkEntry = () => {
    if (promoterSession.isLocked) setPromoterSession({ code: '', isLocked: false });
    else setPromoterSession({ code: 'ANAKICK25', isLocked: true });
  };

  // --- ACCIONES DE PERFIL ---
  const handleUpdateProfile = async () => {
    try {
      const session = authService.getSession();
      if (!session) throw new Error("No active session");

      await clientsService.updateUserProfile(session.id, editingProfile);
      showNotification("Perfil actualizado!");
      setUserProfile(editingProfile);
      setShowSettings(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      showNotification(error.message, "error");
    }
  };
  const handleShare = (ticket) => { /*...*/ };
  const simulateAdminApproval = (ticketId) => { /*...*/ };


  if (loading || configLoading) return <div className="min-h-screen bg-neutral-900 flex items-center justify-center text-white"><Loader2 className="animate-spin" /></div>;

  return (
    <>
      <div className="min-h-screen bg-neutral-900 text-gray-100 font-sans flex flex-col pb-24"> {/* Adjusted pb-24 for BottomNav */}

        {/* HEADER */}
        <header className="bg-black/80 backdrop-blur-md px-6 py-4 flex justify-between items-center z-30 border-b border-white/10 sticky top-0">
            <div>
                <h1 className="text-xl font-black text-white italic tracking-tighter">HARDER<span className="text-red-600">STYLES</span></h1>
                <p className="text-[10px] text-gray-400 tracking-widest uppercase">United Store</p>
            </div>
            <div className="flex items-center gap-4">
               <button onClick={toggleDemoLinkEntry} className="hidden md:flex items-center gap-2 bg-neutral-800 text-xs text-gray-400 px-3 py-2 rounded-full border border-white/10 hover:text-white hover:border-blue-500 transition-all">
                  <Tag size={14}/>
                  {promoterSession.isLocked ? 'Link Activado' : 'Simular Link'}
               </button>
               <button onClick={() => setShowSettings(true)} className="p-2 bg-neutral-800 rounded-full text-white hover:bg-neutral-700 transition-colors"><Settings size={18} /></button>
               <div className="relative p-2 bg-red-600 rounded-full text-white shadow-lg cursor-pointer hover:bg-red-700 transition-colors">
                  <ShoppingBag size={18} />
                  {cart.reduce((acc, i) => acc + i.quantity, 0) > 0 && <span className="absolute -top-1 -right-1 bg-white text-red-600 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{cart.reduce((acc, i) => acc + i.quantity, 0)}</span>}
               </div>
            </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* COLUMNA IZQUIERDA: EVENTOS */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white uppercase tracking-wider">Eventos Destacados</h2>
                  <div className="flex gap-2">
                      {globalConfig.instagram && (
                          <a href={`https://instagram.com/${globalConfig.instagram}`} target="_blank" rel="noopener noreferrer" className="p-2 bg-neutral-800 rounded-full text-pink-500 hover:bg-neutral-700 transition-colors"><Instagram size={18} /></a>
                      )}
                      {globalConfig.whatsapp && (
                          <a href={`https://wa.me/${globalConfig.whatsapp}`} target="_blank" rel="noopener noreferrer" className="p-2 bg-neutral-800 rounded-full text-green-500 hover:bg-neutral-700 transition-colors"><MessageCircle size={18} /></a>
                      )}
                  </div>
              </div>

              {activeEvent && (
                  <div className="bg-black rounded-3xl shadow-2xl overflow-hidden border border-white/10 relative group">
                    {/* Slider Controls */}
                    {eventsList.length > 1 && (
                        <>
                          <button onClick={prevEvent} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 backdrop-blur-sm transition-all"><ChevronLeft size={24}/></button>
                          <button onClick={nextEvent} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 backdrop-blur-sm transition-all"><ChevronRight size={24}/></button>
                        </>
                    )}

                    <div className="h-64 md:h-80 overflow-hidden relative">
                       <img src={activeEvent.image} alt={activeEvent.name} className="w-full h-full object-cover opacity-80 transition-all duration-500 group-hover:scale-105" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
                       <div className="absolute bottom-6 left-6 right-6">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-2">
                              <div>
                                  <span className="text-white text-xs font-bold bg-red-600 px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block shadow-lg">{activeEvent.discount}</span>
                                  <h2 className="text-2xl md:text-4xl font-black text-white leading-none italic drop-shadow-lg">{activeEvent.name}</h2>
                              </div>
                              {/* Dots */}
                              <div className="flex gap-2">
                                  {eventsList.map((_, idx) => (
                                      <div key={idx} className={`h-1.5 rounded-full transition-all ${idx === currentEventIndex ? 'w-8 bg-red-600' : 'w-2 bg-white/50'}`}></div>
                                  ))}
                              </div>
                          </div>
                       </div>
                    </div>

                    <div className="p-6 bg-neutral-900 border-t border-white/5">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
                          <div>
                              <p className="text-gray-400 text-sm flex items-center gap-2"><Calendar size={16} className="text-red-500"/> {activeEvent.date} • {activeEvent.time} hrs</p>
                              <p className="text-gray-500 text-xs mt-1 ml-6">Movistar Arena, Santiago</p>
                          </div>
                          <div className="text-right">
                              {activeEvent.hasVariations ? (
                                   <span className="block text-gray-400 text-xs uppercase font-bold tracking-wider">Desde</span>
                              ) : (
                                  <span className="block text-gray-600 text-sm line-through">${activeEvent.originalPrice?.toLocaleString('es-CL')}</span>
                              )}
                              <span className="block text-3xl font-black text-white italic tracking-tight">${activeEvent.price?.toLocaleString('es-CL')}</span>
                          </div>
                      </div>

                      {/* CÓDIGO PROMOTOR */}
                      <div className="mb-6">
                          <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 mb-1 block">¿Tienes código de descuento?</label>
                          <div className={`flex items-center gap-3 bg-black border rounded-xl px-4 py-3 transition-all ${promoterSession.isLocked ? 'border-blue-500/50 bg-blue-900/10' : 'border-white/10 focus-within:border-white/30'}`}>
                              {promoterSession.isLocked ? <Lock size={18} className="text-blue-400" /> : <Tag size={18} className="text-gray-500" />}
                              <input
                                  type="text"
                                  placeholder="INGRESAR CÓDIGO"
                                  value={promoterSession.code}
                                  onChange={(e) => !promoterSession.isLocked && setPromoterSession({...promoterSession, code: e.target.value.toUpperCase()})}
                                  readOnly={promoterSession.isLocked}
                                  className={`w-full bg-transparent outline-none text-sm font-bold tracking-wider placeholder-gray-700 ${promoterSession.isLocked ? 'text-blue-400 cursor-not-allowed' : 'text-white'}`}
                              />
                              {promoterSession.code && !promoterSession.isLocked && <CheckCircle size={18} className="text-green-500" />}
                          </div>
                          {promoterSession.isLocked && <p className="text-[10px] text-blue-400 mt-2 ml-1 flex items-center gap-1 font-medium"><Lock size={10}/> Código de promotor aplicado automáticamente</p>}
                      </div>

                      <button onClick={initiateAddToBag} className="w-full bg-white text-black hover:bg-gray-200 py-4 rounded-xl flex items-center justify-center gap-2 text-sm font-black uppercase tracking-wide transition-all active:scale-[0.98] shadow-xl hover:shadow-2xl">
                        <Plus size={20} /> {activeEvent.hasVariations ? 'Seleccionar Entrada' : 'Agregar al Carro'}
                      </button>
                    </div>
                  </div>
              )}

              {/* EVENTOS PASADOS */}
              <div className="hidden lg:block opacity-60 hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2 mb-3 ml-1">
                      <History size={16} className="text-gray-500"/>
                      <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Eventos Pasados</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black rounded-xl border border-white/10 flex h-20 overflow-hidden relative group grayscale hover:grayscale-0 transition-all cursor-not-allowed">
                          <img src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30" className="w-24 h-full object-cover" alt="" />
                          <div className="flex-1 p-3 flex flex-col justify-center relative z-10">
                              <h4 className="text-xs font-bold text-white line-clamp-1">I Am Hardstyle</h4>
                              <p className="text-[10px] text-gray-500">15 Ene 2024</p>
                          </div>
                          <div className="absolute right-2 top-2 px-2 py-0.5 bg-neutral-800 rounded text-[8px] text-gray-400 font-bold border border-white/5 uppercase">Finalizado</div>
                      </div>
                  </div>
              </div>

              {/* BOTÓN MAPS */}
              {activeEvent?.mapsLink && (
                  <a href={activeEvent.mapsLink} target="_blank" className="w-full py-3 bg-neutral-800 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-gray-400 hover:text-white hover:border-white/30 transition-all text-xs font-bold uppercase tracking-wider mt-4">
                      <Landmark size={16} /> Cómo Llegar (Google Maps)
                  </a>
              )}
            </div>

            {/* COLUMNA DERECHA: BOLSA Y TICKETS (1/3) */}
            <div className="space-y-8">

              {/* SECCIÓN TU BOLSA */}
              <div className="bg-neutral-900/50 rounded-3xl border border-white/5 p-1">
                  <div className="px-4 py-3 flex items-center gap-2 border-b border-white/5 mb-2">
                      <ShoppingBag size={18} className="text-white"/>
                      <h2 className="text-sm font-bold text-white uppercase tracking-wider">Tu Bolsa</h2>
                      <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">{cart.reduce((acc, i) => acc + i.quantity, 0)}</span>
                  </div>

                  {cart.length === 0 ? (
                      <div className="text-center py-10 text-gray-600 text-sm">
                          Tu bolsa está vacía.
                      </div>
                  ) : (
                      <div className="space-y-4 p-2">
                          {cart.map((item) => (
                          <div key={item.id} className="relative group">
                              {item.quantity > 1 && <div className="absolute top-1 left-1 w-full h-full bg-neutral-800 border border-neutral-700 rounded-2xl -z-10"></div>}

                              <div className="bg-black rounded-2xl p-4 shadow-lg border border-white/10 flex flex-col gap-3 relative z-10">
                              <div className="flex gap-3">
                                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-neutral-900 border border-white/5">
                                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                                  </div>
                                  <div className="flex-1 flex flex-col justify-center min-w-0">
                                      <h3 className="font-bold text-white text-sm leading-tight italic truncate">{item.name}</h3>
                                      <div className="flex items-center gap-2 mt-1">
                                          <span className="text-[10px] text-gray-400 flex items-center gap-1 border border-white/10 px-1.5 rounded"><Ticket size={10}/> Ticket</span>
                                          {item.promoterCode && <span className="text-[9px] text-blue-400 border border-blue-500/30 px-1.5 rounded bg-blue-900/10 flex items-center gap-1"><Tag size={8}/> {item.promoterCode}</span>}
                                      </div>
                                  </div>
                                  <div className="flex flex-col items-center justify-center bg-neutral-900 rounded-lg px-1 border border-white/10 h-16">
                                      <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-green-400 text-gray-400 transition-colors"><Plus size={12}/></button>
                                      <span className="text-xs font-bold text-white py-0.5">{item.quantity}</span>
                                      <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-red-400 text-gray-400 transition-colors"><Minus size={12}/></button>
                                  </div>
                              </div>
                              <div className="border-t border-dashed border-white/10 my-1"></div>
                              <div className="grid grid-cols-2 gap-2">
                                  <button onClick={() => preparePayment(item, 'reserve')} className="py-2.5 px-2 rounded-xl bg-neutral-900 border border-neutral-700 text-gray-300 text-[10px] font-bold hover:border-red-500 hover:text-white transition-all flex flex-col items-center justify-center gap-0.5">
                                      <span>RESERVAR</span>
                                      <span className="text-[9px] opacity-60 font-normal">${(item.reservationPrice * item.quantity).toLocaleString('es-CL')}</span>
                                  </button>
                                  <button onClick={() => preparePayment(item, 'full')} className="py-2.5 px-2 rounded-xl bg-white text-black text-[10px] font-black hover:bg-gray-200 transition-all shadow-lg flex flex-col items-center justify-center gap-0.5">
                                      <span>PAGAR TOTAL</span>
                                      <span className="text-[9px] opacity-60 font-normal">${(item.price * item.quantity).toLocaleString('es-CL')}</span>
                                  </button>
                              </div>
                              </div>
                          </div>
                          ))}

                          {cart.length > 1 && (
                              <button onClick={preparePayAll} className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg shadow-green-900/20 flex items-center justify-center gap-2 mt-4 transition-all active:scale-[0.98]">
                                  <Banknote size={20} /> Pagar Todo (${cart.reduce((acc, i) => acc + (i.price * i.quantity), 0).toLocaleString('es-CL')})
                              </button>
                          )}
                      </div>
                  )}
              </div>

              {/* SECCIÓN MIS ENTRADAS */}
              <div>
                  <div className="flex items-center gap-2 mb-4 px-2">
                      <Ticket size={18} className="text-gray-400"/>
                      <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Mis Entradas</h2>
                  </div>

                  {tickets.length === 0 && (
                      <div className="bg-neutral-900/30 border border-white/5 rounded-2xl p-6 text-center">
                          <Ticket size={32} className="mx-auto text-gray-700 mb-2" />
                          <p className="text-xs text-gray-600">Aún no tienes entradas.</p>
                      </div>
                  )}

                  <div className="space-y-4">
                      {tickets.map((ticket) => {
                          const isCourtesy = ticket.isCourtesy;
                          const total = ticket.totalPrice;
                          const paid = ticket.paidAmount;
                          const validating = ticket.pendingReviewAmount || 0;
                          const pctValidating = total > 0 ? (validating / total) * 100 : 0;
                          const remaining = isCourtesy ? 0 : total - paid;
                          const pctPaid = total > 0 ? (paid / total) * 100 : 100;

                          const isFullyPaid = isCourtesy || paid >= total;
                          const isReviewing = !isFullyPaid && ticket.status === 'pending';

                          const cardBorderClass = isCourtesy ? 'border-yellow-500/50 shadow-yellow-900/20' : 'border-white/10';
                          const cardBgClass = isCourtesy ? 'bg-gradient-to-r from-neutral-900 to-yellow-900/10' : 'bg-black';

                          return (
                              <div key={ticket.id} className={`${cardBgClass} rounded-2xl overflow-hidden border ${cardBorderClass} flex relative shadow-lg transition-all hover:border-white/20 group`}>
                                  <div className="w-24 relative shrink-0">
                                      <img src={ticket.image} className={`w-full h-full object-cover ${isFullyPaid ? '' : 'grayscale opacity-50'}`} alt="" />
                                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white p-1 text-center backdrop-blur-[2px]">
                                          <span className="text-xs font-black leading-tight drop-shadow-md">{ticket.date}</span>
                                      </div>
                                      <div className={`absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 rounded-full z-10 ${isCourtesy ? 'bg-yellow-900' : 'bg-neutral-900'}`}></div>
                                  </div>
                                  <div className="flex-1 p-3 pl-5 flex flex-col justify-between min-w-0">
                                      <div className="flex justify-between items-start">
                                          <h4 className={`text-xs font-bold italic truncate w-2/3 ${isCourtesy ? 'text-yellow-500' : 'text-white'}`}>{ticket.name}</h4>
                                          <span className="text-[9px] text-gray-500 font-mono">#{ticket.id.slice(0,4)}</span>
                                      </div>
                                      <div className="mt-3">
                                          {isCourtesy ? (
                                              <div className="flex flex-col gap-2">
                                                  <div className="flex items-center gap-2 mb-1"><Crown size={12} className="text-yellow-500" /><span className="text-[10px] font-bold text-yellow-500 tracking-wider">CORTESÍA HSU</span></div>
                                                  <div className="w-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 text-[9px] font-bold py-2 rounded-lg flex items-center justify-center gap-1"><Star size={10} className="fill-yellow-200" />PROHIBIDA SU VENTA</div>
                                              </div>
                                          ) : (
                                              <>
                                              {isFullyPaid ? (
                                                  <div className="flex gap-2">
                                                      <button className="flex-1 bg-white text-black text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-transform hover:bg-gray-200"><QrCode size={12} /> QR</button>
                                                      <button onClick={() => handleShare(ticket)} className="flex-1 bg-green-600 text-white text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-1 active:scale-95 transition-transform hover:bg-green-500"><Share2 size={12} /> Compartir</button>
                                                  </div>
                                              ) : (
                                                  <div>
                                                      <div className="flex justify-between text-[9px] mb-1 text-gray-400 font-medium"><span>Abono: ${paid.toLocaleString('es-CL')}</span><span className="text-red-500">Falta: ${remaining.toLocaleString('es-CL')}</span></div>
                                                      <div className="w-full bg-neutral-900 h-1.5 rounded-full mb-2 overflow-hidden flex">
                                                          <div className="bg-yellow-500 h-full" style={{ width: `${pctPaid}%` }}></div>
                                                          <div className="bg-blue-500 h-full animate-pulse relative" style={{ width: `${pctValidating}%` }}></div>
                                                      </div>
                                                      {isReviewing ? (
                                                          <button disabled className="w-full bg-blue-900/20 text-blue-400 border border-blue-900/50 text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-2 cursor-wait"><Clock size={12} className="animate-spin" />Revisando Banco...</button>
                                                      ) : (
                                                          <button onClick={() => openBalancePaymentInput(ticket)} className="w-full bg-red-600 text-white text-[10px] font-bold py-2 rounded-lg active:scale-95 transition-transform hover:bg-red-500">Pagar Saldo</button>
                                                      )}
                                                  </div>
                                              )}
                                              </>
                                          )}
                                      </div>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>

            </div>

        </main>

        {/* --- TOAST --- */}
        {notification && (
            <div className="fixed bottom-8 right-8 bg-green-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up z-50">
              {notification.type === 'error' ? <AlertTriangle size={18}/> : <CheckCircle size={18} />}
              <span className="font-bold text-sm">{notification.msg}</span>
            </div>
        )}

        {/* --- MODAL AJUSTES USUARIO --- */}
        {showSettings && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-neutral-900 w-full max-w-xs rounded-2xl border border-white/10 p-5 shadow-2xl animate-slide-up">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-white font-bold text-sm flex items-center gap-2"><Settings size={16}/> Editar Perfil</h3>
                      <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-white"><X size={18}/></button>
                  </div>
                  <div className="space-y-3">
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Nombre Completo</label><input value={editingProfile.full_name || ''} onChange={(e) => setEditingProfile({...editingProfile, full_name: e.target.value.toUpperCase()})} className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none uppercase" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">RUT</label><input value={editingProfile.rut || ''} onChange={(e) => setEditingProfile({...editingProfile, rut: e.target.value.toUpperCase()})} className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none uppercase" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Teléfono</label><input value={editingProfile.phone || ''} onChange={(e) => setEditingProfile({...editingProfile, phone: e.target.value})} className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none" /></div>
                      <div><label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Instagram</label><input value={editingProfile.instagram || ''} onChange={(e) => setEditingProfile({...editingProfile, instagram: e.target.value.toUpperCase()})} className="w-full bg-black border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-red-500 outline-none uppercase" /></div>
                      <button onClick={handleUpdateProfile} className="w-full bg-red-600 text-white font-bold py-2 rounded-lg mt-2 text-sm hover:bg-red-700 transition-colors flex items-center justify-center gap-2"><Save size={14}/> Guardar Cambios</button>
                  </form>
              </div>
          </div>
        )}

        {ticketSelectorModal.isOpen && (
              <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-end justify-center animate-fade-in">
                   <div className="bg-neutral-900 w-full rounded-t-3xl border-t border-white/10 p-6 animate-slide-up max-h-[80vh] overflow-y-auto">
                      <div className="flex justify-between items-center mb-6">
                          <div><h3 className="text-white font-black text-xl italic">{ticketSelectorModal.event.name}</h3><p className="text-gray-400 text-xs mt-1">Selecciona tu categoría</p></div>
                          <button onClick={() => setTicketSelectorModal({isOpen: false, event: null})} className="p-2 bg-neutral-800 rounded-full text-white hover:bg-neutral-700"><X size={20}/></button>
                      </div>
                      <div className="space-y-3">
                          {ticketSelectorModal.event.variations.map((variant) => (
                              <button key={variant.id} onClick={() => addToBag(ticketSelectorModal.event, variant)} className={`w-full p-4 rounded-xl border flex justify-between items-center group transition-all bg-neutral-800 border-white/5 hover:border-white/20 active:scale-[0.98]`}>
                                  <div className="text-left"><div className="flex items-center gap-2"><span className="font-bold text-sm text-white">{variant.name}</span></div><span className="text-xs text-gray-500 line-through">${variant.originalPrice.toLocaleString('es-CL')}</span></div>
                                  <div className="flex items-center gap-3"><span className="font-black text-xl text-white italic">${variant.price.toLocaleString('es-CL')}</span><div className="bg-white text-black p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Plus size={16} /></div></div>
                              </button>
                          ))}
                      </div>
                   </div>
              </div>
        )}

        {amountInputModal.isOpen && (
               <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
                   <div className="bg-neutral-900 w-full max-w-xs rounded-2xl border border-white/10 p-6 shadow-2xl animate-slide-up">
                      <div className="flex justify-between items-center mb-6">
                          <h3 className="text-white font-bold text-lg">Monto a Pagar</h3>
                          <button onClick={() => setAmountInputModal({...amountInputModal, isOpen: false})} className="text-gray-500 hover:text-white"><X size={18}/></button>
                      </div>
                      <div className="mb-6">
                          <label className="text-[10px] text-gray-500 uppercase font-bold block mb-2">Saldo Pendiente (Máx: ${amountInputModal.maxAmount.toLocaleString()})</label>
                          <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">$</span>
                              <input type="number" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} className="w-full bg-black border border-white/10 rounded-xl pl-8 pr-4 py-4 text-2xl font-bold text-white focus:border-red-500 outline-none text-center" autoFocus/>
                          </div>
                      </div>
                      <button onClick={confirmCustomAmount} className="w-full bg-white text-black font-bold py-4 rounded-xl text-sm hover:bg-gray-200 transition-colors">Confirmar Monto</button>
                   </div>
               </div>
        )}

        {modalConfig.isOpen && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md transition-all duration-300">
              <div className="bg-neutral-900 w-full sm:w-[92%] rounded-t-[30px] sm:rounded-[30px] p-6 shadow-2xl animate-slide-up max-h-[85%] overflow-y-auto border-t border-white/10">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white italic">{modalConfig.type === 'reserve' ? 'Abonar Reserva' : 'Pagar Totalidad'}</h3>
                    <p className="text-sm text-gray-400 mt-1">Monto a autorizar: <strong className="text-red-500 text-lg ml-1">${modalConfig.totalToPay.toLocaleString('es-CL')}</strong></p>
                  </div>
                  <button onClick={() => setModalConfig({...modalConfig, isOpen: false})} className="p-2 bg-neutral-800 rounded-full hover:bg-neutral-700 transition-colors text-white"><X size={20} /></button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {banks.map((bank) => (
                    <button key={bank.name} onClick={() => handleBankSelection(bank)} className={`${bank.bgColor} ${bank.textColor} p-4 rounded-xl flex flex-col items-center justify-center gap-2 shadow-lg hover:brightness-110 transition-all active:scale-[0.97] h-24 relative overflow-hidden group border border-white/5`}>
                      <span className="font-bold text-[10px] text-center uppercase tracking-wide leading-tight px-1 z-10 relative">{bank.name}</span>
                      <div className="absolute -right-4 -bottom-4 text-white/20 transform rotate-12"><Landmark size={64}/></div>
                    </button>
                  ))}
                </div>

                <button onClick={() => handleBankSelection('other')} className="w-full py-4 bg-neutral-800 text-gray-400 font-bold text-xs hover:text-white hover:bg-neutral-700 rounded-xl transition-colors mb-2 border border-white/5">Simular Otro Método</button>
              </div>
            </div>
        )}

        <style>{`
          @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
          .animate-slide-up { animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-fade-in { animation: fadeIn 0.5s ease-out; }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
      </div>
      <BottomNav />
    </>
  );
}
