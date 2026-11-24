import { LazyMotion, domAnimation, m } from "framer-motion";
import { useSEO } from "@/hooks/useSEO";
import { Smartphone, Apple, Download, Share, PlusSquare, MoreVertical, ArrowDownToLine, Zap, WifiOff, Bell, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHero from "@/components/PageHero";
import SectionShell from "@/components/section/SectionShell";
import BentoTile from "@/components/section/BentoTile";
import SectionHeader from "@/components/redesign/SectionHeader";
import phoneImg from "@/assets/download-phone.jpg";

const iosSteps = [
  { num: "1", title: "Open Visual Drive in Safari", desc: "Visit visualdrive.co.uk in Safari on your iPhone or iPad. Other browsers won't show the install option.", icon: Smartphone },
  { num: "2", title: "Tap the Share button", desc: "Tap the Share icon (square with an arrow pointing up) at the bottom of the Safari toolbar.", icon: Share },
  { num: "3", title: 'Tap "Add to Home Screen"', desc: "Scroll through the share sheet options and tap 'Add to Home Screen'.", icon: PlusSquare },
  { num: "4", title: "Confirm and tap Add", desc: "Customise the name if you like, then tap 'Add' in the top right. The app icon appears on your home screen.", icon: Download },
];

const androidSteps = [
  { num: "1", title: "Open Visual Drive in Chrome", desc: "Visit visualdrive.co.uk using Google Chrome on your Android device.", icon: Smartphone },
  { num: "2", title: "Tap the three-dot menu", desc: "Tap the ⋮ menu icon in the top-right corner of Chrome.", icon: MoreVertical },
  { num: "3", title: 'Tap "Install app"', desc: "Look for 'Install app' or 'Add to Home screen'. Many devices also show an install banner automatically.", icon: ArrowDownToLine },
  { num: "4", title: "Confirm installation", desc: "Tap 'Add' or 'Install'. Visual Drive is added to your home screen and app drawer.", icon: Download },
];

const perks = [
  { icon: Zap, title: "Instant launch", desc: "Opens from your home screen in under a second — no browser bars in the way." },
  { icon: WifiOff, title: "Works offline", desc: "Saved instructors, theory questions and progress are available without signal." },
  { icon: Bell, title: "Lesson reminders", desc: "Get push notifications for upcoming lessons, test slots and messages." },
];

const StepRow = ({ steps }: { steps: typeof iosSteps }) => (
  <div className="space-y-0">
    {steps.map((step, i) => (
      <m.div key={step.num} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.4 }} className="flex gap-5 group">
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-[hsl(220_90%_28%)] text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0 ring-1 ring-inset ring-white/10 shadow-lg shadow-primary/20">{step.num}</div>
          {i < steps.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-primary/40 to-transparent my-2" />}
        </div>
        <div className="pb-10">
          <div className="flex items-center gap-2 mb-1.5">
            <step.icon className="h-4 w-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground tracking-[-0.01em]">{step.title}</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
        </div>
      </m.div>
    ))}
  </div>
);

const DownloadApp = () => {
  useSEO({
    title: "Download the Visual Drive App",
    description: "Install Visual Drive on your phone for quick access to instructor search, bookings, and theory practice. Works on iOS and Android.",
    path: "/download",
    breadcrumbs: [{ name: "Download", path: "/download" }],
    ogImage: "https://visualdrive.co.uk/og/og-download.jpg",
  });

  return (
    <LazyMotion features={domAnimation}>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <PageHero
            eyebrow="Get the app"
            eyebrowIcon={Download}
            title={<>The Visual Drive app, <span className="italic font-medium text-accent">always in your pocket</span></>}
            subtitle="Install Visual Drive on your phone in two taps — no app store, no downloads, just instant access. Works on every modern iPhone and Android."
          />

          {/* Visual + perks split */}
          <SectionShell>
            <SectionHeader label="Why install" title="A native-feeling app," titleAccent="without the app store" description="Visual Drive is a Progressive Web App — installs in seconds, updates automatically, and uses less than 2 MB of storage." />
            <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <m.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
                <div className="absolute -inset-6 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-[3rem] blur-2xl" />
                <div className="relative rounded-3xl overflow-hidden border border-border/70 shadow-[0_30px_80px_-40px_hsl(var(--primary)/0.4)]">
                  <img src={phoneImg} alt="Visual Drive app on iPhone" width={1024} height={1280} loading="lazy" className="w-full h-[460px] sm:h-[560px] object-cover" />
                </div>
                <div className="absolute -bottom-4 -right-4 bg-background border border-border rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Install size</p>
                    <p className="text-sm font-bold text-foreground">Under 2 MB</p>
                  </div>
                </div>
              </m.div>

              <div className="space-y-4">
                {perks.map((p, i) => (
                  <BentoTile key={p.title} index={i} total={perks.length} className="!p-5 !flex-row !items-start gap-4">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary to-[hsl(220_90%_28%)] text-white flex items-center justify-center ring-1 ring-inset ring-white/10 shrink-0">
                      <p.icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="font-display font-semibold text-sm text-foreground tracking-[-0.01em]">{p.title}</p>
                      <p className="text-xs text-muted-foreground leading-relaxed mt-1">{p.desc}</p>
                    </div>
                  </BentoTile>
                ))}
              </div>
            </div>
          </SectionShell>

          {/* Install Steps */}
          <SectionShell variant="muted">
            <SectionHeader label="Install guide" title="Two taps" titleAccent="to install" description="Pick your device below and follow the four short steps." />
            <div className="max-w-3xl mx-auto">
              <Tabs defaultValue="ios" className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-12 rounded-full bg-background border border-border p-1 mb-10">
                  <TabsTrigger value="ios" className="rounded-full text-sm font-semibold data-[state=active]:bg-foreground data-[state=active]:text-background h-10 gap-2">
                    <Apple className="h-4 w-4" /> iPhone / iPad
                  </TabsTrigger>
                  <TabsTrigger value="android" className="rounded-full text-sm font-semibold data-[state=active]:bg-foreground data-[state=active]:text-background h-10 gap-2">
                    <Smartphone className="h-4 w-4" /> Android
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="ios"><StepRow steps={iosSteps} /></TabsContent>
                <TabsContent value="android"><StepRow steps={androidSteps} /></TabsContent>
              </Tabs>
            </div>
          </SectionShell>
        </main>
        <Footer />
      </div>
    </LazyMotion>
  );
};

export default DownloadApp;
