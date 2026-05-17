import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { promoCodesApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import type { PromoCode, PromoType } from "@/types";

const PROMO_TYPES: PromoType[] = ["percentage", "fixed", "free_shipping", "first_order"];

const EMPTY_FORM = {
  code: "",
  type: "percentage" as PromoType,
  value: "",
  min_order_amount: "",
  max_discount_amount: "",
  usage_limit: "",
  per_user_limit: "",
  expires_at: "",
  is_active: true,
};

export default function PromoCodesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["promo-codes", page],
    queryFn: () => promoCodesApi.list({ page, limit: 20 }).then((r) => r.data),
  });

  const promos: PromoCode[] = data?.data ?? [];
  const totalPages = Math.ceil((data?.total ?? 0) / 20);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setOpen(true); };
  const openEdit = (p: PromoCode) => {
    setEditing(p);
    setForm({
      code: p.code,
      type: p.type,
      value: String(p.value ?? ""),
      min_order_amount: String(p.min_order_amount ?? ""),
      max_discount_amount: String(p.max_discount_amount ?? ""),
      usage_limit: String(p.usage_limit ?? ""),
      per_user_limit: String(p.per_user_limit ?? ""),
      expires_at: p.expires_at ? new Date(p.expires_at).toISOString().slice(0, 10) : "",
      is_active: p.is_active,
    });
    setOpen(true);
  };

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: Partial<PromoCode> = {
        code: form.code.toUpperCase(),
        type: form.type,
        value: form.value ? Number(form.value) : undefined,
        min_order_amount: form.min_order_amount ? Number(form.min_order_amount) : undefined,
        max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : undefined,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : undefined,
        per_user_limit: form.per_user_limit ? Number(form.per_user_limit) : undefined,
        expires_at: form.expires_at || undefined,
        is_active: form.is_active,
      };
      return editing ? promoCodesApi.update(editing._id, payload) : promoCodesApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promo-codes"] });
      toast({ title: editing ? "Promo code updated" : "Promo code created" });
      setOpen(false);
    },
    onError: () => toast({ variant: "destructive", title: "Failed to save promo code" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => promoCodesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["promo-codes"] });
      toast({ title: "Promo code deleted" });
      setDeleteId(null);
    },
    onError: () => toast({ variant: "destructive", title: "Failed to delete" }),
  });

  const typeLabel = (t: PromoType) => ({ percentage: "% Off", fixed: "Fixed $", free_shipping: "Free Ship", first_order: "1st Order" }[t]);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Promo Code
        </Button>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Used / Limit</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : promos.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="font-mono font-medium">{p.code}</TableCell>
                    <TableCell><Badge variant="secondary">{typeLabel(p.type)}</Badge></TableCell>
                    <TableCell>
                      {p.type === "percentage" ? `${p.value}%` : p.type === "fixed" ? formatCurrency(p.value ?? 0) : "—"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {p.usage_count ?? 0} / {p.usage_limit ?? "∞"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "No expiry"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.is_active ? "success" : "secondary"}>
                        {p.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => setDeleteId(p._id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="flex items-center text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Promo Code" : "New Promo Code"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label>Code *</Label>
              <Input value={form.code} onChange={(e) => set("code")(e.target.value.toUpperCase())} placeholder="SUMMER20" className="font-mono uppercase" />
            </div>
            <div className="space-y-2">
              <Label>Type *</Label>
              <Select value={form.type} onValueChange={(v) => set("type")(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROMO_TYPES.map((t) => <SelectItem key={t} value={t}>{typeLabel(t)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {(form.type === "percentage" || form.type === "fixed") && (
              <div className="space-y-2">
                <Label>Value {form.type === "percentage" ? "(%)" : "($)"} *</Label>
                <Input type="number" min="0" value={form.value} onChange={(e) => set("value")(e.target.value)} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Min Order Amount</Label>
              <Input type="number" min="0" value={form.min_order_amount} onChange={(e) => set("min_order_amount")(e.target.value)} />
            </div>
            {form.type === "percentage" && (
              <div className="space-y-2">
                <Label>Max Discount Cap</Label>
                <Input type="number" min="0" value={form.max_discount_amount} onChange={(e) => set("max_discount_amount")(e.target.value)} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Total Usage Limit</Label>
              <Input type="number" min="1" value={form.usage_limit} onChange={(e) => set("usage_limit")(e.target.value)} placeholder="Unlimited" />
            </div>
            <div className="space-y-2">
              <Label>Per User Limit</Label>
              <Input type="number" min="1" value={form.per_user_limit} onChange={(e) => set("per_user_limit")(e.target.value)} placeholder="Unlimited" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Expires At</Label>
              <Input type="date" value={form.expires_at} onChange={(e) => set("expires_at")(e.target.value)} />
            </div>
            <div className="col-span-2 flex items-center gap-3">
              <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active")(v)} />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !form.code.trim()}>
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Promo Code</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will permanently delete the promo code.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
