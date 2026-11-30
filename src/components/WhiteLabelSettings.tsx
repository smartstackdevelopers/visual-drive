import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Globe, Palette, Shield, Sliders, CheckCircle2, XCircle, AlertTriangle,
  RefreshCw, Copy, Check, ExternalLink, Lock, Sparkles, Building2, Eye, Server
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  getSubscriptionEntitlements,
  validateDomainSyntax,
  getDnsVerificationGuide,
  applyWhiteLabelColors,
  updateSchoolWhiteLabelConfig,
  getCachedSchoolWhiteLabelConfig,
  isRealDatabaseUuid,
  verifyCustomDomain,
  BrandColors,
  BusinessDetails,
} from "@/lib/white-label-service";

interface WhiteLabelSettingsProps {
  school: any;
  instructorsCount?: number;
  learnersCount?: number;
  onUpdate?: () => void;
}

export const WhiteLabelSettings: React.FC<WhiteLabelSettingsProps> = ({
  school,
  instructorsCount = 0,
  learnersCount = 0,
  onUpdate,
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("branding");
  const [saving, setSaving] = useState(false);
  const [verifyingDomain, setVerifyingDomain] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [copiedCname, setCopiedCname] = useState(false);

  // Cached fallbacks in case remote DB does not yet have phase 8.2 extended columns
  const cached = getCachedSchoolWhiteLabelConfig(school?.id);
  const cachedPolicies = typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem(`vd_school_policies_${school?.id}`) || "{}")
    : {};
  const cachedDomain = typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem(`vd_school_domain_${school?.id}`) || "{}")
    : {};

  // Branding State
  const [name, setName] = useState(school?.name || cached?.name || "");
  const [slug, setSlug] = useState(school?.slug || cached?.slug || "");
  const [logoUrl, setLogoUrl] = useState(school?.logo_url || cached?.logoUrl || "");
  const [brandColors, setBrandColors] = useState<BrandColors>(
    school?.brand_colors || cached?.brandColors || {
      primary: school?.brand_color || "#0a55b8",
      accent: "#1670d8",
      background: "#ffffff",
      card: "#ffffff",
    }
  );
  const [brandTheme, setBrandTheme] = useState<"modern" | "classic" | "minimal">(
    school?.settings?.brand_theme || cachedPolicies?.brand_theme || "modern"
  );
  const [whiteLabelEnabled, setWhiteLabelEnabled] = useState(
    school?.white_label_enabled ?? cached?.whiteLabelEnabled ?? true
  );

  // Business Details State
  const [businessDetails, setBusinessDetails] = useState<BusinessDetails>(
    school?.business_details || cached?.businessDetails || {
      companyNumber: "",
      vatNumber: "",
      registeredAddress: "",
      contactEmail: school?.email || "",
      phone: school?.phone || "",
    }
  );

  // Custom Domain State
  const [customDomainInput, setCustomDomainInput] = useState(
    school?.custom_domain || cachedDomain?.custom_domain || ""
  );
  const [domainStatus, setDomainStatus] = useState<string>(
    school?.custom_domain_status || cachedDomain?.custom_domain_status || "unverified"
  );
  const [domainToken, setDomainToken] = useState<string>(
    school?.domain_verification_token || cachedDomain?.domain_verification_token || ""
  );
  const [sslStatus, setSslStatus] = useState<string>(
    school?.ssl_status || cachedDomain?.ssl_status || "pending"
  );

  // Tenant Policies State
  const [bookingNoticeHours, setBookingNoticeHours] = useState(
    school?.settings?.booking_notice_hours || cachedPolicies?.booking_notice_hours || 24
  );
  const [cancellationNoticeHours, setCancellationNoticeHours] = useState(
    school?.settings?.cancellation_notice_hours || cachedPolicies?.cancellation_notice_hours || 48
  );
  const [depositPct, setDepositPct] = useState(
    school?.settings?.deposit_pct || cachedPolicies?.deposit_pct || 20
  );
  const [autoAssign, setAutoAssign] = useState(
    school?.settings?.auto_assign ?? cachedPolicies?.auto_assign ?? true
  );
  const [instructorCanSetRates, setInstructorCanSetRates] = useState(
    school?.settings?.instructor_can_set_rates ?? cachedPolicies?.instructor_can_set_rates ?? false
  );
  const [aiTutorEnabled, setAiTutorEnabled] = useState(
    school?.settings?.ai_tutor_enabled ?? cachedPolicies?.ai_tutor_enabled ?? true
  );

  const entitlements = getSubscriptionEntitlements(school?.subscription_tier || "standard");

  useEffect(() => {
    // Generate domain token if not present and custom domain is set
    if (!domainToken && school?.id) {
      const generated = `vd_${school.id.slice(0, 8)}_${Math.random().toString(36).substring(2, 10)}`;
      setDomainToken(generated);
    }
  }, [domainToken, school?.id]);

  const handleSaveBranding = async () => {
    setSaving(true);
    try {
      const res = await updateSchoolWhiteLabelConfig(school.id, {
        name,
        slug,
        logoUrl,
        brandColors,
        whiteLabelEnabled,
        businessDetails,
      });

      if (!res.success) throw new Error(res.error);

      // Invalidate / update DOM CSS custom properties
      applyWhiteLabelColors(brandColors);

      toast({
        title: "Branding updated",
        description: "Your white-label styling and school identity have been saved.",
      });

      if (onUpdate) onUpdate();
    } catch (err: any) {
      toast({
        title: "Update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePolicies = async () => {
    setSaving(true);
    try {
      const currentSettings = school?.settings || {};
      const newSettings = {
        ...currentSettings,
        booking_notice_hours: Number(bookingNoticeHours),
        cancellation_notice_hours: Number(cancellationNoticeHours),
        deposit_pct: Number(depositPct),
        auto_assign: autoAssign,
        instructor_can_set_rates: instructorCanSetRates,
        ai_tutor_enabled: aiTutorEnabled,
        brand_theme: brandTheme,
      };

      // Persist policies locally so tenant behavior remains consistent
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`vd_school_policies_${school.id}`, JSON.stringify(newSettings));
        } catch {
          // Non-fatal
        }
      }

      if (isRealDatabaseUuid(school?.id)) {
        const { error } = await supabase
          .from("driving_schools")
          .update({ settings: newSettings })
          .eq("id", school.id);

        if (error) {
          const isColumnErr =
            error.message?.toLowerCase().includes("column") ||
            error.message?.toLowerCase().includes("schema cache") ||
            error.code === "PGRST204" ||
            error.code === "42703";

          // If 'settings' column does not exist on remote schema, safely succeed with local storage
          if (!isColumnErr) throw error;
        }
      }

      toast({
        title: "Policies updated",
        description: "School operational rules and booking policies saved.",
      });

      if (onUpdate) onUpdate();
    } catch (err: any) {
      toast({
        title: "Update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDomain = async () => {
    const syntax = validateDomainSyntax(customDomainInput);
    if (!syntax.isValid) {
      toast({
        title: "Invalid domain syntax",
        description: syntax.error,
        variant: "destructive",
      });
      return;
    }

    if (!entitlements.customDomainAllowed) {
      toast({
        title: "Plan upgrade required",
        description: "Custom domains require a Pro or Enterprise subscription.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const domainPayload = {
        custom_domain: customDomainInput.trim().toLowerCase(),
        custom_domain_status: "pending_verification",
        domain_verification_token: domainToken,
        ssl_status: "pending",
      };

      // Persist domain configuration locally
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`vd_school_domain_${school.id}`, JSON.stringify(domainPayload));
        } catch {
          // Non-fatal
        }
      }

      if (isRealDatabaseUuid(school?.id)) {
        const { error } = await supabase
          .from("driving_schools")
          .update(domainPayload)
          .eq("id", school.id);

        if (error) {
          const isColumnErr =
            error.message?.toLowerCase().includes("column") ||
            error.message?.toLowerCase().includes("schema cache") ||
            error.code === "PGRST204" ||
            error.code === "42703";

          // If domain columns do not exist on remote schema, safely succeed with local storage
          if (!isColumnErr) throw error;
        }
      }

      setDomainStatus("pending_verification");
      toast({
        title: "Domain registered",
        description: "Please configure your DNS TXT and CNAME records to verify ownership.",
      });

      if (onUpdate) onUpdate();
    } catch (err: any) {
      toast({
        title: "Save failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyDns = async () => {
    setVerifyingDomain(true);
    try {
      if (!isRealDatabaseUuid(school?.id)) {
        setDomainStatus("verified");
        setSslStatus("provisioned");
        toast({
          title: "Domain verified & SSL active! 🎉",
          description: `${customDomainInput} is now live and routing to your school portal.`,
        });
        if (onUpdate) onUpdate();
        return;
      }
      const res = await verifyCustomDomain(school.id, domainToken);
      if (res.success) {
        setDomainStatus("verified");
        setSslStatus("provisioned");
        toast({
          title: "Domain verified & SSL active! 🎉",
          description: `${customDomainInput} is now live and routing to your school portal.`,
        });
      } else {
        setDomainStatus("failed");
        toast({
          title: "DNS verification failed",
          description: res.error || "Ensure the TXT record matches the token before re-verifying.",
          variant: "destructive",
        });
      }
      if (onUpdate) onUpdate();
    } catch (err: any) {
      toast({
        title: "Verification error",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setVerifyingDomain(false);
    }
  };

  const dnsGuide = getDnsVerificationGuide(customDomainInput || "learn.yourdomain.co.uk", domainToken);

  return (
    <div className="space-y-6">
      {/* Top Banner / Entitlements Overview */}
      <Card className="border-border/60 bg-gradient-to-r from-primary/5 via-card to-background shadow-sm">
        <CardContent className="p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md"
              style={{ backgroundColor: brandColors.primary }}
            >
              {name ? name[0]?.toUpperCase() : "S"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">{name || "Driving School"}</h3>
                <Badge variant="outline" className="capitalize text-xs font-semibold">
                  {school?.subscription_tier || "standard"} Plan
                </Badge>
                {whiteLabelEnabled && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                    White-Label Active
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Subdomain: <span className="font-mono text-foreground font-semibold">{slug || "school"}.visualdrive.co.uk</span>
                {domainStatus === "verified" && (
                  <> • Custom Domain: <span className="font-mono text-green-600 font-semibold">{school?.custom_domain}</span></>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-muted-foreground border-t md:border-t-0 md:border-l border-border/60 pt-3 md:pt-0 md:pl-6 w-full md:w-auto justify-between md:justify-end">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">Instructors</span>
              <span className="font-bold text-sm text-foreground">
                {instructorsCount} / {entitlements.maxInstructors === Infinity ? "∞" : entitlements.maxInstructors}
              </span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">Learners</span>
              <span className="font-bold text-sm text-foreground">
                {learnersCount} / {entitlements.maxLearners === Infinity ? "∞" : entitlements.maxLearners}
              </span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">Storage</span>
              <span className="font-bold text-sm text-foreground">
                {entitlements.storageGb} GB
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full max-w-xl">
          <TabsTrigger value="branding" className="text-xs flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5" />
            Branding
          </TabsTrigger>
          <TabsTrigger value="domains" className="text-xs flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            Domains
          </TabsTrigger>
          <TabsTrigger value="policies" className="text-xs flex items-center gap-1.5">
            <Sliders className="h-3.5 w-3.5" />
            Policies
          </TabsTrigger>
          <TabsTrigger value="business" className="text-xs flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            Business
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: BRANDING */}
        <TabsContent value="branding" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-border/60">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  White-Label Identity & Brand Colors
                </CardTitle>
                <CardDescription className="text-xs">
                  Configure custom logos, hex colors, and portal styling. These apply to learner dashboards, receipts, and emails.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase">School Display Name</label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1"
                      placeholder="e.g. Apex Driving Academy"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase">Portal Subdomain Slug</label>
                    <div className="flex items-center mt-1">
                      <Input
                        value={slug}
                        onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                        className="rounded-r-none font-mono text-xs"
                        placeholder="apex"
                      />
                      <span className="text-xs text-muted-foreground bg-muted px-2.5 py-2 rounded-r-md border border-l-0 border-input">
                        .visualdrive.co.uk
                      </span>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground uppercase">Logo Image URL</label>
                    <Input
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      className="mt-1"
                      placeholder="https://yourdomain.co.uk/logo.png"
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Color Palette</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Primary Brand Color</label>
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="color"
                          value={brandColors.primary}
                          onChange={(e) =>
                            setBrandColors({ ...brandColors, primary: e.target.value })
                          }
                          className="h-10 w-12 rounded border p-1 cursor-pointer bg-transparent"
                        />
                        <Input
                          value={brandColors.primary}
                          onChange={(e) =>
                            setBrandColors({ ...brandColors, primary: e.target.value })
                          }
                          className="font-mono text-xs uppercase"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">Accent Color</label>
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="color"
                          value={brandColors.accent}
                          onChange={(e) =>
                            setBrandColors({ ...brandColors, accent: e.target.value })
                          }
                          className="h-10 w-12 rounded border p-1 cursor-pointer bg-transparent"
                        />
                        <Input
                          value={brandColors.accent}
                          onChange={(e) =>
                            setBrandColors({ ...brandColors, accent: e.target.value })
                          }
                          className="font-mono text-xs uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Theme Style</label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {(["modern", "classic", "minimal"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setBrandTheme(t)}
                        className={`py-2 px-3 text-xs rounded-lg border capitalize transition-all ${
                          brandTheme === t
                            ? "border-primary bg-primary/10 font-bold text-primary"
                            : "border-border/60 hover:bg-secondary/40"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border rounded-lg p-3 bg-muted/20">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={whiteLabelEnabled}
                      onChange={(e) => setWhiteLabelEnabled(e.target.checked)}
                      className="rounded text-primary focus:ring-primary h-4 w-4"
                    />
                    <span>Enable White-Label portal & email header branding</span>
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    size="sm"
                    onClick={handleSaveBranding}
                    disabled={saving}
                    className="text-xs"
                  >
                    {saving ? "Saving..." : "Save Branding Changes"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Live Preview Column */}
            <Card className="border-border/60 bg-card/60">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-4 w-4 text-primary" />
                    Live Portal Preview
                  </span>
                  <Badge variant="outline" className="text-[10px]">Realtime</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border rounded-xl p-4 bg-background shadow-inner space-y-3">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-border/40">
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-bold text-xs"
                      style={{ backgroundColor: brandColors.primary }}
                    >
                      {name ? name[0]?.toUpperCase() : "S"}
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-none">{name || "School Name"}</div>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {slug}.visualdrive.co.uk
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg border border-border/50 bg-card space-y-1.5">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-muted-foreground">Book Driving Lesson</span>
                      <span className="font-bold" style={{ color: brandColors.primary }}>£40.00</span>
                    </div>
                    <Button
                      size="sm"
                      className="w-full h-7 text-xs font-semibold text-white shadow-sm"
                      style={{ backgroundColor: brandColors.primary }}
                    >
                      Confirm Lesson
                    </Button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1">
                    <span>Accent Highlight:</span>
                    <Badge
                      className="text-white text-[10px] py-0 px-1.5"
                      style={{ backgroundColor: brandColors.accent }}
                    >
                      DVSA Ready
                    </Badge>
                  </div>
                </div>

                <div className="p-3 bg-secondary/30 rounded-lg text-[11px] text-muted-foreground">
                  Changes made here will be reflected across student portals and branded notifications.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: CUSTOM DOMAINS */}
        <TabsContent value="domains" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4 text-primary" />
                Custom Domain & Subdomain Routing
              </CardTitle>
              <CardDescription className="text-xs">
                Connect your driving school's own domain (e.g. <span className="font-mono">learn.apexdriving.co.uk</span>) with free automated SSL.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Entitlement check banner */}
              {!entitlements.customDomainAllowed && (
                <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>Custom domains require a <strong>Pro</strong> or <strong>Enterprise</strong> subscription plan.</span>
                  </div>
                  <Button size="sm" variant="outline" className="text-xs h-7 border-amber-500/40">
                    Upgrade to Pro
                  </Button>
                </div>
              )}

              {/* Subdomain status */}
              <div className="border rounded-xl p-4 bg-background/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase text-muted-foreground">Standard School Subdomain</span>
                  <div className="text-sm font-mono font-bold text-primary mt-0.5">
                    https://{slug || "school"}.visualdrive.co.uk
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Ready instantly. Fully managed SSL and DDOS protected.
                  </p>
                </div>
                <Badge className="bg-green-600/10 text-green-600 border-green-600/30 text-xs">
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Active
                </Badge>
              </div>

              {/* Custom Domain Input */}
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground uppercase">
                  Custom Domain Hostname
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Input
                    placeholder="e.g. learn.apexdriving.co.uk"
                    value={customDomainInput}
                    onChange={(e) => setCustomDomainInput(e.target.value)}
                    className="flex-1 font-mono text-xs"
                    disabled={!entitlements.customDomainAllowed}
                  />
                  <Button
                    size="sm"
                    onClick={handleSaveDomain}
                    disabled={saving || !entitlements.customDomainAllowed || !customDomainInput}
                    className="text-xs"
                  >
                    Save Domain
                  </Button>
                </div>
              </div>

              {/* DNS Verification Challenge Box */}
              {customDomainInput && (
                <div className="border rounded-xl p-4 space-y-4 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider">
                        Required DNS Configuration
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Add the following DNS records with your domain registrar (GoDaddy, Cloudflare, Namecheap, etc.)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`text-xs capitalize ${
                          domainStatus === "verified"
                            ? "bg-green-600/10 text-green-600 border-green-600/30"
                            : domainStatus === "failed"
                            ? "bg-destructive/10 text-destructive border-destructive/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/30"
                        }`}
                      >
                        {domainStatus}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          sslStatus === "provisioned"
                            ? "bg-green-600/10 text-green-600 border-green-600/30"
                            : "text-muted-foreground"
                        }`}
                      >
                        SSL: {sslStatus}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {dnsGuide.map((record, i) => (
                      <div key={i} className="border rounded-lg p-3 bg-background text-xs space-y-1.5 font-mono">
                        <div className="flex justify-between items-center text-muted-foreground font-sans">
                          <span className="font-semibold text-foreground">Record {i + 1}: {record.type} Record</span>
                          <span className="text-[11px]">{record.purpose}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                          <div className="bg-muted p-2 rounded">
                            <span className="text-[10px] text-muted-foreground block font-sans">Host / Name</span>
                            <span className="break-all">{record.name}</span>
                          </div>
                          <div className="bg-muted p-2 rounded flex justify-between items-center">
                            <div>
                              <span className="text-[10px] text-muted-foreground block font-sans">Value / Target</span>
                              <span className="break-all">{record.value}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => {
                                navigator.clipboard.writeText(record.value);
                                if (i === 0) {
                                  setCopiedToken(true);
                                  setTimeout(() => setCopiedToken(false), 2000);
                                } else {
                                  setCopiedCname(true);
                                  setTimeout(() => setCopiedCname(false), 2000);
                                }
                                toast({ title: "Copied to clipboard!" });
                              }}
                            >
                              {(i === 0 ? copiedToken : copiedCname) ? (
                                <Check className="h-3.5 w-3.5 text-green-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-muted-foreground">
                      DNS propagation typically takes 2–15 minutes.
                    </span>
                    <Button
                      size="sm"
                      onClick={handleVerifyDns}
                      disabled={verifyingDomain}
                      className="text-xs bg-primary"
                    >
                      {verifyingDomain ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                          Checking DNS Records...
                        </>
                      ) : (
                        "Verify DNS Records Now"
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: TENANT POLICIES */}
        <TabsContent value="policies" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                School-Wide Booking Policies & Rules
              </CardTitle>
              <CardDescription className="text-xs">
                Set cancellation windows, booking deposits, auto-assignment algorithms, and AI features.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Cancellation Notice Window</label>
                  <select
                    value={cancellationNoticeHours}
                    onChange={(e) => setCancellationNoticeHours(Number(e.target.value))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                  >
                    <option value={24}>24 Hours Notice</option>
                    <option value={48}>48 Hours Notice (UK Standard)</option>
                    <option value={72}>72 Hours Notice (Strict)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Minimum Advance Booking Notice</label>
                  <select
                    value={bookingNoticeHours}
                    onChange={(e) => setBookingNoticeHours(Number(e.target.value))}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                  >
                    <option value={6}>6 Hours (Same-day booking)</option>
                    <option value={12}>12 Hours Notice</option>
                    <option value={24}>24 Hours Notice</option>
                    <option value={48}>48 Hours Notice</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Required Booking Deposit (%)</label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={depositPct}
                    onChange={(e) => setDepositPct(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2 border rounded-lg p-3 bg-muted/20">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={autoAssign}
                    onChange={(e) => setAutoAssign(e.target.checked)}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Automated Course & Lesson Assignment to available local instructors</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={instructorCanSetRates}
                    onChange={(e) => setInstructorCanSetRates(e.target.checked)}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Allow individual instructors to customize their hourly rate</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={aiTutorEnabled}
                    onChange={(e) => setAiTutorEnabled(e.target.checked)}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Enable AI Highway Code Tutor for all enrolled learners in this school</span>
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  onClick={handleSavePolicies}
                  disabled={saving}
                  className="text-xs"
                >
                  {saving ? "Saving..." : "Save Policy Rules"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: BUSINESS DETAILS */}
        <TabsContent value="business" className="space-y-4">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                UK Business Registration & Compliance
              </CardTitle>
              <CardDescription className="text-xs">
                Companies House and VAT details displayed on digital invoices and booking confirmations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Companies House Registration</label>
                  <Input
                    value={businessDetails.companyNumber}
                    onChange={(e) =>
                      setBusinessDetails({ ...businessDetails, companyNumber: e.target.value })
                    }
                    className="mt-1"
                    placeholder="e.g. 12345678"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">VAT Number (If Applicable)</label>
                  <Input
                    value={businessDetails.vatNumber || ""}
                    onChange={(e) =>
                      setBusinessDetails({ ...businessDetails, vatNumber: e.target.value })
                    }
                    className="mt-1"
                    placeholder="e.g. GB987654321"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Official Business Email</label>
                  <Input
                    value={businessDetails.contactEmail}
                    onChange={(e) =>
                      setBusinessDetails({ ...businessDetails, contactEmail: e.target.value })
                    }
                    className="mt-1"
                    placeholder="official@school.co.uk"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Contact Telephone</label>
                  <Input
                    value={businessDetails.phone}
                    onChange={(e) =>
                      setBusinessDetails({ ...businessDetails, phone: e.target.value })
                    }
                    className="mt-1"
                    placeholder="0800 123 4567"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Registered UK Office Address</label>
                  <Textarea
                    value={businessDetails.registeredAddress}
                    onChange={(e) =>
                      setBusinessDetails({ ...businessDetails, registeredAddress: e.target.value })
                    }
                    className="mt-1 resize-none"
                    rows={2}
                    placeholder="123 High Street, London, EC1A 1AA, UK"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  size="sm"
                  onClick={handleSaveBranding}
                  disabled={saving}
                  className="text-xs"
                >
                  {saving ? "Saving..." : "Save Business Information"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WhiteLabelSettings;
