const MOCK_DASHBOARD_DATA = {
  events: [
    { id: 1, name: "HSU: United We Stand 2025", date: "20 Nov", startDate: "01 Mar", brandColor: "bg-red-600", gradient: "from-red-600 to-red-900" },
    { id: 2, name: "Wonderland: The Beginning", date: "15 Dic", startDate: "15 Abr", brandColor: "bg-purple-600", gradient: "from-purple-600 to-purple-900" }
  ],
  dataById: {
    1: { 
      stats: {
        totalRevenue: 15450000,
        totalTickets: 342,
        pendingValidations: 12,
        growth: "+12.5%",
        newClients: "+48"
      },
      salesHistory: [
        { label: "Mar", amount: 1500000, height: "20%" },
        { label: "Abr", amount: 2800000, height: "35%" },
        { label: "May", amount: 4200000, height: "50%" },
        { label: "Jun", amount: 3100000, height: "40%" },
        { label: "Jul", amount: 5500000, height: "65%" },
        { label: "Ago", amount: 7200000, height: "80%" },
        { label: "Sep", amount: 6800000, height: "75%" },
        { label: "Oct", amount: 9500000, height: "100%" },
      ],
      ticketCategories: [
        { name: "General Early Bird", sold: 150, total: 200, color: "bg-blue-500" },
        { name: "General Fase 1", sold: 85, total: 300, color: "bg-green-500" },
        { name: "VIP Experience", sold: 45, total: 50, color: "bg-yellow-500" },
      ],
      activityLast7Days: [
        { day: "-6d", users: 12, tickets: 45, sales: 80 },
        { day: "-5d", users: 18, tickets: 30, sales: 50 },
        { day: "-4d", users: 8, tickets: 20, sales: 35 },
        { day: "-3d", users: 25, tickets: 60, sales: 90 },
        { day: "-2d", users: 15, tickets: 40, sales: 65 },
        { day: "Ayer", users: 22, tickets: 55, sales: 85 },
        { day: "Hoy", users: 30, tickets: 75, sales: 95 },
      ]
    },
    2: {
      stats: {
        totalRevenue: 4200000,
        totalTickets: 120,
        pendingValidations: 5,
        growth: "NEW",
        newClients: "+150"
      },
      salesHistory: [
        { label: "Ago", amount: 0, height: "0%" },
        { label: "Sep", amount: 1200000, height: "30%" },
        { label: "Oct", amount: 3000000, height: "100%" },
      ],
      ticketCategories: [
        { name: "Early Access", sold: 100, total: 100, color: "bg-purple-500" },
        { name: "General Fase 1", sold: 20, total: 500, color: "bg-pink-500" },
      ],
      activityLast7Days: [
        { day: "-6d", users: 50, tickets: 10, sales: 20 },
        { day: "-5d", users: 60, tickets: 15, sales: 25 },
        { day: "-4d", users: 40, tickets: 20, sales: 30 },
        { day: "-3d", users: 30, tickets: 25, sales: 40 },
        { day: "-2d", users: 20, tickets: 30, sales: 50 },
        { day: "Ayer", users: 15, tickets: 10, sales: 20 },
        { day: "Hoy", users: 10, tickets: 5, sales: 10 },
      ]
    }
  },
  topClients: [
    { name: "Claudio Hardstyle", tickets: 12, spent: 540000 },
    { name: "Ana Kick", tickets: 8, spent: 360000 },
    { name: "Pedro Raw", tickets: 6, spent: 270000 },
  ],
  topPromoters: [
    { name: "Team Santiago", sales: 45, revenue: 2025000 },
    { name: "Rave Chile", sales: 32, revenue: 1440000 },
  ],
  recentActivity: [
    { id: 1, user: "Claudio Hardstyle", action: "compró", item: "2x General", time: "hace 2 min", amount: 90000, type: "sale" },
    { id: 2, user: "Admin", action: "aprobó pago de", item: "Pedro Raw", time: "hace 15 min", amount: 15000, type: "approval" },
  ]
};

export default MOCK_DASHBOARD_DATA;
