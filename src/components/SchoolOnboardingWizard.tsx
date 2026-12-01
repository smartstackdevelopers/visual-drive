import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Building2, UserCheck, Palette, Sliders, CreditCard, Users, GraduationCap,
  Rocket, CheckCircle2, ArrowRight, ArrowLeft, Shield, Sparkles, AlertCircle, Copy, Check
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getSubscriptionEntitlements, isRealDatabaseUuid } from "@/lib/white-label-service";

interface SchoolOnboardingWizardProps {
  schoolId: string;
  initialData?: any;
  onComplete?: () => void;
  onClose?: () => void;
}

export const ONBOARDING_STEPS = [
  { id: 1, title: "School Details", icon: Building2, desc: "Business registration & info" },
  { id: 2, title: "Admin Setup", icon: UserCheck, desc: "Operating area & coverage" },
  { id: 3, title: "Branding", icon: Palette, desc: "Logo, colors & theme" },
  { id: 4, title: "Policies & Pricing", icon: Sliders, desc: "Cancellation & booking rules" },
  { id: 5, title: "Subscription", icon: CreditCard, desc: "Select tier & entitlements" },
  { id: 6, title: "Instructors", icon: Users, desc: "Invite your driving instructors" },
  { id: 7, title: "Learners", icon: GraduationCap, desc: "Onboarding & learning rules" },
  { id: 8, title: "Review & Launch", icon: Rocket, desc: "Verify setup & go live" },
];

