import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  PoundSterling, Car, Fuel, Receipt, TrendingUp, TrendingDown,
  Plus, Trash2, Edit2, Calendar, MapPin, FileText, Download,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, subMonths } from "date-fns";

interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  expense_date: string;
  receipt_url: string | null;
  created_at: string;
}

interface MileageEntry {
  id: string;
  trip_date: string;
  start_location: string | null;
  end_location: string | null;
  miles: number;
  purpose: string;
  notes: string | null;
  created_at: string;
}

const EXPENSE_CATEGORIES = [
  { value: "fuel", label: "Fuel", icon: Fuel },
  { value: "insurance", label: "Insurance", icon: FileText },
  { value: "maintenance", label: "Car Maintenance", icon: Car },
  { value: "car_wash", label: "Car Wash", icon: Car },
  { value: "phone", label: "Phone Bill", icon: Receipt },
  { value: "advertising", label: "Advertising", icon: TrendingUp },
  { value: "training", label: "Training / CPD", icon: FileText },
  { value: "equipment", label: "Equipment", icon: Receipt },
  { value: "office", label: "Office / Admin", icon: FileText },
  { value: "other", label: "Other", icon: Receipt },
];

const HMRC_MILEAGE_RATE = 0.45; // 45p per mile for first 10,000

type Tab = "overview" | "expenses" | "mileage" | "tax";
type Period = "this_month" | "last_month" | "this_year" | "all";

