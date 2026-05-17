import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { deliveryApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import type { DeliveryCharge } from "@/types";

const EMPTY_FORM = {
  country: "",
  country_code: "",
  flat_rate: "",
  free_shipping_above: "",
  is_active: true,
};

export default function DeliveryPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryCharge | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ["delivery"],
    queryFn: () => deliveryApi.list().then((r) => r.data),
  });

  const charges: DeliveryCharge[] = data?.data ?? [];

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setOpen(true); };
  const openEdit = (d: DeliveryCharge) => {
    setEditing(d);
    setForm({
      country: d.country,
      country_code: d.country_code ?? "",
      flat_rate: String(d.flat_rate ?? ""),
      free_shipping_above: String(d.free_shipping_above ?? ""),
      is_active: d.is_active,
    });
    setOpen(true);
  };

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: Partial<DeliveryCharge> = {
        country: form.country,
        country_code: form.country_code || undefined,
        flat_rate: form.flat_rate ? Number(form.flat_rate) : 0,
        free_shipping_above: form.free_shipping_above ? Number(form.free_shipping_above) : undefined,
        is_active: form.is_active,
      };
      return editing ? deliveryApi.update(editing._id, payload) : deliveryApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery"] });
      toast({ title: editing ? "Delivery charge updated" : "Delivery charge created" });
      setOpen(false);
    },
    onError: () => toast({ variant: "destructive", title: "Failed to save" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deliveryApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delivery"] });
      toast({ title: "Delivery charge deleted" });
      setDeleteId(null);
    },
    onError: () => toast({ variant: "destructive", title: "Failed to delete" }),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Set flat delivery rates per country. Free shipping threshold overrides the flat rate.</p>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Country
        </Button>
      </div>

      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Country</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Flat Rate</TableHead>
              <TableHead>Free Shipping Above</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : charges.map((d) => (
                  <TableRow key={d._id}>
                    <TableCell className="font-medium">{d.country}</TableCell>
                    <TableCell className="font-mono text-sm">{d.country_code ?? "—"}</TableCell>
                    <TableCell>{formatCurrency(d.flat_rate ?? 0)}</TableCell>
                    <TableCell>
                      {d.free_shipping_above ? formatCurrency(d.free_shipping_above) : <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={d.is_active ? "success" : "secondary"}>{d.is_active ? "Active" : "Inactive"}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(d)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => setDeleteId(d._id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Delivery Charge" : "New Delivery Charge"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label>Country Name *</Label>
              <Input value={form.country} onChange={(e) => set("country")(e.target.value)} placeholder="United Arab Emirates" />
            </div>
            <div className="space-y-2">
              <Label>Country Code</Label>
              <Input value={form.country_code} onChange={(e) => set("country_code")(e.target.value.toUpperCase())} placeholder="AE" maxLength={3} />
            </div>
            <div className="space-y-2">
              <Label>Flat Rate ($) *</Label>
              <Input type="number" min="0" step="0.01" value={form.flat_rate} onChange={(e) => set("flat_rate")(e.target.value)} placeholder="9.99" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Free Shipping Above ($)</Label>
              <Input type="number" min="0" step="0.01" value={form.free_shipping_above} onChange={(e) => set("free_shipping_above")(e.target.value)} placeholder="Leave blank to never offer free shipping" />
            </div>
            <div className="col-span-2 flex items-center gap-3">
              <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active")(v)} />
              <Label>Active (available for checkout)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !form.country.trim()}>
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete Delivery Charge</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Customers in this country won't have delivery options at checkout.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
