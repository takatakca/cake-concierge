import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { getPublicCatalog } from "@/lib/catalogue.functions";
import {
  PRODUCT_IMAGES_BUCKET,
  SIGNED_URL_TTL_SECONDS,
  useProductImages,
  type ProductImage,
} from "@/lib/product-images";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Star, Trash2, Upload } from "lucide-react";

type DiagState = {
  bucket: "unknown" | "ok" | "error";
  bucketMsg?: string;
  read: "unknown" | "ok" | "error";
  readMsg?: string;
  write: "unknown" | "ok" | "error" | "skipped";
  writeMsg?: string;
  lastUpload?: { name: string; size: number; type: string; status: string; error?: string };
};

export const Route = createFileRoute("/_authenticated/admin/images")({
  loader: () => getPublicCatalog(),
  head: () => ({ meta: [{ title: "Admin — Images produits | INNTIME" }] }),
  component: AdminImagesPage,
});

function AdminImagesPage() {
  const { products } = Route.useLoaderData();
  const { isAdmin, loading, user, roles } = useAuth();
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [search, setSearch] = useState("");
  const { data: imagesMap, refetch, isFetching } = useProductImages();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pendingFile, setPendingFile] = useState<{ name: string; size: number; type: string } | null>(null);
  const [diag, setDiag] = useState<DiagState>({ bucket: "unknown", read: "unknown", write: "unknown" });

  useEffect(() => {
    if (!selectedSlug && products[0]) setSelectedSlug(products[0].slug);
  }, [selectedSlug, products]);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      // Bucket probe: list root of the bucket (admin should have list policy)
      const b = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).list("", { limit: 1 });
      const bucket: DiagState["bucket"] = b.error ? "error" : "ok";
      const bucketMsg = b.error?.message;
      // Read probe: select 1 row from product_images
      const r = await supabase.from("product_images").select("id").limit(1);
      const read: DiagState["read"] = r.error ? "error" : "ok";
      const readMsg = r.error?.message;
      setDiag((d) => ({ ...d, bucket, bucketMsg, read, readMsg }));
    })();
  }, [isAdmin]);

  const [onlyMissing, setOnlyMissing] = useState(false);

  // Catalogue visual completeness — computed only from real DB rows.
  const stats = useMemo(() => {
    const total = products.length;
    let withImage = 0;
    let onlyOne = 0;
    let gallery = 0;
    let missingAlt = 0;
    let missingPrimary = 0;
    for (const c of products) {
      const list = imagesMap?.[c.slug] ?? [];
      if (list.length === 0) continue;
      withImage++;
      if (list.length === 1) onlyOne++;
      else gallery++;
      if (list.some((i) => !i.alt_text || !i.alt_text.trim())) missingAlt++;
      if (!list.some((i) => i.is_primary)) missingPrimary++;
    }
    return { total, withImage, missing: total - withImage, onlyOne, gallery, missingAlt, missingPrimary };
  }, [products, imagesMap]);

  const filteredCakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((c) => {
      if (onlyMissing && (imagesMap?.[c.slug]?.length ?? 0) > 0) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.slug.includes(q);
    });
  }, [products, search, onlyMissing, imagesMap]);

  const selectedCake = products.find((c) => c.slug === selectedSlug);
  const images: ProductImage[] = imagesMap?.[selectedSlug] ?? [];


  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <h1 className="font-display text-3xl">Accès réservé</h1>
      </div>
    );
  }

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["product_images"] });
    refetch();
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedSlug) return;
    const first = files[0];
    setPendingFile({ name: first.name, size: first.size, type: first.type });
    setDiag((d) => ({
      ...d,
      lastUpload: { name: first.name, size: first.size, type: first.type, status: "starting" },
      write: "unknown",
      writeMsg: undefined,
    }));
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} n'est pas une image.`);
          setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "rejected", error: "not an image" } }));
          continue;
        }
        if (file.size > 8 * 1024 * 1024) {
          toast.error(`${file.name} dépasse 8 Mo.`);
          setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "rejected", error: "> 8 MB" } }));
          continue;
        }
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const key = `${selectedSlug}/${crypto.randomUUID()}.${ext}`;

        setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "uploading to storage" } }));
        const { error: upErr } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(key, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
        if (upErr) {
          setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "storage upload failed", error: upErr.message } }));
          throw upErr;
        }

        setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "signing URL" } }));
        const { data: signed, error: sErr } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .createSignedUrl(key, SIGNED_URL_TTL_SECONDS);
        if (sErr || !signed) {
          const msg = sErr?.message ?? "Signed URL missing";
          setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "sign URL failed", error: msg } }));
          throw sErr ?? new Error(msg);
        }

        const existing = imagesMap?.[selectedSlug] ?? [];
        const nextSort = existing.length;
        const makePrimary = existing.length === 0;

        setDiag((d) => ({ ...d, lastUpload: { name: file.name, size: file.size, type: file.type, status: "inserting product_images row" } }));
        const { error: insErr } = await supabase.from("product_images").insert({
          product_slug: selectedSlug,
          storage_path: key,
          public_url: signed.signedUrl,
          alt_text: selectedCake?.name ?? selectedSlug,
          is_primary: makePrimary,
          sort_order: nextSort,
        });
        if (insErr) {
          setDiag((d) => ({ ...d, write: "error", writeMsg: insErr.message, lastUpload: { name: file.name, size: file.size, type: file.type, status: "DB insert failed", error: insErr.message } }));
          throw insErr;
        }
        setDiag((d) => ({ ...d, write: "ok", writeMsg: undefined, lastUpload: { name: file.name, size: file.size, type: file.type, status: "done" } }));
      }
      toast.success("Image(s) téléchargée(s).");
      invalidate();
      if (fileRef.current) fileRef.current.value = "";
      setPendingFile(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Échec du téléchargement : ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  const setPrimary = async (img: ProductImage) => {
    const { error: clearErr } = await supabase
      .from("product_images")
      .update({ is_primary: false })
      .eq("product_slug", img.product_slug)
      .eq("is_primary", true);
    if (clearErr) {
      setDiag((d) => ({ ...d, write: "error", writeMsg: `setPrimary clear: ${clearErr.message}` }));
      toast.error(clearErr.message);
      return;
    }
    const { error } = await supabase
      .from("product_images")
      .update({ is_primary: true })
      .eq("id", img.id);
    if (error) {
      setDiag((d) => ({ ...d, write: "error", writeMsg: `setPrimary: ${error.message}` }));
      toast.error(error.message);
    } else {
      setDiag((d) => ({ ...d, write: "ok", writeMsg: undefined }));
      toast.success("Image principale mise à jour.");
      invalidate();
    }
  };

  const deleteImage = async (img: ProductImage) => {
    if (!confirm("Supprimer cette image ?")) return;
    const rm = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([img.storage_path]);
    if (rm.error) setDiag((d) => ({ ...d, bucket: "error", bucketMsg: `remove: ${rm.error!.message}` }));
    const { error } = await supabase.from("product_images").delete().eq("id", img.id);
    if (error) {
      setDiag((d) => ({ ...d, write: "error", writeMsg: `delete: ${error.message}` }));
      toast.error(error.message);
    } else {
      setDiag((d) => ({ ...d, write: "ok", writeMsg: undefined }));
      toast.success("Image supprimée.");
      invalidate();
    }
  };

  const move = async (img: ProductImage, dir: -1 | 1) => {
    const list = [...images];
    const idx = list.findIndex((i) => i.id === img.id);
    const j = idx + dir;
    if (idx < 0 || j < 0 || j >= list.length) return;
    const other = list[j];
    const a = supabase.from("product_images").update({ sort_order: other.sort_order }).eq("id", img.id);
    const b = supabase.from("product_images").update({ sort_order: img.sort_order }).eq("id", other.id);
    const [ra, rb] = await Promise.all([a, b]);
    if (ra.error || rb.error) {
      const msg = ra.error?.message ?? rb.error?.message ?? "Erreur";
      setDiag((d) => ({ ...d, write: "error", writeMsg: `move: ${msg}` }));
      toast.error(msg);
    } else {
      setDiag((d) => ({ ...d, write: "ok", writeMsg: undefined }));
      invalidate();
    }
  };

  const fmtBytes = (n: number) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`);
  const dot = (s: string) =>
    s === "ok" ? "bg-emerald-500" : s === "error" ? "bg-red-500" : s === "skipped" ? "bg-amber-500" : "bg-muted-foreground/40";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/admin" className="text-xs text-muted-foreground hover:text-foreground">← Admin</Link>
          <h1 className="mt-1 font-display text-3xl">Images produits</h1>
          <p className="text-sm text-muted-foreground">
            Téléchargez de vraies photos. La première image devient l'image principale utilisée sur la fiche, dans le panier et à la caisse.
          </p>
        </div>
      </div>

      <details open className="mb-6 rounded-2xl border border-border bg-card p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Diagnostic (admin only)</summary>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <p><span className="text-muted-foreground">User:</span> {user?.email ?? "—"} <span className="text-xs text-muted-foreground">({user?.id ?? "no id"})</span></p>
            <p><span className="text-muted-foreground">Roles:</span> {roles.length ? roles.join(", ") : "—"} {isAdmin && <span className="ml-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-700">admin</span>}</p>
            <p className="flex items-center gap-2"><span className={`inline-block h-2 w-2 rounded-full ${dot(diag.bucket)}`} /> Storage bucket <code className="text-xs">{PRODUCT_IMAGES_BUCKET}</code>: {diag.bucket}{diag.bucketMsg && <span className="text-red-600"> — {diag.bucketMsg}</span>}</p>
            <p className="flex items-center gap-2"><span className={`inline-block h-2 w-2 rounded-full ${dot(diag.read)}`} /> product_images read: {diag.read}{diag.readMsg && <span className="text-red-600"> — {diag.readMsg}</span>}</p>
            <p className="flex items-center gap-2"><span className={`inline-block h-2 w-2 rounded-full ${dot(diag.write)}`} /> product_images write: {diag.write}{diag.writeMsg && <span className="text-red-600"> — {diag.writeMsg}</span>}</p>
          </div>
          <div className="space-y-1">
            <p className="font-medium">Selected file</p>
            {pendingFile ? (
              <p className="text-xs"><code>{pendingFile.name}</code> · {fmtBytes(pendingFile.size)} · {pendingFile.type || "unknown"}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Aucun fichier sélectionné.</p>
            )}
            <p className="mt-2 font-medium">Last upload</p>
            {diag.lastUpload ? (
              <div className="text-xs">
                <p><code>{diag.lastUpload.name}</code> · {fmtBytes(diag.lastUpload.size)} · {diag.lastUpload.type}</p>
                <p>Status: <span className="font-mono">{diag.lastUpload.status}</span></p>
                {diag.lastUpload.error && <p className="mt-1 whitespace-pre-wrap break-words rounded bg-red-500/10 p-2 font-mono text-red-700">{diag.lastUpload.error}</p>}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">Aucune tentative.</p>
            )}
          </div>
        </div>
      </details>


      <section className="mb-6 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl">Complétude visuelle du catalogue</h2>
          <p className="text-sm font-semibold">
            {stats.withImage} / {stats.total} produits complétés
          </p>
        </div>
        <div
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={stats.total}
          aria-valuenow={stats.withImage}
          aria-label="Progression des images produits"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${stats.total ? (stats.withImage / stats.total) * 100 : 0}%` }}
          />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {[
            { k: "Avec image", v: stats.withImage },
            { k: "Sans image", v: stats.missing },
            { k: "Une seule image", v: stats.onlyOne },
            { k: "Avec galerie", v: stats.gallery },
            { k: "Texte alt manquant", v: stats.missingAlt },
            { k: "Sans image principale", v: stats.missingPrimary },
          ].map((s) => (
            <div key={s.k} className="rounded-xl border border-border p-3">
              <dt className="text-[11px] text-muted-foreground">{s.k}</dt>
              <dd className="mt-0.5 text-lg font-semibold">{s.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <aside className="rounded-2xl border border-border bg-card p-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit…"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <label className="mt-2 flex items-center gap-2 px-1 text-xs text-muted-foreground">
            <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
            Afficher seulement les produits sans image
          </label>

          <div className="mt-3 max-h-[70vh] space-y-1 overflow-y-auto">
            {filteredCakes.map((c) => {
              const count = imagesMap?.[c.slug]?.length ?? 0;
              const active = c.slug === selectedSlug;
              return (
                <button
                  key={c.slug}
                  onClick={() => setSelectedSlug(c.slug)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${active ? "bg-primary/10 font-medium" : "hover:bg-muted"}`}
                >
                  <span className="truncate">{c.name}</span>
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${count > 0 ? "bg-emerald-500/15 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="rounded-2xl border border-border bg-card p-5">
          {selectedCake ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl">{selectedCake.name}</h2>
                  <p className="text-xs text-muted-foreground">/{selectedCake.slug}</p>
                </div>
                <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground ${uploading ? "opacity-60" : "hover:opacity-90"}`}>
                  <Upload className="h-4 w-4" />
                  {uploading ? "Envoi…" : "Téléverser des images"}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files)}
                    disabled={uploading}
                  />
                </label>
              </div>

              <div className="mt-6">
                {isFetching && images.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Chargement…</p>
                ) : images.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    Aucune image pour ce produit. La fiche affiche le visuel générique.
                  </div>
                ) : (
                  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {images.map((img, idx) => (
                      <li key={img.id} className="overflow-hidden rounded-xl border border-border bg-background">
                        <div className="relative aspect-square bg-muted">
                          <img src={img.public_url} alt={img.alt_text ?? ""} className="h-full w-full object-cover" />
                          {img.is_primary && (
                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                              <Star className="h-3 w-3 fill-current" /> Principale
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-1 p-2">
                          <div className="flex gap-1">
                            <button
                              onClick={() => move(img, -1)}
                              disabled={idx === 0}
                              className="rounded-md border border-border p-1.5 text-xs disabled:opacity-40"
                              title="Monter"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => move(img, 1)}
                              disabled={idx === images.length - 1}
                              className="rounded-md border border-border p-1.5 text-xs disabled:opacity-40"
                              title="Descendre"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex gap-1">
                            {!img.is_primary && (
                              <button
                                onClick={() => setPrimary(img)}
                                className="rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
                              >
                                Rendre principale
                              </button>
                            )}
                            <button
                              onClick={() => deleteImage(img)}
                              className="rounded-md border border-border p-1.5 text-xs text-red-600 hover:bg-red-50"
                              title="Supprimer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Sélectionnez un produit.</p>
          )}
        </section>
      </div>
    </div>
  );
}