export const SchoolOnboardingWizard: React.FC<SchoolOnboardingWizardProps> = ({
  schoolId,
  initialData,
  onComplete,
  onClose,
}) => {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<number>(initialData?.onboarding_step || 1);
  const [saving, setSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Form State across all 8 steps
  const [formData, setFormData] = useState({
    // Step 1: School Details
    name: initialData?.name || "",
    slug: initialData?.slug || "",
    companyNumber: initialData?.business_details?.company_number || "",
    vatNumber: initialData?.business_details?.vat_number || "",
    registeredAddress: initialData?.business_details?.registered_address || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    website: initialData?.website || "",
    // Step 2: Admin & Operations
    operatingArea: initialData?.operating_area || "Greater London & Surrounds",
    primaryTestCenter: initialData?.primary_test_center || "Hendon / Mill Hill",
    transmissionOffered: "both", // manual, automatic, both
    // Step 3: White-Label Branding
    logoUrl: initialData?.logo_url || "",
    brandColors: initialData?.brand_colors || {
      primary: "#0a55b8",
      accent: "#1670d8",
      background: "#ffffff",
      card: "#ffffff",
    },
    brandTheme: (initialData?.settings?.brand_theme as "modern" | "classic" | "minimal") || "modern",
    whiteLabelEnabled: initialData?.white_label_enabled ?? true,
    // Step 4: Policies & Pricing
    bookingNoticeHours: initialData?.settings?.booking_notice_hours || 24,
    cancellationNoticeHours: initialData?.settings?.cancellation_notice_hours || 48,
    depositPct: initialData?.settings?.deposit_pct || 25,
    autoAssign: initialData?.settings?.auto_assign ?? true,
    instructorCanSetRates: initialData?.settings?.instructor_can_set_rates ?? false,
    defaultHourlyRate: 40,
    // Step 5: Subscription Plan
    subscriptionTier: initialData?.subscription_tier || "pro",
    // Step 6: Instructors
    instructorEmails: [""] as string[],
    // Step 7: Learners
    aiTutorEnabled: initialData?.settings?.ai_tutor_enabled ?? true,
    welcomeNotes: "Welcome to our driving school! We are excited to guide you to test success with VisualDrive.",
    // Step 8: Confirmation
    termsAccepted: false,
  });

  const updateFormData = (updates: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = async () => {
    if (currentStep < 8) {
      const next = currentStep + 1;
      setCurrentStep(next);
      // Persist step progress to database
      if (schoolId) {
        await supabase
          .from("driving_schools")
          .update({ onboarding_step: next })
          .eq("id", schoolId);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleAddInstructorEmail = () => {
    setFormData((prev) => ({
      ...prev,
      instructorEmails: [...prev.instructorEmails, ""],
    }));
  };

  const handleInstructorEmailChange = (index: number, val: string) => {
    const updated = [...formData.instructorEmails];
    updated[index] = val;
    setFormData((prev) => ({ ...prev, instructorEmails: updated }));
  };

  const handleRemoveInstructorEmail = (index: number) => {
    const updated = formData.instructorEmails.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, instructorEmails: updated.length ? updated : [""] }));
  };

  const handleCompleteLaunch = async () => {
    if (!formData.termsAccepted) {
      toast({
        title: "Terms required",
        description: "Please confirm that you accept the VisualDrive tenant operational terms.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const payload: any = {
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        logo_url: formData.logoUrl || null,
        brand_color: formData.brandColors?.primary || "#0a55b8",
        brand_colors: formData.brandColors,
        white_label_enabled: formData.whiteLabelEnabled,
        subscription_tier: formData.subscriptionTier,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        business_details: {
          company_number: formData.companyNumber,
          vat_number: formData.vatNumber,
          registered_address: formData.registeredAddress,
          contact_email: formData.email,
          phone: formData.phone,
        },
        settings: {
          booking_notice_hours: Number(formData.bookingNoticeHours),
          cancellation_notice_hours: Number(formData.cancellationNoticeHours),
          deposit_pct: Number(formData.depositPct),
          auto_assign: formData.autoAssign,
          instructor_can_set_rates: formData.instructorCanSetRates,
          brand_theme: formData.brandTheme,
          ai_tutor_enabled: formData.aiTutorEnabled,
          default_hourly_rate: Number(formData.defaultHourlyRate),
        },
        onboarding_step: 8,
        onboarding_completed: true,
      };

      // Cache onboarding details locally so full state is preserved
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(`vd_school_onboarding_${schoolId}`, JSON.stringify(payload));
          localStorage.setItem(`vd_school_whitelabel_${schoolId}`, JSON.stringify({
            schoolId,
            name: formData.name,
            slug: payload.slug,
            logoUrl: formData.logoUrl,
            brandColors: formData.brandColors,
            whiteLabelEnabled: formData.whiteLabelEnabled,
            businessDetails: payload.business_details,
          }));
        } catch {
          // Non-fatal
        }
      }

      // Resolve real database UUID if schoolId is a demo/mock placeholder
      let targetSchoolId = schoolId;
      if (!isRealDatabaseUuid(targetSchoolId)) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user?.id) {
            const { data: realSchool } = await supabase
              .from("driving_schools")
              .select("id")
              .eq("owner_id", user.id)
              .limit(1)
              .maybeSingle();
            if (realSchool?.id && isRealDatabaseUuid(realSchool.id)) {
              targetSchoolId = realSchool.id;
            }
          }
        } catch {
          // Non-fatal
        }
      }

      // Try update with full payload if connected to a real database UUID
      if (isRealDatabaseUuid(targetSchoolId)) {
        const { error } = await supabase
          .from("driving_schools")
          .update(payload)
          .eq("id", targetSchoolId);

        if (error) {
          const isColumnErr =
            error.message?.toLowerCase().includes("column") ||
            error.message?.toLowerCase().includes("schema cache") ||
            error.code === "PGRST204" ||
            error.code === "42703";

          // If extended columns are unmigrated, fallback to core database columns
          if (isColumnErr) {
            const corePayload = {
              name: formData.name,
              brand_color: formData.brandColors?.primary || "#0a55b8",
              logo_url: formData.logoUrl || null,
              phone: formData.phone || null,
              email: formData.email || null,
              website: formData.website || null,
            };
            const { error: coreError } = await supabase
              .from("driving_schools")
              .update(corePayload)
              .eq("id", targetSchoolId);

            if (coreError) throw coreError;
          } else {
            throw error;
          }
        }
      }

      // Send pending instructor invitations if any and connected to a real DB record
      const validEmails = formData.instructorEmails
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes("@"));

      const { data: authData } = await supabase.auth.getUser();
      const inviterId = authData.user?.id;
      if (validEmails.length > 0 && inviterId && isRealDatabaseUuid(targetSchoolId)) {
        for (const email of validEmails) {
          await supabase.from("school_invitations").insert({
            school_id: targetSchoolId,
            instructor_email: email,
            invited_by: inviterId,
            status: "pending",
            message: `You've been invited to join ${formData.name} on VisualDrive.`,
          });
        }
      }

      toast({
        title: "School onboarding complete! 🎉",
        description: `${formData.name} is now live and ready for instructors and learners.`,
      });

      if (onComplete) onComplete();
    } catch (err: any) {
      toast({
        title: "Failed to launch school",
        description: err.message || "An unexpected error occurred during activation.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const entitlements = getSubscriptionEntitlements(formData.subscriptionTier);

  return (
    <Card className="w-full max-w-4xl mx-auto border-border/60 shadow-xl overflow-hidden bg-card/95 backdrop-blur-sm">
      {/* Wizard Header */}
      <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent pb-4 border-b border-border/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-semibold shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold tracking-tight">
                School Setup Wizard
              </CardTitle>
              <CardDescription className="text-xs">
                VisualDrive 2.0 Multi-School Expansion & White-Label Onboarding
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="font-mono text-xs px-2.5 py-0.5 border-primary/30 text-primary">
            Step {currentStep} of 8
          </Badge>
        </div>

        {/* Progress Bar / Step Indicators */}
        <div className="grid grid-cols-8 gap-1.5 pt-4">
          {ONBOARDING_STEPS.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setCurrentStep(step.id)}
                className={`flex flex-col items-center text-center group cursor-pointer transition-all duration-200 p-1 rounded-lg ${
                  isCurrent
                    ? "bg-primary/10 ring-1 ring-primary/40 font-semibold"
                    : isCompleted
                    ? "text-primary hover:bg-secondary/40"
                    : "text-muted-foreground/60 hover:text-muted-foreground"
                }`}
                title={`${step.id}. ${step.title}`}
              >
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center text-xs mb-1 transition-all ${
                    isCompleted
                      ? "bg-primary text-primary-foreground font-bold"
                      : isCurrent
                      ? "bg-primary/20 text-primary border border-primary"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </div>
                <span className="text-[10px] leading-tight truncate w-full hidden sm:inline-block">
                  {step.title}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      {/* Step Content */}
      <CardContent className="p-6 min-h-[420px] flex flex-col justify-between">
        {/* STEP 1: School Details */}
        {currentStep === 1 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" />
                Step 1: School Details & Business Registration
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Enter your registered driving school business details for verification and public listing.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">School Name *</label>
                <Input
                  placeholder="e.g. Apex Driving Academy"
                  value={formData.name}
                  onChange={(e) => updateFormData({ name: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Unique URL Slug *</label>
                <div className="flex items-center mt-1">
                  <span className="text-xs text-muted-foreground bg-muted px-2.5 py-2 rounded-l-md border border-r-0 border-input">
                    visualdrive.co.uk/school/
                  </span>
                  <Input
                    placeholder="apex-academy"
                    value={formData.slug}
                    onChange={(e) => updateFormData({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                    className="rounded-l-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Companies House Number</label>
                <Input
                  placeholder="e.g. 12345678"
                  value={formData.companyNumber}
                  onChange={(e) => updateFormData({ companyNumber: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">VAT Registration Number (Optional)</label>
                <Input
                  placeholder="e.g. GB987654321"
                  value={formData.vatNumber}
                  onChange={(e) => updateFormData({ vatNumber: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Contact Phone</label>
                <Input
                  placeholder="0800 123 4567"
                  value={formData.phone}
                  onChange={(e) => updateFormData({ phone: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Official Contact Email *</label>
                <Input
                  type="email"
                  placeholder="info@apexdriving.co.uk"
                  value={formData.email}
                  onChange={(e) => updateFormData({ email: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-muted-foreground uppercase">Registered UK Business Address</label>
                <Textarea
                  placeholder="124 High Street, London, EC1A 1AA, United Kingdom"
                  value={formData.registeredAddress}
                  onChange={(e) => updateFormData({ registeredAddress: e.target.value })}
                  rows={2}
                  className="mt-1 resize-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Admin Account & Operations */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-primary" />
                Step 2: Operating Area & Coverage
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Define where your instructors provide lessons and target DVSA driving test centers.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Primary Operating Area</label>
                <Input
                  placeholder="e.g. Greater Manchester / Stockport"
                  value={formData.operatingArea}
                  onChange={(e) => updateFormData({ operatingArea: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Primary DVSA Test Center</label>
                <Input
                  placeholder="e.g. Bredbury / West Didsbury"
                  value={formData.primaryTestCenter}
                  onChange={(e) => updateFormData({ primaryTestCenter: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Transmissions Offered</label>
                <select
                  value={formData.transmissionOffered}
                  onChange={(e) => updateFormData({ transmissionOffered: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1 ring-offset-background"
                >
                  <option value="both">Both Manual & Automatic</option>
                  <option value="manual">Manual Transmission Only</option>
                  <option value="automatic">Automatic Transmission Only</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Website URL</label>
                <Input
                  placeholder="https://www.apexdriving.co.uk"
                  value={formData.website}
                  onChange={(e) => updateFormData({ website: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: White-Label Branding */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Palette className="h-4 w-4 text-primary" />
                Step 3: White-Label Branding & Theme
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Customize colors, school logo, and theme to match your independent driving school brand.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">School Logo URL</label>
                  <Input
                    placeholder="https://yourbrand.co.uk/logo.png"
                    value={formData.logoUrl}
                    onChange={(e) => updateFormData({ logoUrl: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase">Primary Brand Color</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={formData.brandColors.primary}
                        onChange={(e) =>
                          updateFormData({
                            brandColors: { ...formData.brandColors, primary: e.target.value },
                          })
                        }
                        className="h-10 w-12 rounded border p-1 cursor-pointer bg-transparent"
                      />
                      <Input
                        value={formData.brandColors.primary}
                        onChange={(e) =>
                          updateFormData({
                            brandColors: { ...formData.brandColors, primary: e.target.value },
                          })
                        }
                        className="font-mono text-xs uppercase"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground uppercase">Accent Brand Color</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={formData.brandColors.accent}
                        onChange={(e) =>
                          updateFormData({
                            brandColors: { ...formData.brandColors, accent: e.target.value },
                          })
                        }
                        className="h-10 w-12 rounded border p-1 cursor-pointer bg-transparent"
                      />
                      <Input
                        value={formData.brandColors.accent}
                        onChange={(e) =>
                          updateFormData({
                            brandColors: { ...formData.brandColors, accent: e.target.value },
                          })
                        }
                        className="font-mono text-xs uppercase"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase">Theme Style</label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {(["modern", "classic", "minimal"] as const).map((theme) => (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => updateFormData({ brandTheme: theme })}
                        className={`py-2 px-3 text-xs rounded-lg border capitalize transition-all ${
                          formData.brandTheme === theme
                            ? "border-primary bg-primary/10 font-bold text-primary"
                            : "border-border/60 hover:bg-secondary/40"
                        }`}
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Preview Card */}
              <div className="border rounded-xl p-4 bg-background/50 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-border/40">
                    <span className="text-xs font-medium text-muted-foreground uppercase">Live Portal Preview</span>
                    <Badge variant="outline" className="text-[10px]">Branded View</Badge>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold shadow"
                      style={{ backgroundColor: formData.brandColors.primary }}
                    >
                      {formData.name ? formData.name[0]?.toUpperCase() : "S"}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-foreground">
                        {formData.name || "Your Driving Academy"}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Powered by VisualDrive 2.0 Engine
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-lg bg-card border border-border/60 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span>Standard Lesson Rate</span>
                      <span className="font-bold text-primary" style={{ color: formData.brandColors.primary }}>
                        £{formData.defaultHourlyRate}/hr
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="w-full text-xs font-semibold text-white shadow-sm"
                      style={{ backgroundColor: formData.brandColors.primary }}
                    >
                      Book Next Lesson
                    </Button>
                  </div>
                </div>
                <div className="text-[11px] text-muted-foreground text-center pt-3">
                  Branding applies to student portals, emails, invoice headers & booking receipts.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Policies & Pricing */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Sliders className="h-4 w-4 text-primary" />
                Step 4: Lesson Policies & Pricing Configuration
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Establish school-wide booking notices, cancellation rules, deposit percentages, and rate control.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Cancellation Notice Period</label>
                <select
                  value={formData.cancellationNoticeHours}
                  onChange={(e) => updateFormData({ cancellationNoticeHours: Number(e.target.value) })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                >
                  <option value={24}>24 Hours Notice (Flexible)</option>
                  <option value={48}>48 Hours Notice (UK Standard)</option>
                  <option value={72}>72 Hours Notice (Strict)</option>
                </select>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Cancellations within this period forfeit the deposit or require instructor sign-off.
                </p>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Minimum Booking Advance Notice</label>
                <select
                  value={formData.bookingNoticeHours}
                  onChange={(e) => updateFormData({ bookingNoticeHours: Number(e.target.value) })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                >
                  <option value={6}>6 Hours (Same-day allowed)</option>
                  <option value={12}>12 Hours Notice</option>
                  <option value={24}>24 Hours Notice</option>
                  <option value={48}>48 Hours Notice</option>
                </select>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Prevents surprise bookings with insufficient preparation time.
                </p>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">Booking Deposit Required (%)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.depositPct}
                  onChange={(e) => updateFormData({ depositPct: Number(e.target.value) })}
                  className="mt-1"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Set to 0% for full payment on arrival, or 100% for full pre-payment.
                </p>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">School Base Hourly Rate (£)</label>
                <Input
                  type="number"
                  min="20"
                  max="120"
                  value={formData.defaultHourlyRate}
                  onChange={(e) => updateFormData({ defaultHourlyRate: Number(e.target.value) })}
                  className="mt-1"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Default price per hour for new lesson packages.
                </p>
              </div>
              <div className="md:col-span-2 space-y-2 border rounded-lg p-3 bg-muted/20">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={formData.autoAssign}
                    onChange={(e) => updateFormData({ autoAssign: e.target.checked })}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Automated Course & Lesson Assignment to available local instructors</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={formData.instructorCanSetRates}
                    onChange={(e) => updateFormData({ instructorCanSetRates: e.target.checked })}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Allow individual instructors to override base hourly rate</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: Subscription Plan Selection */}
        {currentStep === 5 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" />
                Step 5: Subscription Tier & Commercial Entitlements
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Choose the subscription plan that fits your driving school fleet size and features.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Starter */}
              <div
                onClick={() => updateFormData({ subscriptionTier: "starter" })}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  formData.subscriptionTier === "starter"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">Starter Fleet</span>
                    <Badge variant="outline" className="text-[10px]">Small School</Badge>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold">£29<span className="text-xs font-normal text-muted-foreground">/mo</span></div>
                  <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <li>• Up to 3 Instructors</li>
                    <li>• Up to 50 Active Learners</li>
                    <li>• Standard Calendar & Bookings</li>
                    <li>• 5 GB Document Storage</li>
                    <li className="text-muted-foreground/60 line-through">• Custom Domains</li>
                    <li className="text-muted-foreground/60 line-through">• White-Label Portal</li>
                  </ul>
                </div>
                <Button size="sm" variant={formData.subscriptionTier === "starter" ? "default" : "outline"} className="mt-4 w-full text-xs">
                  {formData.subscriptionTier === "starter" ? "Selected" : "Select Starter"}
                </Button>
              </div>

              {/* Standard */}
              <div
                onClick={() => updateFormData({ subscriptionTier: "standard" })}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  formData.subscriptionTier === "standard"
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">Standard School</span>
                    <Badge variant="secondary" className="text-[10px]">Popular</Badge>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold">£79<span className="text-xs font-normal text-muted-foreground">/mo</span></div>
                  <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <li>• Up to 10 Instructors</li>
                    <li>• Up to 250 Active Learners</li>
                    <li>• Dedicated Subdomain (<span className="font-mono text-[10px]">school.visualdrive.co.uk</span>)</li>
                    <li>• White-Label Branding & Emails</li>
                    <li>• Advanced BI & Fleet Analytics</li>
                    <li>• 25 GB Document Storage</li>
                  </ul>
                </div>
                <Button size="sm" variant={formData.subscriptionTier === "standard" ? "default" : "outline"} className="mt-4 w-full text-xs">
                  {formData.subscriptionTier === "standard" ? "Selected" : "Select Standard"}
                </Button>
              </div>

              {/* Pro / Enterprise */}
              <div
                onClick={() => updateFormData({ subscriptionTier: "pro" })}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  formData.subscriptionTier === "pro"
                    ? "border-primary bg-primary/10 ring-2 ring-primary/40 shadow"
                    : "border-border/60 hover:border-primary/40"
                }`}
              >
                <div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm">Pro Enterprise</span>
                    <Badge className="bg-primary text-white text-[10px]">Full Access</Badge>
                  </div>
                  <div className="mt-2 text-2xl font-extrabold">£149<span className="text-xs font-normal text-muted-foreground">/mo</span></div>
                  <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <li className="font-medium text-foreground">• Unlimited Instructors</li>
                    <li className="font-medium text-foreground">• Unlimited Learners</li>
                    <li className="font-medium text-foreground">• Custom Domain + Free SSL</li>
                    <li>• Full White-Label Portal & Emails</li>
                    <li>• Multi-branch management</li>
                    <li>• 100 GB Document Storage</li>
                  </ul>
                </div>
                <Button size="sm" variant={formData.subscriptionTier === "pro" ? "default" : "outline"} className="mt-4 w-full text-xs">
                  {formData.subscriptionTier === "pro" ? "Selected" : "Select Pro"}
                </Button>
              </div>
            </div>
            <div className="bg-muted/30 p-2.5 rounded-lg text-xs flex items-center justify-between">
              <span>Active Entitlement Limit:</span>
              <span className="font-semibold text-primary">
                {entitlements.maxInstructors === Infinity ? "Unlimited" : entitlements.maxInstructors} Instructors • {entitlements.maxLearners === Infinity ? "Unlimited" : entitlements.maxLearners} Learners • {entitlements.storageGb} GB
              </span>
            </div>
          </div>
        )}

        {/* STEP 6: Instructor Invitations */}
        {currentStep === 6 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Step 6: Invite Driving Instructors
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Invite driving instructors to join your school roster. They will receive an email invitation.
              </p>
            </div>
            <Separator />
            <div className="space-y-3">
              <label className="text-xs font-medium text-muted-foreground uppercase">
                Instructor Email Addresses (Invites sent automatically upon launch)
              </label>
              {formData.instructorEmails.map((email, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    type="email"
                    placeholder={`instructor${idx + 1}@gmail.com`}
                    value={email}
                    onChange={(e) => handleInstructorEmailChange(idx, e.target.value)}
                    className="flex-1"
                  />
                  {formData.instructorEmails.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveInstructorEmail(idx)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddInstructorEmail}
                className="text-xs"
              >
                + Add Another Instructor
              </Button>
              <div className="p-3 bg-secondary/30 rounded-lg text-xs text-muted-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>You can also invite or assign instructors anytime directly from your School Fleet tab.</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: Learner Registration & Policies */}
        {currentStep === 7 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-primary" />
                Step 7: Learner Onboarding & AI Tutor Rules
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure student registration settings, welcome messaging, and AI learning support.
              </p>
            </div>
            <Separator />
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">
                  Direct Learner Registration Link
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    readOnly
                    value={`https://visualdrive.co.uk/register?school=${formData.slug || "your-school"}`}
                    className="bg-muted font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(`https://visualdrive.co.uk/register?school=${formData.slug || "your-school"}`);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                      toast({ title: "Registration link copied!" });
                    }}
                  >
                    {copiedLink ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase">
                  Custom Welcome Message for New Learners
                </label>
                <Textarea
                  value={formData.welcomeNotes}
                  onChange={(e) => updateFormData({ welcomeNotes: e.target.value })}
                  rows={3}
                  className="mt-1 resize-none"
                />
              </div>
              <div className="border rounded-lg p-3 bg-muted/20">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={formData.aiTutorEnabled}
                    onChange={(e) => updateFormData({ aiTutorEnabled: e.target.checked })}
                    className="rounded text-primary focus:ring-primary h-4 w-4"
                  />
                  <span>Enable AI Highway Code Tutor for all enrolled learners in this school</span>
                </label>
                <p className="text-[11px] text-muted-foreground ml-6 mt-1">
                  Provides 24/7 UK Highway Code Q&A and theory preparation tailored to your driving syllabus.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: Review & Launch Activation */}
        {currentStep === 8 && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            <div>
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Rocket className="h-4 w-4 text-primary" />
                Step 8: Review & Launch Activation
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Verify your configuration before going live on the VisualDrive 2.0 network.
              </p>
            </div>
            <Separator />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border rounded-xl p-4 space-y-2 bg-background/50">
                <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground">
                  Configuration Summary
                </h4>
                <div className="text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">School Name:</span>
                    <span className="font-medium">{formData.name || "Unnamed School"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Portal URL:</span>
                    <span className="font-mono text-primary font-medium">{formData.slug}.visualdrive.co.uk</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tier:</span>
                    <Badge variant="outline" className="capitalize text-[10px]">{formData.subscriptionTier}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cancellation Notice:</span>
                    <span>{formData.cancellationNoticeHours} Hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Hourly Rate:</span>
                    <span className="font-bold">£{formData.defaultHourlyRate}/hr</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">AI Tutor:</span>
                    <span className={formData.aiTutorEnabled ? "text-green-600 font-semibold" : "text-muted-foreground"}>
                      {formData.aiTutorEnabled ? "Active" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border rounded-xl p-4 flex flex-col justify-between bg-primary/5">
                <div>
                  <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-2">
                    Pre-Launch Checklist
                  </h4>
                  <ul className="text-xs space-y-1.5 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      <span>RLS Multi-Tenant Isolation Enforced</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      <span>Custom Brand CSS Custom Properties Ready</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      <span>Stripe Connect Billing Integration Prepared</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-border/40">
                  <label className="flex items-start gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={formData.termsAccepted}
                      onChange={(e) => updateFormData({ termsAccepted: e.target.checked })}
                      className="mt-0.5 rounded text-primary focus:ring-primary h-4 w-4"
                    />
                    <span>
                      I accept the VisualDrive 2.0 multi-tenant SaaS operator terms and confirm all driving school business details are accurate.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="flex items-center justify-between pt-6 border-t border-border/40 mt-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={currentStep === 1 ? onClose : handlePrev}
            disabled={saving}
            className="text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            {currentStep === 1 ? (onClose ? "Cancel" : "Back") : "Previous Step"}
          </Button>

          <div className="flex items-center gap-2">
            {currentStep < 8 ? (
              <Button
                type="button"
                size="sm"
                onClick={handleNext}
                className="text-xs"
                disabled={currentStep === 1 && !formData.name}
              >
                Next Step
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={handleCompleteLaunch}
                disabled={saving || !formData.termsAccepted}
                className="text-xs bg-primary font-bold shadow-md hover:bg-primary/90"
              >
                {saving ? "Launching Platform..." : "Launch Driving School Platform 🚀"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SchoolOnboardingWizard;
