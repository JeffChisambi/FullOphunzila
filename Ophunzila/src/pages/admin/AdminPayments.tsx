import { useState, type ElementType } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, CheckCircle2, Clock, XCircle } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import { getAdminPayments, verifyPayment, AdminPayment } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUS_CONFIG: Record<string, { label: string; icon: ElementType; class: string }> = {
  pending:  { label: "Pending",  icon: Clock,        class: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400" },
  verified: { label: "Verified", icon: CheckCircle2, class: "bg-primary/10 text-primary border-primary/30" },
  failed:   { label: "Failed",   icon: XCircle,      class: "bg-destructive/10 text-destructive border-destructive/30" },
};

export default function AdminPayments() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: getAdminPayments,
  });

  const verifyMut = useMutation({
    mutationFn: verifyPayment,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-payments"] }); toast.success("Payment verified."); },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = statusFilter === "all" ? payments : payments.filter((p: AdminPayment) => p.status === statusFilter);

  return (
    <AdminLayout title="Payments" subtitle="Monitor and verify student payment records">
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground ml-auto">{filtered.length} record{filtered.length !== 1 ? "s" : ""}</p>
        </div>

        {isLoading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-card border border-border rounded-xl animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <CreditCard size={40} className="text-muted-foreground mb-3 opacity-40" />
            <p className="font-heading font-semibold text-foreground">No payment records</p>
            <p className="text-sm text-muted-foreground">Payment transactions will appear here.</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Student</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Plan</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">Amount</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden lg:table-cell">Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((payment: AdminPayment, i: number) => {
                  const cfg = STATUS_CONFIG[payment.status] ?? STATUS_CONFIG.pending;
                  const Icon = cfg.icon;
                  return (
                    <tr key={payment.id} className={`${i < filtered.length - 1 ? "border-b border-border" : ""} hover:bg-muted/30 transition-colors`}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{payment.user_name}</p>
                        <p className="text-xs text-muted-foreground">{payment.user_email}</p>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground capitalize hidden sm:table-cell">{payment.plan}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">MK {Number(payment.amount).toLocaleString()}</td>
                      <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{new Date(payment.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`gap-1 ${cfg.class}`}>
                          <Icon size={11} /> {cfg.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {payment.status === "pending" && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1"
                            onClick={() => verifyMut.mutate(payment.id)}
                            disabled={verifyMut.isPending}>
                            <CheckCircle2 size={12} /> Verify
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
