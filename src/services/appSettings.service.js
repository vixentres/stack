import MOCK_APP_SETTINGS from '../mock/appSettings';

const getAppSettings = async () => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(MOCK_APP_SETTINGS);
    }, 200);
  });
};

const updateAppSettings = async (newSettings) => {
  return new Promise(resolve => {
    setTimeout(() => {
      Object.assign(MOCK_APP_SETTINGS, newSettings);
      resolve(MOCK_APP_SETTINGS);
    }, 300);
  });
};

export const appSettingsService = {
  getAppSettings,
  updateAppSettings,
};
