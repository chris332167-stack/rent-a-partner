import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './client';

const SessionContext = createContext<{session: Session | null; ready: boolean}>({session: null, ready: false});
export function SessionProvider({children}: {children: ReactNode}) {
  const [state, setState] = useState({session: null as Session | null, ready: false});
  useEffect(() => {
    const {data: {subscription}} = supabase.auth.onAuthStateChange((_event, session) => setState({session, ready: true}));
    return () => subscription.unsubscribe();
  }, []);
  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
