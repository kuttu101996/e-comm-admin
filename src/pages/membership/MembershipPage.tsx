import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { membershipApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Loader2, Crown } from "lucide-react";
import { useState, useEffect } from "react";
import type { Membership } from "@/types";

const EMPTY: Partial<Membership> & {
  price: string; discount_percentage: string; free_shipping_threshold: string;
} = {
  name: "Gold Membership",
  price: "",
  discount_percentage: "",
  free_shipping_threshold: "",
  is_active: true,
  free_shipping: false,
  early_access: false,
  priority_support: false,
};

export default function MembershipPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);

  const { data, isLoading } = useQuery({
    queryKey: ["membership"],
    queryFn: () => membershipApi.get().then((r) => r.data),
  });

  useEffect(() => {
    if (data?.data) {
      const m = data.data;
      setForm({
        name: m.name ?? "Gold Membership",
        price: String(m.price ?? ""),
        discount_percentage: String(m.discount_percentage ?? ""),
        free_shipping_threshold: String(m.free_shipping_threshold ?? ""),
        is_active: m.is_active ?? true,
        free_shipping: m.free_shipping ?? false,
        early_access: m.early_access ?? false,
        priority_support: m.priority_support ?? false,
      });
    }
  }, [data]);

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const mutation = useMutation({
    mutationFn: () =>
      membershipApi.upsert({
        name: form.name,
        price: Number(form.price),
        discount_percentage: form.discount_percentage ? Number(form.discount_percentage) : undefined,
        free_shipping_threshold: form.free_shipping_threshold ? Number(form.free_shipping_threshold) : undefined,
        is_active: form.is_active,
        free_shipping: form.free_shipping,
        early_access: form.early_access,
        priority_support: form.priority_support,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["membership"] });
      toast({ title: "Membership settings saved" });
    },
    onError: () => toast({ variant: "destructive", title: "Failed to save settings" }),
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
          <Crown className="h-5 w-5 text-amber-600" />
        </div>
        <div>
          <h2 className="font-semibold">Gold Membership</h2>
          <p className="text-sm text-muted-foreground">Configure the premium membership plan for your customers</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Settings</CardTitle>
          <CardDescription>Membership name, price, and status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label>Membership Name</Label>
              <Input value={form.name} onChange={(e) => set("name")(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Monthly Price ($) *</Label>
              <Input type="number" min="0" step="0.01" value={form.price} onChange={(e) => set("price")(e.target.value)} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active")(v)} />
            <Label>Accept new membership signups</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Benefits</CardTitle>
          <CardDescription>Perks included with the membership</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Order Discount (%)</Label>
            <Input type="number" min="0" max="100" step="1" value={form.discount_percentage} onChange={(e) => set("discount_percentage")(e.target.value)} placeholder="e.g. 10 for 10% off every order" />
          </div>

          <div className="flex items-start gap-4 rounded-lg border p-4">
            <Switch checked={form.free_shipping ?? false} onCheckedChange={(v) => set("free_shipping")(v)} />
            <div>
              <p className="text-sm font-medium">Free Shipping</p>
              <p className="text-xs text-muted-foreground">Members get free shipping on all orders</p>
              {form.free_shipping && (
                <div className="mt-3 space-y-2">
                  <Label className="text-xs">Minimum order for free shipping ($)</Label>
                  <Input type="number" min="0" step="0.01" value={form.free_shipping_threshold} onChange={(e) => set("free_shipping_threshold")(e.target.value)} placeholder="Leave blank for always free" className="h-8 text-sm" />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-lg border p-4">
            <Switch checked={form.early_access ?? false} onCheckedChange={(v) => set("early_access")(v)} />
            <div>
              <p className="text-sm font-medium">Early Access</p>
              <p className="text-xs text-muted-foreground">Members see new products before the public</p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-lg border p-4">
            <Switch checked={form.priority_support ?? false} onCheckedChange={(v) => set("priority_support")(v)} />
            <div>
              <p className="text-sm font-medium">Priority Support</p>
              <p className="text-xs text-muted-foreground">Members receive priority customer support</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Membership Settings
      </Button>
    </div>
  );
}
