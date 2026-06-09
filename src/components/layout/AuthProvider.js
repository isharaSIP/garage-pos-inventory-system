'use client';

import { AuthProvider as AuthCtxProvider } from '@/hooks/useAuth';

export default function AuthProvider({ children }) {
  return <AuthCtxProvider>{children}</AuthCtxProvider>;
}
