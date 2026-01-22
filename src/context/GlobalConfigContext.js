'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { appSettingsService } from '../services/appSettings.service';

const GlobalConfigContext = createContext(null);

export function GlobalConfigProvider({ children }) {
  const [globalConfig, setGlobalConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      const config = await appSettingsService.getAppSettings();
      setGlobalConfig({
        whatsapp: config.whatsapp_number,
        instagram: config.instagram_user,
        loginLogoUrl: config.loginLogoUrl,
        bankDetails: {
          bankName: config.bankName,
          accountType: config.accountType,
          accountNumber: config.accountNumber,
          rut: config.rut,
          companyName: config.companyName,
          email: config.email,
        },
      });
      setLoading(false);
    };
    fetchConfig();
  }, []);

  // Function to update global config from AdminPanel
  const updateGlobalConfig = async (newConfig) => {
    // Optimistically update UI
    setGlobalConfig(prev => ({
      ...prev,
      ...newConfig,
      bankDetails: { ...prev.bankDetails, ...newConfig.bankDetails },
    }));
    
    // Send update to service (and thus to mock data)
    const updatedAppSettings = {
      whatsapp_number: newConfig.whatsapp,
      instagram_user: newConfig.instagram,
      loginLogoUrl: newConfig.loginLogoUrl,
      bankName: newConfig.bankDetails.bankName,
      accountType: newConfig.bankDetails.accountType,
      accountNumber: newConfig.bankDetails.accountNumber,
      rut: newConfig.bankDetails.rut,
      companyName: newConfig.bankDetails.companyName,
      email: newConfig.bankDetails.email,
    };
    await appSettingsService.updateAppSettings(updatedAppSettings);
  };

  return (
    <GlobalConfigContext.Provider value={{ globalConfig, loading, updateGlobalConfig }}>
      {!loading && children}
    </GlobalConfigContext.Provider>
  );
}

export function useGlobalConfig() {
  const context = useContext(GlobalConfigContext);
  if (context === undefined) {
    throw new Error('useGlobalConfig must be used within a GlobalConfigProvider');
  }
  return context;
}
