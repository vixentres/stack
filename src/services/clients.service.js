import MOCK_USERS, { MOCK_CLIENT_PROFILE } from '../mock/users';

const getAllUsers = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_USERS);
    }, 200);
  });
};

const getUserProfile = async (userId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      // For the client-side home, we use a specific mock profile
      // In a real app, this would fetch the actual user profile by userId
      if (userId === 'mock-user-id') {
        resolve(MOCK_CLIENT_PROFILE);
      } else {
        resolve(MOCK_USERS.find(user => user.id === userId));
      }
    }, 200);
  });
};

const updateUserProfile = async (userId, updatedFields) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const userIndex = MOCK_USERS.findIndex(user => user.id === userId);
      if (userIndex !== -1) {
        Object.assign(MOCK_USERS[userIndex], updatedFields);
        resolve(MOCK_USERS[userIndex]);
      } else if (userId === 'mock-user-id') {
        Object.assign(MOCK_CLIENT_PROFILE, updatedFields);
        resolve(MOCK_CLIENT_PROFILE);
      }
      resolve(null);
    }, 300);
  });
};

const togglePromoterStatus = async (userId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        const newRole = user.role === 'promoter' ? 'client' : 'promoter';
        const baseName = user.instagram ? user.instagram.replace(/[^a-zA-Z0-9]/g, '') : user.name.split(' ')[0];
        const newCode = newRole === 'promoter' ? (baseName.substring(0, 6) + '25').toUpperCase() : undefined;
        user.role = newRole;
        user.promoterCode = newCode;
        resolve(true);
      }
      resolve(false);
    }, 300);
  });
};

const updatePromoterCode = async (userId, newCode) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.promoterCode = newCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
        resolve(true);
      }
      resolve(false);
    }, 300);
  });
};

const toggleBanStatus = async (userId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.status = user.status === 'active' ? 'banned' : 'active';
        resolve(true);
      }
      resolve(false);
    }, 300);
  });
};

const updateNotes = async (userId, newNotes) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.id === userId);
      if (user) {
        user.notes = newNotes;
        resolve(true);
      }
      resolve(false);
    }, 300);
  });
};

export const clientsService = {
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  togglePromoterStatus,
  updatePromoterCode,
  toggleBanStatus,
  updateNotes,
};