const FinancialTracker = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [period, setPeriod] = useState<Period>("this_month");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mileage, setMileage] = useState<MileageEntry[]>([]);
  const [bookingIncome, setBookingIncome] = useState<{ total: number; count: number }>({ total: 0, count: 0 });
  const [loading, setLoading] = useState(true);

  // Expense form
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [expenseForm, setExpenseForm] = useState({
    category: "fuel",
    amount: "",
    description: "",
    expense_date: format(new Date(), "yyyy-MM-dd"),
  });

  // Mileage form
  const [mileageDialogOpen, setMileageDialogOpen] = useState(false);
  const [editingMileage, setEditingMileage] = useState<MileageEntry | null>(null);
  const [mileageForm, setMileageForm] = useState({
    trip_date: format(new Date(), "yyyy-MM-dd"),
    start_location: "",
    end_location: "",
    miles: "",
    purpose: "business",
    notes: "",
  });

  const dateRange = useMemo(() => {
    const now = new Date();
    switch (period) {
      case "this_month": return { start: startOfMonth(now), end: endOfMonth(now) };
      case "last_month": return { start: startOfMonth(subMonths(now, 1)), end: endOfMonth(subMonths(now, 1)) };
      case "this_year": return { start: startOfYear(now), end: endOfYear(now) };
      case "all": return { start: new Date("2020-01-01"), end: new Date("2099-12-31") };
    }
  }, [period]);

  useEffect(() => {
    if (user) fetchAll();
  }, [user, period]);

  const fetchAll = async () => {
    if (!user) return;
    setLoading(true);
    const startStr = format(dateRange.start, "yyyy-MM-dd");
    const endStr = format(dateRange.end, "yyyy-MM-dd");

    const [expRes, milRes, incRes] = await Promise.all([
      supabase
        .from("instructor_expenses")
        .select("*")
        .eq("instructor_id", user.id)
        .gte("expense_date", startStr)
        .lte("expense_date", endStr)
        .order("expense_date", { ascending: false }),
      supabase
        .from("instructor_mileage")
        .select("*")
        .eq("instructor_id", user.id)
        .gte("trip_date", startStr)
        .lte("trip_date", endStr)
        .order("trip_date", { ascending: false }),
      supabase
        .from("bookings")
        .select("price")
        .eq("instructor_id", user.id)
        .eq("status", "completed")
        .gte("booking_date", startStr)
        .lte("booking_date", endStr),
    ]);

    setExpenses((expRes.data as Expense[]) || []);
    setMileage((milRes.data as MileageEntry[]) || []);
    const incomeData = incRes.data || [];
    setBookingIncome({
      total: incomeData.reduce((sum, b) => sum + Number(b.price), 0),
      count: incomeData.length,
    });
    setLoading(false);
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalBusinessMiles = mileage.filter(m => m.purpose === "business").reduce((sum, m) => sum + Number(m.miles), 0);
  const totalPersonalMiles = mileage.filter(m => m.purpose === "personal").reduce((sum, m) => sum + Number(m.miles), 0);
  const mileageAllowance = totalBusinessMiles * HMRC_MILEAGE_RATE;
  const netProfit = bookingIncome.total - totalExpenses;
  const taxableIncome = Math.max(0, bookingIncome.total - totalExpenses - mileageAllowance);

  // Expense CRUD
  const handleSaveExpense = async () => {
    if (!user || !expenseForm.amount) return;
    const payload = {
      instructor_id: user.id,
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount),
      description: expenseForm.description || null,
      expense_date: expenseForm.expense_date,
    };

    if (editingExpense) {
      const { error } = await supabase.from("instructor_expenses").update(payload).eq("id", editingExpense.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Expense updated" });
    } else {
      const { error } = await supabase.from("instructor_expenses").insert(payload);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Expense added" });
    }
    setExpenseDialogOpen(false);
    setEditingExpense(null);
    setExpenseForm({ category: "fuel", amount: "", description: "", expense_date: format(new Date(), "yyyy-MM-dd") });
    fetchAll();
  };

  const handleDeleteExpense = async (id: string) => {
    const { error } = await supabase.from("instructor_expenses").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Expense deleted" });
    fetchAll();
  };

  // Mileage CRUD
  const handleSaveMileage = async () => {
    if (!user || !mileageForm.miles) return;
    const payload = {
      instructor_id: user.id,
      trip_date: mileageForm.trip_date,
      start_location: mileageForm.start_location || null,
      end_location: mileageForm.end_location || null,
      miles: parseFloat(mileageForm.miles),
      purpose: mileageForm.purpose,
      notes: mileageForm.notes || null,
    };

    if (editingMileage) {
      const { error } = await supabase.from("instructor_mileage").update(payload).eq("id", editingMileage.id);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Mileage updated" });
    } else {
      const { error } = await supabase.from("instructor_mileage").insert(payload);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Mileage logged" });
    }
    setMileageDialogOpen(false);
    setEditingMileage(null);
    setMileageForm({ trip_date: format(new Date(), "yyyy-MM-dd"), start_location: "", end_location: "", miles: "", purpose: "business", notes: "" });
    fetchAll();
  };

  const handleDeleteMileage = async (id: string) => {
    const { error } = await supabase.from("instructor_mileage").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Mileage entry deleted" });
    fetchAll();
  };

  const openEditExpense = (e: Expense) => {
    setEditingExpense(e);
    setExpenseForm({
      category: e.category,
      amount: String(e.amount),
      description: e.description || "",
      expense_date: e.expense_date,
    });
    setExpenseDialogOpen(true);
  };

  const openEditMileage = (m: MileageEntry) => {
    setEditingMileage(m);
    setMileageForm({
      trip_date: m.trip_date,
      start_location: m.start_location || "",
      end_location: m.end_location || "",
      miles: String(m.miles),
      purpose: m.purpose,
      notes: m.notes || "",
    });
    setMileageDialogOpen(true);
  };

  const expensesByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + Number(e.amount);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const getCategoryLabel = (val: string) => EXPENSE_CATEGORIES.find(c => c.value === val)?.label || val;

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "expenses", label: "Expenses" },
    { key: "mileage", label: "Mileage" },
    { key: "tax", label: "Tax Summary" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold flex items-center gap-2">
            <PoundSterling className="h-5 w-5 text-primary" /> Financial Tracker
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Track income, expenses & mileage for Making Tax Digital</p>
        </div>
        <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
          <SelectTrigger className="w-[160px] h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="this_month">This Month</SelectItem>
            <SelectItem value="last_month">Last Month</SelectItem>
            <SelectItem value="this_year">This Year</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 bg-secondary/50 rounded-xl p-1">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-all ${
              tab === t.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card className="border-border/50">
              <CardContent className="p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Income</p>
                <p className="text-xl font-bold text-primary mt-1">£{bookingIncome.total.toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">{bookingIncome.count} lessons</p>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Expenses</p>
                <p className="text-xl font-bold text-destructive mt-1">£{totalExpenses.toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">{expenses.length} entries</p>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Net Profit</p>
                <p className={`text-xl font-bold mt-1 ${netProfit >= 0 ? "text-primary" : "text-destructive"}`}>
                  £{netProfit.toFixed(2)}
                </p>
                <p className="text-[10px] text-muted-foreground">{netProfit >= 0 ? "Profit" : "Loss"}</p>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-4">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Business Miles</p>
                <p className="text-xl font-bold text-foreground mt-1">{totalBusinessMiles.toFixed(1)}</p>
                <p className="text-[10px] text-muted-foreground">£{mileageAllowance.toFixed(2)} allowance</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick actions */}
          <div className="flex gap-2">
            <Button size="sm" className="h-8 text-xs" onClick={() => { setEditingExpense(null); setExpenseForm({ category: "fuel", amount: "", description: "", expense_date: format(new Date(), "yyyy-MM-dd") }); setExpenseDialogOpen(true); }}>
              <Plus className="h-3 w-3 mr-1" /> Add Expense
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => { setEditingMileage(null); setMileageForm({ trip_date: format(new Date(), "yyyy-MM-dd"), start_location: "", end_location: "", miles: "", purpose: "business", notes: "" }); setMileageDialogOpen(true); }}>
              <Car className="h-3 w-3 mr-1" /> Log Mileage
            </Button>
          </div>

          {/* Expense breakdown */}
          {expensesByCategory.length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {expensesByCategory.map(([cat, amount]) => (
                  <div key={cat} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{getCategoryLabel(cat)}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary/60 rounded-full"
                          style={{ width: `${Math.min(100, (amount / totalExpenses) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-16 text-right">£{amount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recent entries */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Recent Expenses
                  <button onClick={() => setTab("expenses")} className="text-[10px] text-primary font-normal">View all →</button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {expenses.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No expenses recorded</p>
                ) : expenses.slice(0, 5).map(e => (
                  <div key={e.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-secondary/30">
                    <div>
                      <p className="text-xs font-medium">{getCategoryLabel(e.category)}</p>
                      <p className="text-[10px] text-muted-foreground">{format(new Date(e.expense_date), "dd MMM yyyy")}</p>
                    </div>
                    <span className="text-xs font-bold text-destructive">-£{Number(e.amount).toFixed(2)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center justify-between">
                  Recent Mileage
                  <button onClick={() => setTab("mileage")} className="text-[10px] text-primary font-normal">View all →</button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {mileage.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No mileage recorded</p>
                ) : mileage.slice(0, 5).map(m => (
                  <div key={m.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-secondary/30">
                    <div>
                      <p className="text-xs font-medium">{m.start_location || "Trip"} → {m.end_location || ""}</p>
                      <p className="text-[10px] text-muted-foreground">{format(new Date(m.trip_date), "dd MMM yyyy")} · {m.purpose}</p>
                    </div>
                    <span className="text-xs font-bold">{Number(m.miles).toFixed(1)} mi</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* EXPENSES TAB */}
      {tab === "expenses" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold">All Expenses</h3>
            <Button size="sm" className="h-8 text-xs" onClick={() => { setEditingExpense(null); setExpenseForm({ category: "fuel", amount: "", description: "", expense_date: format(new Date(), "yyyy-MM-dd") }); setExpenseDialogOpen(true); }}>
              <Plus className="h-3 w-3 mr-1" /> Add Expense
            </Button>
          </div>
          {expenses.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center">
                <Receipt className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No expenses for this period</p>
                <Button size="sm" className="mt-3 h-8 text-xs" onClick={() => setExpenseDialogOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" /> Add your first expense
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {expenses.map(e => (
                <Card key={e.id} className="border-border/50 hover:shadow-sm transition-shadow">
                  <CardContent className="py-3 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                        <Receipt className="h-4 w-4 text-destructive" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{getCategoryLabel(e.category)}</p>
                        <p className="text-[10px] text-muted-foreground">{format(new Date(e.expense_date), "dd MMM yyyy")}{e.description ? ` · ${e.description}` : ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-destructive">-£{Number(e.amount).toFixed(2)}</span>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEditExpense(e)}>
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDeleteExpense(e.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Separator />
              <div className="flex justify-between px-4 py-2">
                <span className="text-sm font-semibold">Total</span>
                <span className="text-sm font-bold text-destructive">-£{totalExpenses.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MILEAGE TAB */}
      {tab === "mileage" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold">Mileage Log</h3>
            <Button size="sm" className="h-8 text-xs" onClick={() => { setEditingMileage(null); setMileageForm({ trip_date: format(new Date(), "yyyy-MM-dd"), start_location: "", end_location: "", miles: "", purpose: "business", notes: "" }); setMileageDialogOpen(true); }}>
              <Plus className="h-3 w-3 mr-1" /> Log Trip
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Card className="border-border/50"><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Business</p>
              <p className="text-lg font-bold">{totalBusinessMiles.toFixed(1)} mi</p>
            </CardContent></Card>
            <Card className="border-border/50"><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Personal</p>
              <p className="text-lg font-bold">{totalPersonalMiles.toFixed(1)} mi</p>
            </CardContent></Card>
            <Card className="border-border/50"><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground">HMRC Allowance</p>
              <p className="text-lg font-bold text-primary">£{mileageAllowance.toFixed(2)}</p>
            </CardContent></Card>
          </div>

          {mileage.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center">
                <Car className="h-10 w-10 text-muted-foreground/25 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No mileage recorded</p>
                <Button size="sm" className="mt-3 h-8 text-xs" onClick={() => setMileageDialogOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" /> Log your first trip
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {mileage.map(m => (
                <Card key={m.id} className="border-border/50 hover:shadow-sm transition-shadow">
                  <CardContent className="py-3 px-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${m.purpose === "business" ? "bg-primary/10" : "bg-secondary"}`}>
                        <Car className={`h-4 w-4 ${m.purpose === "business" ? "text-primary" : "text-muted-foreground"}`} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {m.start_location && m.end_location ? `${m.start_location} → ${m.end_location}` : "Trip"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {format(new Date(m.trip_date), "dd MMM yyyy")} ·{" "}
                          <Badge variant="secondary" className="text-[9px] px-1 py-0">{m.purpose}</Badge>
                          {m.notes ? ` · ${m.notes}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{Number(m.miles).toFixed(1)} mi</span>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => openEditMileage(m)}>
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => handleDeleteMileage(m.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAX SUMMARY TAB */}
      {tab === "tax" && (
        <div className="space-y-4">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Tax Summary — Making Tax Digital
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-[10px] text-muted-foreground">This is an estimate. Always consult an accountant for official tax returns.</p>
              <Separator />
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Gross Income (completed lessons)</span>
                  <span className="font-bold text-primary">£{bookingIncome.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Total Expenses</span>
                  <span className="font-bold text-destructive">-£{totalExpenses.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Mileage Allowance ({totalBusinessMiles.toFixed(0)} mi × 45p)</span>
                  <span className="font-bold text-destructive">-£{mileageAllowance.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm font-bold">
                  <span>Estimated Taxable Profit</span>
                  <span className={taxableIncome > 0 ? "text-foreground" : "text-primary"}>£{taxableIncome.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-background border border-border/50">
                <p className="text-xs font-semibold mb-1">Estimated Tax (Self-Employed)</p>
                <div className="space-y-1 text-xs text-muted-foreground">
                  {taxableIncome <= 12570 ? (
                    <p>Within Personal Allowance (£12,570) — <span className="font-bold text-primary">£0 tax</span></p>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span>Income Tax (20% basic rate)</span>
                        <span className="font-medium">~£{((Math.min(taxableIncome, 50270) - 12570) * 0.20).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Class 4 NI (6% on £12,570–£50,270)</span>
                        <span className="font-medium">~£{((Math.min(taxableIncome, 50270) - 12570) * 0.06).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Class 2 NI (£3.45/week)</span>
                        <span className="font-medium">~£179.40</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">
                <strong>HMRC Mileage Rate:</strong> 45p per mile for the first 10,000 business miles, then 25p per mile. You can claim this <em>instead of</em> actual fuel costs — not both.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* EXPENSE DIALOG */}
      <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingExpense ? "Edit Expense" : "Add Expense"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <Select value={expenseForm.category} onValueChange={v => setExpenseForm(f => ({ ...f, category: v }))}>
                <SelectTrigger className="h-9 text-sm mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map(c => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Amount (£)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={expenseForm.amount}
                onChange={e => setExpenseForm(f => ({ ...f, amount: e.target.value }))}
                className="h-9 text-sm mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <Input
                type="date"
                value={expenseForm.expense_date}
                onChange={e => setExpenseForm(f => ({ ...f, expense_date: e.target.value }))}
                className="h-9 text-sm mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Description (optional)</label>
              <Input
                placeholder="e.g. BP Garage - 40L diesel"
                value={expenseForm.description}
                onChange={e => setExpenseForm(f => ({ ...f, description: e.target.value }))}
                className="h-9 text-sm mt-1"
              />
            </div>
            <Button className="w-full h-9 text-sm" onClick={handleSaveExpense}>
              {editingExpense ? "Update Expense" : "Add Expense"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* MILEAGE DIALOG */}
      <Dialog open={mileageDialogOpen} onOpenChange={setMileageDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingMileage ? "Edit Trip" : "Log Trip"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <Input
                type="date"
                value={mileageForm.trip_date}
                onChange={e => setMileageForm(f => ({ ...f, trip_date: e.target.value }))}
                className="h-9 text-sm mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">From</label>
                <Input
                  placeholder="Start location"
                  value={mileageForm.start_location}
                  onChange={e => setMileageForm(f => ({ ...f, start_location: e.target.value }))}
                  className="h-9 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">To</label>
                <Input
                  placeholder="End location"
                  value={mileageForm.end_location}
                  onChange={e => setMileageForm(f => ({ ...f, end_location: e.target.value }))}
                  className="h-9 text-sm mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Miles</label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  placeholder="0.0"
                  value={mileageForm.miles}
                  onChange={e => setMileageForm(f => ({ ...f, miles: e.target.value }))}
                  className="h-9 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Purpose</label>
                <Select value={mileageForm.purpose} onValueChange={v => setMileageForm(f => ({ ...f, purpose: v }))}>
                  <SelectTrigger className="h-9 text-sm mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
              <Input
                placeholder="e.g. Pickup from train station"
                value={mileageForm.notes}
                onChange={e => setMileageForm(f => ({ ...f, notes: e.target.value }))}
                className="h-9 text-sm mt-1"
              />
            </div>
            <Button className="w-full h-9 text-sm" onClick={handleSaveMileage}>
              {editingMileage ? "Update Trip" : "Log Trip"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FinancialTracker;
