import { createContext, useContext, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/auth.service';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const { data: admin, isLoading, refetch } = useQuery({
    queryKey: ['auth-me'],
    queryFn: async () => {
      try {
        return await authService.getMe();
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const login = useCallback(
    async (credentials) => {
      const loggedInAdmin = await authService.login(credentials);
      queryClient.setQueryData(['auth-me'], loggedInAdmin);
      return loggedInAdmin;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      queryClient.setQueryData(['auth-me'], null);
      queryClient.removeQueries({ queryKey: ['admin'] });
    }
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        admin: admin || null,
        isAuthenticated: Boolean(admin),
        isLoading,
        login,
        logout,
        refetchAuth: refetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
