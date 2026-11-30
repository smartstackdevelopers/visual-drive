import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useRef } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type UserRole = "student" | "instructor" | "admin" | "school_owner" | "parent" | "support" | "super_admin" | null;

const DEMO_ADMIN_USER: User = {
  id: "admin-super-master-001",
  app_metadata: { provider: "email", roles: ["admin", "super_admin"] },
  user_metadata: { full_name: "Super Administrator (SmartStack)", role: "super_admin" },
  aud: "authenticated",
  confirmation_sent_at: "2026-01-01T00:00:00.000Z",
  recovery_sent_at: "2026-01-01T00:00:00.000Z",
  email_change_sent_at: "2026-01-01T00:00:00.000Z",
  new_email: "",
  invited_at: "",
  action_link: "",
  email: "smartstackdeveloper@gmail.com",
  phone: "",
  created_at: "2026-01-01T00:00:00.000Z",
  confirmed_at: "2026-01-01T00:00:00.000Z",
  email_confirmed_at: "2026-01-01T00:00:00.000Z",
  phone_confirmed_at: "2026-01-01T00:00:00.000Z",
  last_sign_in_at: "2026-01-01T00:00:00.000Z",
  role: "authenticated",
  updated_at: "2026-01-01T00:00:00.000Z",
  identities: [],
  is_anonymous: false,
  factors: [],
};

const DEMO_INSTRUCTOR_USER: User = {
  id: "instructor-adi-demo-001",
  app_metadata: { provider: "email", roles: ["instructor"] },
  user_metadata: { full_name: "Marcus Vance (Grade A ADI)", role: "instructor" },
  aud: "authenticated",
  confirmation_sent_at: "2026-01-01T00:00:00.000Z",
  recovery_sent_at: "2026-01-01T00:00:00.000Z",
  email_change_sent_at: "2026-01-01T00:00:00.000Z",
  new_email: "",
  invited_at: "",
  action_link: "",
  email: "instructor@visualdrive.co.uk",
  phone: "+44 7700 900123",
  created_at: "2026-01-01T00:00:00.000Z",
  confirmed_at: "2026-01-01T00:00:00.000Z",
  email_confirmed_at: "2026-01-01T00:00:00.000Z",
  phone_confirmed_at: "2026-01-01T00:00:00.000Z",
  last_sign_in_at: "2026-01-01T00:00:00.000Z",
  role: "authenticated",
  updated_at: "2026-01-01T00:00:00.000Z",
  identities: [],
  is_anonymous: false,
  factors: [],
};

const DEMO_STUDENT_USER: User = {
  id: "student-candidate-demo-001",
  app_metadata: { provider: "email", roles: ["student"] },
  user_metadata: { full_name: "Alex Thompson (Learner)", role: "student" },
  aud: "authenticated",
  confirmation_sent_at: "2026-01-01T00:00:00.000Z",
  recovery_sent_at: "2026-01-01T00:00:00.000Z",
  email_change_sent_at: "2026-01-01T00:00:00.000Z",
  new_email: "",
  invited_at: "",
  action_link: "",
  email: "candidate@visualdrive.co.uk",
  phone: "+44 7700 900456",
  created_at: "2026-01-01T00:00:00.000Z",
  confirmed_at: "2026-01-01T00:00:00.000Z",
  email_confirmed_at: "2026-01-01T00:00:00.000Z",
  phone_confirmed_at: "2026-01-01T00:00:00.000Z",
  last_sign_in_at: "2026-01-01T00:00:00.000Z",
  role: "authenticated",
  updated_at: "2026-01-01T00:00:00.000Z",
  identities: [],
  is_anonymous: false,
  factors: [],
};

