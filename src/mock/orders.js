const MOCK_ORDERS = [
  {
    userId: 'user-001', customerName: "Claudio Hardstyle", customerIg: "claudio_hsu",
    tickets: [
      { tempId: 'req-1', eventName: "HSU 2025", variation: "General", salePrice: 45000, payAmount: 15000, isBalancePayment: false, approvalStatus: 'pending' },
      { tempId: 'req-2', eventName: "HSU 2025", variation: "General", salePrice: 45000, payAmount: 45000, isBalancePayment: false, approvalStatus: 'pending' }
    ]
  }
];

export default MOCK_ORDERS;