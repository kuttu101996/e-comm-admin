import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { homepageApi } from "@/api/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";

interface Banner {
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image_url: string;
  is_active: boolean;
}

const EMPTY_BANNER: Banner = { title: "", subtitle: "", cta_text: "", cta_link: "", image_url: "", is_active: true };

export default function HomepagePage() {
  const queryClient = useQueryClient();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [featuredIds, setFeaturedIds] = useState("");
  const [popularIds, setPopularIds] = useState("");
  const [dealsIds, setDealsIds] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["homepage"],
    queryFn: () => homepageApi.get().then((r) => r.data),
  });

  useEffect(() => {
    if (data?.data) {
      const h = data.data;
      setBanners(h.hero_banners ?? []);
      setFeaturedIds((h.featured_product_ids ?? []).join(", "));
      setPopularIds((h.popular_product_ids ?? []).join(", "));
      setDealsIds((h.deals_of_the_day ?? []).join(", "));
    }
  }, [data]);

  const parseIds = (str: string) => str.split(",").map((s) => s.trim()).filter(Boolean);

  const mutation = useMutation({
    mutationFn: () =>
      homepageApi.upsert({
        hero_banners: banners,
        featured_product_ids: parseIds(featuredIds),
        popular_product_ids: parseIds(popularIds),
        deals_of_the_day: parseIds(dealsIds),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["homepage"] });
      toast({ title: "Homepage saved" });
    },
    onError: () => toast({ variant: "destructive", title: "Failed to save homepage" }),
  });

  const updateBanner = (index: number, field: keyof Banner, value: string | boolean) => {
    setBanners((prev) => prev.map((b, i) => (i === index ? { ...b, [field]: value } : b)));
  };

  const addBanner = () => setBanners((prev) => [...prev, { ...EMPTY_BANNER }]);
  const removeBanner = (index: number) => setBanners((prev) => prev.filter((_, i) => i !== index));

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Hero Banners</CardTitle>
            <Button variant="outline" size="sm" onClick={addBanner}>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {banners.length === 0 && (
            <p className="text-sm text-muted-foreground">No banners. Add one above.</p>
          )}
          {banners.map((banner, i) => (
            <div key={i} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Banner {i + 1}</span>
                <Button variant="ghost" size="icon" className="text-red-500 h-7 w-7" onClick={() => removeBanner(i)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Title</Label>
                  <Input value={banner.title} onChange={(e) => updateBanner(i, "title", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Subtitle</Label>
                  <Input value={banner.subtitle} onChange={(e) => updateBanner(i, "subtitle", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">CTA Text</Label>
                  <Input value={banner.cta_text} onChange={(e) => updateBanner(i, "cta_text", e.target.value)} placeholder="Shop Now" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">CTA Link</Label>
                  <Input value={banner.cta_link} onChange={(e) => updateBanner(i, "cta_link", e.target.value)} placeholder="/products" />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-xs">Image URL</Label>
                  <Input value={banner.image_url} onChange={(e) => updateBanner(i, "image_url", e.target.value)} placeholder="https://..." />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Product Sections</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Featured Product IDs</Label>
            <Input value={featuredIds} onChange={(e) => setFeaturedIds(e.target.value)} placeholder="id1, id2, id3, ..." />
            <p className="text-xs text-muted-foreground">Comma-separated MongoDB ObjectIDs</p>
          </div>
          <div className="space-y-2">
            <Label>Popular Product IDs</Label>
            <Input value={popularIds} onChange={(e) => setPopularIds(e.target.value)} placeholder="id1, id2, id3, ..." />
          </div>
          <div className="space-y-2">
            <Label>Deals of the Day IDs</Label>
            <Input value={dealsIds} onChange={(e) => setDealsIds(e.target.value)} placeholder="id1, id2, id3, ..." />
          </div>
        </CardContent>
      </Card>

      <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Homepage
      </Button>
    </div>
  );
}
