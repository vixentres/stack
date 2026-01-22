import MOCK_ORDERS from '../mock/orders';

const getValidationQueue = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_ORDERS);
    }, 200);
  });
};

const approveOrder = async (userId, tempId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const userOrderIndex = MOCK_ORDERS.findIndex(order => order.userId === userId);
      if (userOrderIndex !== -1) {
        const ticketIndex = MOCK_ORDERS[userOrderIndex].tickets.findIndex(ticket => ticket.tempId === tempId);
        if (ticketIndex !== -1) {
          MOCK_ORDERS[userOrderIndex].tickets[ticketIndex].approvalStatus = 'approved';
          // In a real app, this would also create a ticket in the inventory
          resolve(true);
        }
      }
      resolve(false);
    }, 300);
  });
};

const rejectOrder = async (userId, tempId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const userOrderIndex = MOCK_ORDERS.findIndex(order => order.userId === userId);
      if (userOrderIndex !== -1) {
        const ticketIndex = MOCK_ORDERS[userOrderIndex].tickets.findIndex(ticket => ticket.tempId === tempId);
        if (ticketIndex !== -1) {
          MOCK_ORDERS[userOrderIndex].tickets[ticketIndex].approvalStatus = 'rejected';
          resolve(true);
        }
      }
      resolve(false);
    }, 300);
  });
};

export const ordersService = {
  getValidationQueue,
  approveOrder,
  rejectOrder,
};
