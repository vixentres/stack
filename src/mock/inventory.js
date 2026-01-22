const MOCK_INVENTORY = [
  { id: 'inv-101', eventId: 1, name: 'Entrada General #101', link: 'https://ticket.hsu.cl/dl/xf92', cost: 5000, isAssigned: false, assignedTo: null },
  { id: 'inv-099', eventId: 1, name: 'Entrada General #099', link: 'https://ticket.hsu.cl/dl/paid1', cost: 5000, isAssigned: true, assignedTo: { ticketId: 'T-FULL', customerName: 'Ana Hardstyle', customerIg: 'ana_kick', salePrice: 45000, paidAmount: 45000, status: 'paid', manuallyUnlocked: false } },
  { id: 'inv-098', eventId: 1, name: 'Entrada General #098', link: 'https://ticket.hsu.cl/dl/z8x7', cost: 5000, isAssigned: true, assignedTo: { ticketId: 'T-RES', customerName: 'Pedro Raw', customerIg: 'pedro_raw', salePrice: 45000, paidAmount: 15000, status: 'reserved', manuallyUnlocked: false } }
];

export default MOCK_INVENTORY;
