import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi, categoriesApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import type { Category, Product } from "@/types";

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id;

  const [form, setForm] = useState({
    product_name: "",
    product_description: "",
    short_description: "",
    selling_price: "",
    original_price: "",
    stock_quantity: "",
    category_id: "",
    is_active: true,
  });

  const { data: product } = useQuery({
    queryKey: ["product", id],
    queryFn: () => productsApi.get(id!).then((r) => r.data),
    enabled: isEdit,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoriesApi.list().then((r) => r.data),
  });

  const categories: Category[] = categoriesData?.data ?? [];

  useEffect(() => {
    if (product?.data) {
      const p = product.data as Product;
      setForm({
        product_name: p.product_name ?? "",
        product_description: p.product_description ?? "",
        short_description: p.short_description ?? "",
        selling_price: String(p.price?.selling_price ?? ""),
        original_price: String(p.price?.buying_price ?? ""),
        stock_quantity: String(p.stock_quantity ?? ""),
        category_id: (p.category_id as { _id?: string })?._id ?? String(p.category_id ?? ""),
        is_active: p.is_active ?? true,
      });
    }
  }, [product]);

  const mutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      isEdit ? productsApi.update(id!, payload) : productsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast({ title: `Product ${isEdit ? "updated" : "created"} successfully` });
      navigate("/products");
    },
    onError: () => toast({ variant: "destructive", title: `Failed to ${isEdit ? "update" : "create"} product` }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sellingPrice = Number(form.selling_price) || 0;
    mutation.mutate({
      product_name: form.product_name,
      product_description: form.product_description,
      short_description: form.short_description,
      category_id: form.category_id,
      stock_quantity: Number(form.stock_quantity) || 0,
      is_active: form.is_active,
      price: {
        selling_price: sellingPrice,
        current_price: sellingPrice,
        discounted_price: sellingPrice,
        buying_price: Number(form.original_price) || 0,
      },
    });
  };

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className="max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => navigate("/products")} className="-ml-2">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="product_name">Product Name *</Label>
                <Input id="product_name" value={form.product_name} onChange={(e) => set("product_name")(e.target.value)} required />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="short_description">Short Description</Label>
                <Input id="short_description" value={form.short_description} onChange={(e) => set("short_description")(e.target.value)} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="product_description">Full Description</Label>
                <Textarea id="product_description" value={form.product_description} onChange={(e) => set("product_description")(e.target.value)} rows={4} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Pricing & Inventory</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="selling_price">Selling Price *</Label>
                <Input id="selling_price" type="number" step="0.01" min="0" value={form.selling_price} onChange={(e) => set("selling_price")(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="original_price">Cost / Buying Price</Label>
                <Input id="original_price" type="number" step="0.01" min="0" value={form.original_price} onChange={(e) => set("original_price")(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock_quantity">Stock Quantity</Label>
                <Input id="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={(e) => set("stock_quantity")(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Category & Status</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={form.category_id} onValueChange={set("category_id")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat._id} value={cat._id}>
                      {cat.name?.en ?? cat._id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.is_active} onCheckedChange={(v) => set("is_active")(v)} />
              <Label>Active (visible on storefront)</Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Update Product" : "Create Product"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate("/products")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
