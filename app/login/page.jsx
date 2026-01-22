'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from "@/src/services/auth.service";
import { useGlobalConfig } from '../../src/context/GlobalConfigContext';
import {
  ArrowRight, Lock, Mail, User, Instagram, Phone, CreditCard,
  MapPin, Ticket, CheckCircle, AlertTriangle, Loader2, MessageCircle
} from 'lucide-react';

export default function LoginPanel() {
  const router = useRouter();
  const [step, setStep] = useState('email'); // 'email', 'pin', 'register', 'welcome'
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [welcomeRole, setWelcomeRole] = useState(null); // Nuevo estado para el rol en la pantalla de bienvenida

  // Datos del Formulario
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [registerData, setRegisterData] = useState({
    name: '',
    rut: '',
    instagram: '',
    phone: ''
  });

  const { globalConfig, loading: configLoading } = useGlobalConfig();

  useEffect(() => {
    if (!configLoading && globalConfig) { // Ensure globalConfig is loaded
      const session = authService.getSession();
      if (session) {
        redirectToRolePage(session.role);
      }
    }
  }, [configLoading, globalConfig]); // Add globalConfig to dependency array

  const redirectToRolePage = (role) => {
    switch (role) {
      case 'admin':
        router.push('/admin');
        break;
      case 'operator':
        router.push('/operaciones');
        break;
      case 'client':
        router.push('/client');
        break;
      default:
        router.push('/login');
    }
  };

  // --- LÓGICA DE NAVEGACIÓN ---
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API call
    const userExists = await authService.findUserByEmail(email);

    if (userExists) {
      setStep('pin');
    } else {
      setStep('register');
    }
    setIsLoading(false);
  };

  const handlePinChange = (index, value) => {
    if (value.length > 1) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    if (value && index < 3) {
      document.getElementById(`pin-${index + 1}`).focus();
    }

    if (newPin.every(digit => digit !== '') && index === 3) {
      validateLogin(newPin.join(''));
    }
  };

  const validateLogin = async (enteredPin) => {
    setIsLoading(true);

    try {
      const { user, error } = await authService.authenticate(email, enteredPin);
      if (user) {
        setWelcomeRole(user.role);
        setStep('welcome');
        setTimeout(() => redirectToRolePage(user.role), 1500);
      } else {
        showNotification(error, 'error');
        setPin(['', '', '', '']);
        document.getElementById('pin-0').focus();
      }
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterChange = (field, value) => {
    let formattedValue = value.toUpperCase();

    if (field === 'instagram') {
        formattedValue = formattedValue.replace('@', '');
    }

    setRegisterData({ ...registerData, [field]: formattedValue });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!registerData.name || !registerData.rut || !registerData.phone) {
        showNotification("Completa todos los campos obligatorios", "error");
        return;
    }

    setIsLoading(true);
    try {
      const { user: newUser, error } = await authService.register(email, registerData.name, registerData.rut, registerData.instagram, registerData.phone);
      if (newUser) {
        setWelcomeRole(newUser.role);
        setStep('welcome');
        setTimeout(() => redirectToRolePage(newUser.role), 1500);
      } else {
        showNotification(error, 'error');
      }
    } catch (error) {
      showNotification(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- UTILIDADES ---
  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // getCurrentUserRole is no longer needed since welcomeRole state is used

  if (configLoading) return null; // Or a loading spinner if you prefer

  return (
    <div className="min-h-screen bg-neutral-900 font-sans flex flex-col items-center justify-center p-4 relative overflow-hidden">

      {/* Fondo Animado Sutil */}
      <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-900/20 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px] animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="w-full max-w-md bg-black border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 overflow-hidden flex flex-col min-h-[500px]">

        {/* LOGO PERSONALIZADO (NUEVO) */}
        <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-neutral-800 shadow-2xl bg-black">
                <img src={globalConfig.loginLogoUrl} alt="Logo Evento" className="w-full h-full object-cover" />
            </div>
        </div>

        {/* LOGO TEXTO */}
        <div className="text-center mb-8 shrink-0">
            <h1 className="text-3xl font-black text-white italic tracking-tighter mb-1">HSU<span className="text-red-600">ACCESS</span></h1>
            <p className="text-xs text-gray-500 uppercase tracking-[0.2em]">United We Stand</p>
        </div>

        {/* --- CONTENIDO DINÁMICO --- */}
        <div className="flex-1 flex flex-col justify-center">

            {/* PASO 1: EMAIL */}
            {step === 'email' && (
                <form onSubmit={handleEmailSubmit} className="space-y-6 animate-fade-in">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Correo Electrónico</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-neutral-900 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-600 focus:border-red-600 focus:ring-1 focus:ring-red-600 outline-none transition-all uppercase"
                                placeholder="TU@EMAIL.COM"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-white text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-200 transition-transform active:scale-[0.98] disabled:opacity-70"
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : <>CONTINUAR <ArrowRight size={18} /></>}
                    </button>
                </form>
            )}

            {/* PASO 2: PIN (LOGIN) */}
            {step === 'pin' && (
                <div className="space-y-8 animate-slide-up">
                    <div className="text-center">
                        <p className="text-gray-400 text-sm mb-1">Bienvenido de vuelta</p>
                        <h3 className="text-white font-bold text-lg">{email.toLowerCase()}</h3>
                        <button onClick={() => { setStep('email'); setEmail(''); setPin(['','','','']); }} className="text-red-500 text-xs font-bold mt-2 hover:underline">Cambiar cuenta</button>
                    </div>

                    <div className="flex justify-center gap-3">
                        {pin.map((digit, idx) => (
                            <input
                                key={idx}
                                id={`pin-${idx}`}
                                type="password"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handlePinChange(idx, e.target.value)}
                                className="w-14 h-16 bg-neutral-900 border-2 border-white/10 rounded-2xl text-center text-2xl text-white font-bold focus:border-red-600 focus:bg-neutral-800 outline-none transition-all"
                            />
                        ))}
                    </div>

                    {isLoading && (
                        <div className="flex justify-center text-gray-500 text-xs animate-pulse">
                            Validando credenciales...
                        </div>
                    )}
                </div>
            )}

            {/* PASO 3: REGISTRO */}
            {step === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4 animate-slide-up">
                    <div className="text-center mb-6">
                        <h3 className="text-white font-bold text-lg">Crear Cuenta</h3>
                        <p className="text-gray-500 text-xs">{email.toLowerCase()}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 block mb-1">Nombre Completo</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={14} />
                                <input
                                    required
                                    value={registerData.name}
                                    onChange={(e) => handleRegisterChange('name', e.target.value)}
                                    className="w-full bg-neutral-900 border border-white/10 rounded-lg py-3 pl-9 pr-3 text-sm text-white focus:border-red-600 outline-none uppercase"
                                    placeholder="NOMBRE APELLIDO"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 block mb-1">RUT</label>
                            <div className="relative">
                                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={14} />
                                <input
                                    required
                                    value={registerData.rut}
                                    onChange={(e) => handleRegisterChange('rut', e.target.value)}
                                    className="w-full bg-neutral-900 border border-white/10 rounded-lg py-3 pl-9 pr-3 text-sm text-white focus:border-red-600 outline-none uppercase"
                                    placeholder="12.345.678-K"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 block mb-1">Instagram (Sin @)</label>
                            <div className="relative">
                                <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={14} />
                                <input
                                    value={registerData.instagram}
                                    onChange={(e) => handleRegisterChange('instagram', e.target.value)}
                                    className="w-full bg-neutral-900 border border-white/10 rounded-lg py-3 pl-9 pr-3 text-sm text-white focus:border-red-600 outline-none uppercase"
                                    placeholder="USUARIO"
                                />
                            </div>
                        </div>

                        <div className="col-span-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase ml-1 block mb-1">WhatsApp</label>
                            <div className="relative flex">
                                <div className="bg-neutral-800 border border-white/10 border-r-0 rounded-l-lg px-3 flex items-center text-gray-400 text-sm font-mono select-none">
                                    +569
                                </div>
                                <input
                                    type="tel"
                                    required
                                    maxLength={8}
                                    value={registerData.phone}
                                    onChange={(e) => handleRegisterChange('phone', e.target.value.replace(/[^0-9]/g, ''))}
                                    className="flex-1 bg-neutral-900 border border-white/10 rounded-r-lg py-3 px-3 text-sm text-white focus:border-red-600 outline-none font-mono"
                                    placeholder="12345678"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-xl mt-4 flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : 'CREAR CUENTA'}
                    </button>
                </form>
            )}

            {/* PASO 4: BIENVENIDA (SUCCESS) */}
            {step === 'welcome' && (
                <div className="text-center py-10 animate-scale-in">
                    <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/50">
                        <CheckCircle size={40} />
                    </div>

                    {welcomeRole === 'admin' ? (
                        <div>
                            <h2 className="text-2xl font-black text-white mb-2">HOLA ADMIN</h2>
                            <p className="text-gray-400">Redirigiendo al Panel de Control...</p>
                        </div>
                    ) : (
                        <div>
                            <h2 className="text-2xl font-black text-white mb-2">HOLA CLIENTE</h2>
                            <p className="text-gray-400">¡Bienvenido a la experiencia HSU!</p>
                            <p className="text-xs text-gray-600 mt-4">Redirigiendo a eventos...</p>
                        </div>
                    )}

                    <div className="mt-8 flex justify-center">
                        <Loader2 className="animate-spin text-white/20" size={24} />
                    </div>
                </div>
            )}
        </div>

        {/* --- FOOTER: CONTACTO (NUEVO) --- */}
        <div className="mt-8 pt-6 border-t border-white/10 flex justify-center gap-4 shrink-0">
            <button
                onClick={() => window.open(`https://wa.me/${globalConfig.whatsapp}`, '_blank')}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-green-500 rounded-full text-xs font-bold transition-colors border border-white/5"
            >
                <MessageCircle size={14} /> Soporte
            </button>
            <button
                onClick={() => window.open(`https://instagram.com/${globalConfig.instagram}`, '_blank')}
                className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-pink-500 rounded-full text-xs font-bold transition-colors border border-white/5"
            >
                <Instagram size={14} /> Instagram
            </button>
        </div>

      </div>

      {/* TOAST */}
      {notification && (
        <div className={`absolute bottom-8 px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up z-50 ${notification.type === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
            {notification.type === 'error' ? <AlertTriangle size={18}/> : <CheckCircle size={18} />}
            <span className="font-bold text-sm">{notification.msg}</span>
        </div>
      )}

      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(20px); } to { transform: translateY(0); } }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-slide-up { animation: slide-up 0.4s ease-out; }
        .animate-scale-in { animation: scale-in 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
      `}</style>
    </div>
  );
}
