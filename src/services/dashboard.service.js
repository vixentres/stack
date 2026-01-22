import MOCK_DASHBOARD_DATA from '../mock/dashboard';

const getDashboardEvents = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_DASHBOARD_DATA.events);
    }, 200);
  });
};

const getDashboardDataByEventId = async (eventId) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_DASHBOARD_DATA.dataById[eventId]);
    }, 200);
  });
};

const getTopClients = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_DASHBOARD_DATA.topClients);
    }, 200);
  });
};

const getTopPromoters = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_DASHBOARD_DATA.topPromoters);
    }, 200);
  });
};

const getRecentActivity = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_DASHBOARD_DATA.recentActivity);
    }, 200);
  });
};

export const dashboardService = {
  getDashboardEvents,
  getDashboardDataByEventId,
  getTopClients,
  getTopPromoters,
  getRecentActivity,
};
