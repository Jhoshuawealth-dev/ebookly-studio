import { useState } from "react";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { readImage } from "@/lib/book-production";
import { handleError, normalizeHandle } from "@/lib/vendor";
import { useVendorActions, type VendorProfile } from "@/lib/vendor-query";
import { toast } from "sonner";

export function VendorProfileForm({ profile, name = "" }: { profile?: VendorProfile; name?: string }) {
  const [username, setUsername] = useState(profile?.username ?? "");
  const [storeName, setStoreName] = useState(profile?.storeName ?? name);
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [website, setWebsite] = useState(profile?.website ?? "");
  const [instagram, setInstagram] = useState(profile?.instagram ?? "");
  const [xHandle, setXHandle] = useState(profile?.xHandle ?? "");
  const [bannerHue, setBannerHue] = useState(profile?.bannerHue ?? 262);
  const [logoImage, setLogoImage] = useState(profile?.logoImage ?? null);
  const [bannerImage, setBannerImage] = useState(profile?.bannerImage ?? null);
  const [error, setError] = useState("");
  const { saveProfile } = useVendorActions();
  const image = async (file: File | undefined, kind: "logo" | "banner") => {
    if (!file) return;
    try { const result = await readImage(file); if (result.length > (kind === "logo" ? 1000000 : 2000000)) throw new Error("Choose a smaller image."); if (kind === "logo") setLogoImage(result); else setBannerImage(result); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not load this image."); }
  };
  return <form className="max-w-3xl" onSubmit={(e) => {
    e.preventDefault();
    const invalid = handleError(username);
    if (invalid) return setError(invalid);
    if (storeName.trim().length < 2) return setError("Add a store name of at least 2 characters.");
    if (website && !/^https:\/\/\S+$/.test(website)) return setError("Use a complete website link starting with https://.");
    if (!/^[a-zA-Z0-9_.]*$/.test(instagram.replace(/^@/, "")) || !/^[a-zA-Z0-9_]*$/.test(xHandle.replace(/^@/, ""))) return setError("Use social usernames, not links.");
    setError(""); saveProfile.mutate({ input: { username, storeName, bio, website, instagram, xHandle, bannerHue, logoImage, bannerImage }, create: !profile });
  }}>
    <div className="relative mb-7 flex min-h-40 items-end overflow-hidden rounded-xl bg-secondary p-6" style={{ backgroundColor: `hsl(${bannerHue} 45% 90%)` }}>
      {bannerImage && <img src={bannerImage} alt="Store banner preview" width={1200} height={400} fetchPriority="high" className="absolute inset-0 size-full object-cover" />}
      <div className="relative flex items-center gap-3 rounded-lg bg-card/95 p-3">
        {logoImage ? <img src={logoImage} alt="Store logo preview" width={56} height={56} className="size-14 rounded-lg object-cover" /> : <Store className="size-10 text-primary" />}
        <div className="min-w-0"><p className="truncate font-semibold">{storeName || "Your author storefront"}</p><p className="text-xs text-muted-foreground">/store/{username || "your-handle"}</p></div>
      </div>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <div><Label htmlFor="store-name">Store name</Label><Input id="store-name" required maxLength={80} value={storeName} onChange={e => setStoreName(e.target.value)} className="mt-2" /></div>
      <div><Label htmlFor="store-handle">Store handle</Label><Input id="store-handle" required value={username} disabled={!!profile} onChange={e => setUsername(normalizeHandle(e.target.value))} className="mt-2" /><p className="mt-2 text-xs text-muted-foreground">3–32 letters, numbers or hyphens. Permanent once claimed.</p></div>
      <div className="sm:col-span-2"><Label htmlFor="store-bio">Biography</Label><Textarea id="store-bio" value={bio} maxLength={1500} onChange={e => setBio(e.target.value)} className="mt-2 min-h-28" placeholder="Tell readers about your writing and the books you create." /></div>
      <div className="sm:col-span-2"><Label htmlFor="store-website">Website (optional)</Label><Input id="store-website" value={website} maxLength={200} onChange={e => setWebsite(e.target.value)} placeholder="https://" className="mt-2" /></div>
      <div><Label htmlFor="store-instagram">Instagram username (optional)</Label><Input id="store-instagram" value={instagram} maxLength={60} onChange={e => setInstagram(e.target.value)} className="mt-2" /></div>
      <div><Label htmlFor="store-x">X username (optional)</Label><Input id="store-x" value={xHandle} maxLength={60} onChange={e => setXHandle(e.target.value)} className="mt-2" /></div>
      <div><Label htmlFor="store-logo">Store logo</Label><Input id="store-logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void image(e.target.files?.[0], "logo")} className="mt-2" />{logoImage && <Button type="button" variant="ghost" size="sm" onClick={() => setLogoImage(null)}>Remove logo</Button>}</div>
      <div><Label htmlFor="store-banner">Store banner</Label><Input id="store-banner" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => void image(e.target.files?.[0], "banner")} className="mt-2" />{bannerImage && <Button type="button" variant="ghost" size="sm" onClick={() => setBannerImage(null)}>Remove banner</Button>}</div>
      <div className="sm:col-span-2"><Label htmlFor="banner-colour">Banner colour</Label><Input id="banner-colour" type="range" min={0} max={359} value={bannerHue} onChange={e => setBannerHue(Number(e.target.value))} className="mt-2" /></div>
    </div>
    <p className="mt-5 text-xs leading-5 text-muted-foreground">Your store name, biography, images and links will be public. Creating a store does not verify your identity or publish a book.</p>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={saveProfile.isPending} className="mt-6">{saveProfile.isPending ? "Saving…" : profile ? "Save storefront" : "Create your storefront"}</Button>
  </form>;
}
