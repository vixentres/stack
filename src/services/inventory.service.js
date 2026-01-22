import MOCK_INVENTORY from '../mock/inventory';

const getInventory = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_INVENTORY);
    }, 200);
  });
};

const assignTicket = async (ticketId, assignmentData) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const index = MOCK_INVENTORY.findIndex(item => item.id === ticketId);
      if (index !== -1) {
        MOCK_INVENTORY[index] = { 
          ...MOCK_INVENTORY[index], 
          isAssigned: true, 
          assignedTo: assignmentData 
        };
        resolve(MOCK_INVENTORY[index]);
      }
      resolve(null);
    }, 300);
  });
};

const freeTicket = async (ticketId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const index = MOCK_INVENTORY.findIndex(item => item.id === ticketId);
      if (index !== -1) {
        MOCK_INVENTORY[index] = { 
          ...MOCK_INVENTORY[index], 
          isAssigned: false, 
          assignedTo: null 
        };
        resolve(MOCK_INVENTORY[index]);
      }
      resolve(null);
    }, 300);
  });
};

export const inventoryService = {
  getInventory,
  assignTicket,
  freeTicket,
};
