import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2, MailX } from "lucide-react";

type Status = "loading" | "valid" | "already_unsubscribed" | "invalid" | "success" | "error";

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>("loading");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    const validate = async () => {
      try {
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${token}`;
        const res = await fetch(url, {
          headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        });
        const data = await res.json();
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setStatus("already_unsubscribed");
        } else if (data.valid) {
          setStatus("valid");
        } else {
          setStatus("invalid");
        }
      } catch {
        setStatus("invalid");
      }
    };
    validate();
  }, [token]);

  const handleUnsubscribe = async () => {
    if (!token) return;
    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) throw error;
      setStatus(data?.success ? "success" : "error");
    } catch {
      setStatus("error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center py-20 px-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-8 text-center space-y-4">
            {status === "loading" && (
              <>
                <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                <p className="text-muted-foreground">Validating your request...</p>
              </>
            )}
            {status === "valid" && (
              <>
                <MailX className="h-10 w-10 text-primary mx-auto" />
                <h1 className="text-xl font-bold text-foreground">Unsubscribe from emails</h1>
                <p className="text-muted-foreground text-sm">
                  Click below to stop receiving app emails from Visual Drive.
                </p>
                <Button onClick={handleUnsubscribe} disabled={processing} className="w-full">
                  {processing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Confirm Unsubscribe
                </Button>
              </>
            )}
            {status === "success" && (
              <>
                <CheckCircle className="h-10 w-10 text-green-500 mx-auto" />
                <h1 className="text-xl font-bold text-foreground">You've been unsubscribed</h1>
                <p className="text-muted-foreground text-sm">
                  You won't receive any more app emails from us.
                </p>
              </>
            )}
            {status === "already_unsubscribed" && (
              <>
                <CheckCircle className="h-10 w-10 text-muted-foreground mx-auto" />
                <h1 className="text-xl font-bold text-foreground">Already unsubscribed</h1>
                <p className="text-muted-foreground text-sm">
                  You've already opted out of these emails.
                </p>
              </>
            )}
            {(status === "invalid" || status === "error") && (
              <>
                <XCircle className="h-10 w-10 text-destructive mx-auto" />
                <h1 className="text-xl font-bold text-foreground">
                  {status === "invalid" ? "Invalid link" : "Something went wrong"}
                </h1>
                <p className="text-muted-foreground text-sm">
                  {status === "invalid"
                    ? "This unsubscribe link is invalid or has expired."
                    : "We couldn't process your request. Please try again."}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default Unsubscribe;
