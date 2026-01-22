'use client';

import { MOCK_USERS } from '../mock/users';

export const usersService = {
  getAllUsers: async () => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    return MOCK_USERS;
  },

  getUserById: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API call
    return MOCK_USERS.find(user => user.id === id);
  },

  updateUser: async (id, updates) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    const userIndex = MOCK_USERS.findIndex(u => u.id === id);
    if (userIndex > -1) {
      MOCK_USERS[userIndex] = { ...MOCK_USERS[userIndex], ...updates };
      return { success: true, user: MOCK_USERS[userIndex] };
    }
    throw new Error('User not found');
  },

  togglePromoterStatus: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex > -1) {
      const user = MOCK_USERS[userIndex];
      const newRole = user.role === 'promoter' ? 'client' : 'promoter';
      const baseName = user.instagram ? user.instagram.replace(/[^a-zA-Z0-9]/g, '') : user.name.split(' ')[0];
      const newCode = newRole === 'promoter' ? (baseName.substring(0, 6) + '25').toUpperCase() : undefined;
      MOCK_USERS[userIndex] = { ...user, role: newRole, promoterCode: newCode };
      return { success: true, user: MOCK_USERS[userIndex] };
    }
    throw new Error('User not found');
  },

  updatePromoterCode: async (userId, newCode) => {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API call
    const upperCode = newCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex > -1) {
      MOCK_USERS[userIndex].promoterCode = upperCode;
      return { success: true, user: MOCK_USERS[userIndex] };
    }
    throw new Error('User not found');
  },

  toggleBanStatus: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex > -1) {
      const user = MOCK_USERS[userIndex];
      MOCK_USERS[userIndex].status = user.status === 'active' ? 'banned' : 'active';
      return { success: true, user: MOCK_USERS[userIndex] };
    }
    throw new Error('User not found');
  },

  saveNotes: async (userId, newNotes) => {
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API call
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex > -1) {
      MOCK_USERS[userIndex].notes = newNotes;
      return { success: true, user: MOCK_USERS[userIndex] };
    }
    throw new Error('User not found');
  }
};
