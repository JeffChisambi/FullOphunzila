import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Send } from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "@/components/admin/AdminLayout";
import { getAdminNotifications, createAdminNotification, AdminNotification } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminNotifications() {
  const qc = useQueryClient();
  const [title,   setTitle]   = useState("");
  const [message, setMessage] = useState("");
  const [target,  setTarget]  = useState("all");

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: getAdminNotifications,
  });

  const sendMut = useMutation({
    mutationFn: () => createAdminNotification({ title: title.trim(), message: message.trim(), target }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-notifications"] });
      toast.success("Notification sent successfully.");
      setTitle(""); setMessage(""); setTarget("all");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminLayout title="Notifications" subtitle="Send announcements and updates to students">
      <div className="p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Compose */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <Send size={16} className="text-primary" /> Compose Notification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input placeholder="e.g. Exam Reminder" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Message</Label>
                <Textarea placeholder="Write your message here…" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Target Audience</Label>
                <Select value={target} onValueChange={setTarget}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Students</SelectItem>
                    <SelectItem value="free">Free Plan Students</SelectItem>
                    <SelectItem value="paid">Paid Plan Students</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full gap-2"
                onClick={() => sendMut.mutate()}
                disabled={!title.trim() || !message.trim() || sendMut.isPending}
              >
                <Send size={15} />
                {sendMut.isPending ? "Sending…" : "Send Notification"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* History */}
        <div className="lg:col-span-3 space-y-3">
          <h2 className="font-heading font-semibold text-foreground">Sent Notifications</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-card border border-border rounded-xl animate-pulse" />)}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center bg-card border border-border rounded-xl">
              <Bell size={36} className="text-muted-foreground mb-3 opacity-40" />
              <p className="font-heading font-semibold text-foreground">No notifications sent</p>
              <p className="text-sm text-muted-foreground">Compose and send your first notification.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n: AdminNotification) => (
                <div key={n.id} className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                      <Bell size={14} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-heading font-semibold text-foreground text-sm">{n.title}</p>
                        <span className="text-xs text-muted-foreground shrink-0">{new Date(n.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{n.message}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs bg-muted text-muted-foreground rounded-md px-2 py-0.5 capitalize">
                          → {n.target === "all" ? "All Students" : `${n.target} plan`}
                        </span>
                        {n.created_by_name && (
                          <span className="text-xs text-muted-foreground">by {n.created_by_name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