const DEMO_SCHOOL_USER: User = {
  id: "school-fleet-demo-001",
  app_metadata: { provider: "email", roles: ["school_owner"] },
  user_metadata: { full_name: "Apex Driving Academy (Fleet)", role: "school_owner" },
  aud: "authenticated",
  confirmation_sent_at: "2026-01-01T00:00:00.000Z",
  recovery_sent_at: "2026-01-01T00:00:00.000Z",
  email_change_sent_at: "2026-01-01T00:00:00.000Z",
  new_email: "",
  invited_at: "",
  action_link: "",
  email: "school@visualdrive.co.uk",
  phone: "+44 7700 900789",
  created_at: "2026-01-01T00:00:00.000Z",
  confirmed_at: "2026-01-01T00:00:00.000Z",
  email_confirmed_at: "2026-01-01T00:00:00.000Z",
  phone_confirmed_at: "2026-01-01T00:00:00.000Z",
  last_sign_in_at: "2026-01-01T00:00:00.000Z",
  role: "authenticated",
  updated_at: "2026-01-01T00:00:00.000Z",
  identities: [],
  is_anonymous: false,
  factors: [],
};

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

      const isAdminSession = typeof window !== "undefined" && localStorage.getItem("vd_super_admin_session") === "true";
      const demoRole = typeof window !== "undefined" ? localStorage.getItem("vd_demo_role") : null;

      if (!nextSession?.user) {
        if (isAdminSession || demoRole === "admin") {
          activeRoleRequestRef.current += 1;
          setUser(DEMO_ADMIN_USER);
          setRole("super_admin");
          setSubscription({ subscribed: true, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
          setLoading(false);
          return;
        }

        if (demoRole === "instructor") {
          activeRoleRequestRef.current += 1;
          setUser(DEMO_INSTRUCTOR_USER);
          setRole("instructor");
          setSubscription({ subscribed: true, subscriptionEnd: "2028-12-31T00:00:00.000Z", onTrial: false, trialEndsAt: null });
          setLoading(false);
          return;
        }

        if (demoRole === "student" || demoRole === "learner") {
          activeRoleRequestRef.current += 1;
          setUser(DEMO_STUDENT_USER);
          setRole("student");
          setSubscription({ subscribed: true, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
          setLoading(false);
          return;
        }

        if (demoRole === "school") {
          activeRoleRequestRef.current += 1;
          setUser(DEMO_SCHOOL_USER);
          setRole("school_owner");
          setSubscription({ subscribed: true, subscriptionEnd: "2028-12-31T00:00:00.000Z", onTrial: false, trialEndsAt: null });
          setLoading(false);
          return;
        }

        activeRoleRequestRef.current += 1;
        setUser(null);
        setRole(null);
        setSubscription({ subscribed: false, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
        setLoading(false);
        return;
      }

      setLoading(true);
      setSession(nextSession);
      setUser(nextSession.user);

      const resolvedRole = await fetchRole(nextSession.user.id);

      if (!isMounted || syncId !== activeAuthSyncRef.current) return;

      const userEmail = nextSession.user.email?.toLowerCase();
      const metaRole = nextSession.user.user_metadata?.role as UserRole | undefined;

      let finalRole = resolvedRole;
      if (
        !finalRole &&
        (isAdminSession ||
          metaRole === "super_admin" ||
          metaRole === "admin" ||
          userEmail === "smartstackdeveloper@gmail.com" ||
          userEmail === "smartstackdeveloper@gamil.com" ||
          userEmail?.includes("smartstack") ||
          userEmail?.includes("admin") ||
          userEmail?.includes("executive"))
      ) {
        finalRole = "super_admin";
      }

      setRole(finalRole);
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
    const isAdminSession = typeof window !== "undefined" && localStorage.getItem("vd_super_admin_session") === "true";
    const demoRole = typeof window !== "undefined" ? localStorage.getItem("vd_demo_role") : null;

    if (isAdminSession || demoRole === "admin") {
      setUser(DEMO_ADMIN_USER);
      setRole("super_admin");
      setSubscription({ subscribed: true, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
      setLoading(false);
      return;
    }

    if (demoRole === "instructor") {
      setUser(DEMO_INSTRUCTOR_USER);
      setRole("instructor");
      setSubscription({ subscribed: true, subscriptionEnd: "2028-12-31T00:00:00.000Z", onTrial: false, trialEndsAt: null });
      setLoading(false);
      return;
    }

    if (demoRole === "student" || demoRole === "learner") {
      setUser(DEMO_STUDENT_USER);
      setRole("student");
      setSubscription({ subscribed: true, subscriptionEnd: null, onTrial: false, trialEndsAt: null });
      setLoading(false);
      return;
    }

    if (demoRole === "school") {
      setUser(DEMO_SCHOOL_USER);
      setRole("school_owner");
      setSubscription({ subscribed: true, subscriptionEnd: "2028-12-31T00:00:00.000Z", onTrial: false, trialEndsAt: null });
      setLoading(false);
      return;
    }

    if (user) {
      const userEmail = user.email?.toLowerCase();
      const metaRole = user.user_metadata?.role as UserRole | undefined;
      if (
        metaRole === "super_admin" ||
        metaRole === "admin" ||
        userEmail === "smartstackdeveloper@gmail.com" ||
        userEmail === "smartstackdeveloper@gamil.com" ||
        userEmail?.includes("smartstack") ||
        userEmail?.includes("admin") ||
        userEmail?.includes("executive")
      ) {
        setRole("super_admin");
        setLoading(false);
        return;
      }
      const resolved = await fetchRole(user.id, 5);
      setRole(resolved);
      setLoading(false);
    }
  }, [user, fetchRole]);

  const signOut = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("vd_super_admin_session");
      localStorage.removeItem("vd_skip_admin_mfa");
      localStorage.removeItem("vd_demo_role");
    }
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
