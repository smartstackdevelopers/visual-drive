import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type UserRole = "student" | "instructor" | "admin" | "school_owner" | "parent" | "support" | "super_admin" | null;

interface SubscriptionStatus {
  subscribed: boolean;
  subscriptionEnd: string | null;
  onTrial: boolean;
  trialEndsAt: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: UserRole;
  loading: boolean;
  subscription: SubscriptionStatus;
  checkSubscription: () => Promise<void>;
  refreshRole: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  role: null,
  loading: true,
  subscription: { subscribed: false, subscriptionEnd: null, onTrial: false, trialEndsAt: null },
  checkSubscription: async () => {},
  refreshRole: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionStatus>({
    subscribed: false,
    subscriptionEnd: null,
    onTrial: false,
    trialEndsAt: null,
  });
  const activeRoleRequestRef = useRef(0);
  const activeAuthSyncRef = useRef(0);

  const fetchRole = useCallback(async (userId: string, retries = 5): Promise<UserRole> => {
    const requestId = ++activeRoleRequestRef.current;

    for (let i = 0; i < retries; i++) {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);

      if (requestId !== activeRoleRequestRef.current) {
        return null;
      }

      if (error) {
        console.error("Error fetching role:", error);
      }

      if (data && data.length > 0) {
        const roles = data.map((entry) => entry.role);
        let bestRole: UserRole;
        if (roles.includes("super_admin")) bestRole = "super_admin";
        else if (roles.includes("admin")) bestRole = "admin";
        else if (roles.includes("support")) bestRole = "support";
        else if (roles.includes("school_owner")) bestRole = "school_owner";
        else if (roles.includes("parent")) bestRole = "parent";
        else if (roles.includes("instructor")) bestRole = "instructor";
        else bestRole = roles[0] as UserRole;
        setRole(bestRole);
        return bestRole;
      }

      if (i < retries - 1) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }

    if (requestId === activeRoleRequestRef.current) {
      setRole(null);
    }

    return null;
  }, []);

  const fetchSubscriptionFromProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("subscription_active, trial_ends_at")
      .eq("user_id", userId)
      .single();

    if (data) {
      const trialEndsAt = (data as any).trial_ends_at as string | null;
      const onTrial = trialEndsAt ? new Date(trialEndsAt) > new Date() : false;
      setSubscription({
        subscribed: (data.subscription_active ?? false) || onTrial,
        subscriptionEnd: null,
        onTrial,
        trialEndsAt,
      });
    }
  };

  const checkSubscription = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error) {
        console.error("Error checking subscription:", error);
        return;
      }
      setSubscription((prev) => ({
        ...prev,
        subscribed: (data?.subscribed ?? false) || prev.onTrial,
        subscriptionEnd: data?.subscription_end ?? null,
      }));
    } catch (err) {
      console.error("Error checking subscription:", err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const syncAuthState = async (nextSession: Session | null) => {
      const syncId = ++activeAuthSyncRef.current;

      if (!isMounted) return;

      setLoading(true);
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (!nextSession?.user) {
        activeRoleRequestRef.current += 1;
        setRole(null);
        setSubscription({ subscribed: false, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
        setLoading(false);
        return;
      }

      const resolvedRole = await fetchRole(nextSession.user.id);

      if (!isMounted || syncId !== activeAuthSyncRef.current) return;

      setRole(resolvedRole);
      setLoading(false);
    };

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void syncAuthState(nextSession);
    });

    void supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      void syncAuthState(currentSession);
    });

    return () => {
      isMounted = false;
      authSub.unsubscribe();
    };
  }, [fetchRole]);

  useEffect(() => {
    if (role === "instructor" && user) {
      void fetchSubscriptionFromProfile(user.id);
    }
  }, [role, user]);

  useEffect(() => {
    if (role !== "instructor" || !user) return;
    const interval = setInterval(() => void fetchSubscriptionFromProfile(user.id), 300_000);
    return () => clearInterval(interval);
  }, [role, user]);

  const refreshRole = useCallback(async () => {
    if (user) {
      const resolved = await fetchRole(user.id, 5);
      setRole(resolved);
    }
  }, [user, fetchRole]);

  const signOut = async () => {
    await supabase.auth.signOut();
    activeRoleRequestRef.current += 1;
    setUser(null);
    setSession(null);
    setRole(null);
    setSubscription({ subscribed: false, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
  };

  return (
    <AuthContext.Provider value={{ user, session, role, loading, subscription, checkSubscription, refreshRole, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
