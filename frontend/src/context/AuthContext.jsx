import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('foodrescue_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('foodrescue_token'));
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('foodrescue_theme') === 'dark' || 
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('foodrescue_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('foodrescue_theme', 'light');
    }
  }, [darkMode]);

  const login = (authData) => {
    setUser({
      id: authData.id,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
      organizationName: authData.organizationName,
      verified: authData.verified
    });
    setToken(authData.token);
    localStorage.setItem('foodrescue_user', JSON.stringify(authData));
    localStorage.setItem('foodrescue_token', authData.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('foodrescue_user');
    localStorage.removeItem('foodrescue_token');
  };

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, darkMode, toggleDarkMode }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
