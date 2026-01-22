const MOCK_USERS = [
  { id: 'admin-1', email: 'ADMIN@HSU.CL', pin: '0000', role: 'admin', name: 'Super Admin', rut: '00.000.000-0', phone: '000000000', instagram: 'super_admin', status: 'active', isVip: true, stats: { totalSpent: 0, ticketsBought: 0, eventsAttended: 0, lastPurchase: 'N/A' }, notes: 'Sistema Admin' },
  { id: 'operator-1', email: 'OPERATOR@HSU.CL', pin: '1111', role: 'operator', name: 'Operator User', rut: '11.111.111-1', phone: '111111111', instagram: 'operator_hsu', status: 'active', isVip: false, stats: { totalSpent: 0, ticketsBought: 0, eventsAttended: 0, lastPurchase: 'N/A' }, notes: 'Usuario de Operaciones' },
  { id: 'client-1', email: 'CLIENTE@HSU.CL', pin: '2222', role: 'client', name: 'Client User', rut: '22.222.222-2', phone: '222222222', instagram: 'client_hsu', status: 'active', isVip: false, stats: { totalSpent: 0, ticketsBought: 0, eventsAttended: 0, lastPurchase: 'N/A' }, notes: 'Usuario de Prueba Cliente' },
  {
    id: 'u1',
    name: "Claudio Hardstyle",
    rut: "18.945.332-K",
    email: "claudio@hsu.cl",
    phone: "56998765432",
    instagram: "claudio_hsu",
    role: "client", 
    status: "active", 
    isVip: true, 
    stats: {
      totalSpent: 540000,
      ticketsBought: 12,
      eventsAttended: 5,
      lastPurchase: "20 Oct 2025"
    },
    notes: "Cliente frecuente, prefiere sector derecho.",
    history: [
      { id: 101, event: "HSU 2025", item: "2x General", amount: 90000, date: "20 Oct" },
      { id: 98, event: "Wonderland", item: "1x VIP", amount: 120000, date: "15 Sep" },
      { id: 55, event: "Defqon 1", item: "4x General", amount: 200000, date: "10 Ago" }
    ]
  },
  {
    id: 'u2',
    name: "Ana Kick",
    rut: "19.223.445-1",
    email: "ana@kick.cl",
    phone: "56911223344",
    instagram: "ana_kick",
    role: "promoter", 
    promoterCode: "ANAKICK25",
    status: "active",
    isVip: false,
    stats: {
      totalSpent: 150000,
      ticketsBought: 3,
      eventsAttended: 2,
      lastPurchase: "18 Oct 2025"
    },
    notes: "Promotora nueva, muy activa en RRSS.",
    history: [
      { id: 105, event: "HSU 2025", item: "1x General", amount: 45000, date: "18 Oct" }
    ]
  },
  {
    id: 'u3',
    name: "Pedro Raw",
    rut: "15.667.889-3",
    email: "pedro@raw.cl",
    phone: "56955667788",
    instagram: "pedro_raw",
    role: "client",
    status: "banned", 
    isVip: false,
    stats: {
      totalSpent: 45000,
      ticketsBought: 1,
      eventsAttended: 1,
      lastPurchase: "01 Ene 2024"
    },
    notes: "Intentó falsificar comprobante en evento pasado. NO DESBLOQUEAR.",
    history: [
      { id: 12, event: "I Am Hardstyle", item: "1x General", amount: 45000, date: "01 Ene" }
    ]
  },
  {
    id: 'u4',
    name: "Luisa Core",
    rut: "20.111.222-K",
    email: "luisa@core.cl",
    phone: "56999887766",
    instagram: "lulu_core",
    role: "client",
    status: "active",
    isVip: true,
    stats: {
      totalSpent: 890000,
      ticketsBought: 20,
      eventsAttended: 8,
      lastPurchase: "21 Oct 2025"
    },
    notes: "",
    history: []
  }
];

export default MOCK_USERS;

export const MOCK_CLIENT_PROFILE = { id: 'mock-user-id', full_name: 'Claudio Hardstyle', rut: '18.945.332-K', phone: '98765432', instagram: 'claudio_hsu', pin: '1998' };
