/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback, useRef } from 'react'; // ✅ useRef added
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  
  // ✅ AUTO-LOGOUT TIMER
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  const setAuthToken = useCallback((token: string) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }, []);

  // ✅ AUTO-LOGOUT: Clear timer on unmount
  useEffect(() => {
    return () => {
      if (logoutTimerRef.current) {
        clearTimeout(logoutTimerRef.current);
      }
    };
  }, []);

  // ✅ START 6-HOUR COUNTDOWN on login/auth
  const startAutoLogout = useCallback(() => {
    // Clear existing timer
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
    }
    
    // 6 hours = 21600000 ms
    logoutTimerRef.current = setTimeout(() => {
      console.log('⏰ AUTO-LOGOUT: 2 hours expired');
      logout();
    }, 2 * 60 * 60 * 1000); // ✅ 6 hours
  }, []);

  // ✅ RESTORE USER + START TIMER
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      
      // Verify token
      axios.get('/api/therapy/conversations')
        .then((response) => {
          console.log('✅ Token verified');
          setTokenValid(true);
          
          // ✅ START AUTO-LOGOUT TIMER
          startAutoLogout();
        })
        .catch((error) => {
          console.warn('⚠️ Token expired:', error.response?.status);
          setTokenValid(false);
        })
        .finally(() => {
          setLoading(false);
        });

      // Restore cached user
      const cachedUser = localStorage.getItem('user');
      if (cachedUser) {
        try {
          setUser(JSON.parse(cachedUser));
        } catch (e) {
          localStorage.removeItem('user');
        }
      }
    } else {
      setLoading(false);
    }
  }, [setAuthToken, startAutoLogout]);

  const login = async (email: string, password: string) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    setAuthToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setTokenValid(true);
    
    // ✅ RESTART 6-HOUR TIMER on login
    startAutoLogout();
    return data.user;
  };

  const register = async (email: string, password: string, name: string) => {
    const { data } = await axios.post('/api/auth/register', { email, password, name });
    setAuthToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    setTokenValid(true);
    
    // ✅ RESTART 6-HOUR TIMER on register
    startAutoLogout();
    return data.user;
  };

  const logout = () => {
    // ✅ CLEAR AUTO-LOGOUT TIMER
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setTokenValid(null);
  };

  // ✅ RESET TIMER ON USER ACTIVITY (optional - every 30min)
  const resetTimerOnActivity = () => {
    if (user && tokenValid) {
      console.log('🔄 Activity detected - timer reset');
      startAutoLogout();
    }
  };

  // ✅ ACTIVITY TRACKER (mouse move, keypress)
  useEffect(() => {
    if (!user || !tokenValid) return;

    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(event => {
      window.addEventListener(event, resetTimerOnActivity, true);
    });

    // Reset every 30 minutes of activity
    const activityInterval = setInterval(() => {
      if (user && tokenValid) resetTimerOnActivity();
    }, 30 * 60 * 1000);

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, resetTimerOnActivity, true);
      });
      clearInterval(activityInterval);
    };
  }, [user, tokenValid, resetTimerOnActivity]);

  const isAuthenticated = user !== null || tokenValid === true;

  return { 
    user, 
    login, 
    register, 
    logout, 
    loading,
    isAuthenticated,
    tokenValid 
  };
}
