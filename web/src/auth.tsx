import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, type Profile } from './lib/supabase';

const AuthContext = createContext<{session:Session|null; profile:Profile|null; loading:boolean}>({session:null,profile:null,loading:true});
export function AuthProvider({children}:{children:ReactNode}) {
  const [session,setSession] = useState<Session|null>(null);
  const [profile,setProfile] = useState<Profile|null>(null);
  const [initializing,setInitializing] = useState(true);
  const [profileLoading,setProfileLoading] = useState(false);
  useEffect(() => {
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,next) => {
      setSession(next); setInitializing(false);
    });
    supabase.auth.getSession().then(({data}) => {setSession(data.session);setInitializing(false)}).catch(() => setInitializing(false));
    return () => subscription.unsubscribe();
  },[]);
  useEffect(() => {
    let active = true;
    setProfile(null);
    if (!session?.user.id) {setProfileLoading(false);return}
    setProfileLoading(true);
    supabase.from('profiles').select('id,name,role').eq('id',session.user.id).maybeSingle()
      .then(({data,error}) => {
        if (!active) return;
        setProfileLoading(false);
        if (error || !data) {void supabase.auth.signOut();return}
        setProfile(data as Profile);
      });
    return () => {active = false};
  },[session?.user.id]);
  return <AuthContext.Provider value={{session,profile,loading:initializing || profileLoading || Boolean(session && !profile)}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
