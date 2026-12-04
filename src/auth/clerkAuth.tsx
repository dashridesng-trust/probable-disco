import React, { createContext, useContext, useLayoutEffect, useRef } from 'react';
import { useAuth, useUser, useClerk } from '@clerk/clerk-react';
import type { AuthProvider } from '@refinedev/core';
import { Spin } from 'antd';
import { setAuthTokenGetter } from '../api/client';

export interface ClerkAuthContextType {
  isAdmin: boolean;
  isLoading: boolean;
}

const ClerkAuthContext = createContext<ClerkAuthContextType>({
  isAdmin: false,
  isLoading: true,
});

export const RouticClerkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();

  const authRef = useRef({ getToken, isSignedIn, isLoaded });
  authRef.current = { getToken, isSignedIn, isLoaded };

  // Register synchronously before any child effects fire to avoid initial 401 race
  useLayoutEffect(() => {
    setAuthTokenGetter(async () => {
      if (!authRef.current.isLoaded || !authRef.current.isSignedIn) return null;
      return authRef.current.getToken();
    });
  }, []);

  setAuthTokenGetter(async () => {
    if (!authRef.current.isLoaded || !authRef.current.isSignedIn) return null;
    return authRef.current.getToken();
  });

  const role = user?.publicMetadata?.['role'] as string | undefined;
  const isAdmin = Boolean(isSignedIn && (role === 'ADMIN' || role === 'admin'));

  if (!isLoaded) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F5F4ED',
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <ClerkAuthContext.Provider value={{ isAdmin, isLoading: !isLoaded }}>
      {children}
    </ClerkAuthContext.Provider>
  );
};

export const useRouticAuth = () => useContext(ClerkAuthContext);

export const createClerkAuthProvider = (
  clerk: ReturnType<typeof useClerk>,
  user: ReturnType<typeof useUser>['user'],
  _getToken: ReturnType<typeof useAuth>['getToken'],
  isSignedIn: boolean | undefined,
): AuthProvider => {
  return {
    login: async () => {
      clerk.openSignIn();
      return { success: true };
    },
    logout: async () => {
      await clerk.signOut();
      return { success: true, redirectTo: '/login' };
    },
    check: async () => {
      if (!isSignedIn) {
        return {
          authenticated: false,
          redirectTo: '/login',
          logout: true,
        };
      }

      // Check for Admin role in Clerk public metadata
      const role = user?.publicMetadata?.['role'] as string | undefined;
      const isAdmin = role === 'ADMIN' || role === 'admin';

      if (!isAdmin) {
        return {
          authenticated: false,
          redirectTo: '/unauthorized',
          logout: false,
          error: {
            name: 'Unauthorized',
            message: 'Your Clerk account has not been approved as an Administrator.',
          },
        };
      }

      return {
        authenticated: true,
      };
    },
    onError: async (error) => {
      if (error?.status === 401 || error?.statusCode === 401) {
        return {
          logout: true,
          redirectTo: '/login',
        };
      }
      if (error?.status === 403 || error?.statusCode === 403) {
        return {
          logout: false,
          redirectTo: '/unauthorized',
        };
      }
      return { error };
    },
    getPermissions: async () => {
      const role = user?.publicMetadata?.['role'] as string | undefined;
      return role ? [role] : [];
    },
    getIdentity: async () => {
      if (!user) return null;
      return {
        id: user.id,
        name: user.fullName || user.firstName || 'Admin User',
        email: user.primaryEmailAddress?.emailAddress,
        avatar: user.imageUrl,
      };
    },
  };
};
