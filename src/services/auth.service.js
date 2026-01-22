'use client';

import MOCK_USERS from '../mock/users';

// Session management moved directly into authService for better control
const SESSION_KEY = 'hsu_session';

const setSession = (userId, role) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, role }));
  }
};

const getSession = () => {
  if (typeof window !== 'undefined') {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }
  return null;
};

const clearSession = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
};

const authenticate = (email, pin) => {
  const user = MOCK_USERS.find(u => u.email === email.toUpperCase());
  if (user && user.pin === pin) {
    setSession(user.id, user.role);
    return { user, error: null };
  }
  return { user: null, error: "Invalid credentials" };
};

const register = (email, name, rut, instagram, phone) => {
  // In a real app, this would create a user in the database
  const newUser = {
    id: `user-${Date.now()}`,
    email: email.toUpperCase(),
    pin: '0000', // Default PIN for new users in mock
    role: 'client',
    name,
    rut,
    instagram,
    phone,
    status: 'active',
    isVip: false,
    stats: { totalSpent: 0, ticketsBought: 0, eventsAttended: 0, lastPurchase: 'N/A' },
    notes: 'Newly registered client',
    history: []
  };
  MOCK_USERS.push(newUser); // Add to mock users for subsequent logins
  setSession(newUser.id, newUser.role);
  return { user: newUser, error: null };
};

const logout = () => {
  clearSession();
};

const findUserByEmail = (email) => {
  return MOCK_USERS.find(u => u.email === email.toUpperCase());
};

export const authService = {
  setSession, // Now exported
  getSession, // Now exported
  logout,
  authenticate,
  register,
  findUserByEmail,
};