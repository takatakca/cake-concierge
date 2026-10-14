import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/knowledge")({
  head: () => ({ meta: [{ title: "Base de connaissances — Admin INNTIME" }, { name: "description", content: "Gestion des réponses officielles du concierge." }] }),
  component: AdminKnowledge,
});

type Entry = {
  id: string;
  slug: string;
  title: string;
  category: string;
  short_answer: string | null;
  content: string;
  keywords: string[];
  status: string;
};

const CATEGORIES = ["livraison", "tailles", "conservation", "allergies", "personnalisation", "paiement", "politiques", "produits"];

function AdminKnowledge() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ slug: "", title: "", category: "livraison", short_answer: "", content: "", keywords: "" });

  const load = () => {
    setLoading(true);
    supabase
      .from("knowledge_entries")
      .select("id,slug,title,category,short_answer,content,keywords,status")
      .order("category")
      .then(({ data, error }) => {
        if (error) toast.error(error.message);
        setEntries((data ?? []) as Entry[]);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const create = async () => {
    if (!draft.slug || !draft.title || !draft.content) {
      toast.error("Slug, titre et contenu sont requis.");
      return;
    }
    const { error } = await supabase.from("knowledge_entries").insert({
      slug: draft.slug,
      title: draft.title,
      category: draft.category,
      short_answer: draft.short_answer || null,
      content: draft.content,
      keywords: draft.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      status: "published",
      published_at: new Date().toISOString(),
    });
    if (error) return toast.error(error.message);
    toast.success("Entrée publiée.");
    setDraft({ slug: "", title: "", category: "livraison", short_answer: "", content: "", keywords: "" });
    load();
  };

  const update = async (e: Entry) => {
    const { error } = await supabase
      .from("knowledge_entries")
      .update({ title: e.title, short_answer: e.short_answer, content: e.content, status: e.status })
      .eq("id", e.id);
    if (error) return toast.error(error.message);
    toast.success("Entrée mise à jour.");
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("knowledge_entries").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setEntries((list) => list.filter((x) => x.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Base de connaissances</h1>
        <Link to="/admin" className="text-sm text-primary hover:underline">← Admin</Link>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Le Concierge INNTIME ne répond qu'à partir des entrées publiées ici. Aucune information hors de cette base n'est utilisée.
      </p>

      <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card">
        <h2 className="font-display text-xl">Nouvelle entrée</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} placeholder="slug-unique" aria-label="Slug" className="rounded-xl border border-border bg-background px-3 py-2 text-sm" />
          <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Titre" aria-label="Titre" className="rounded-xl border border-border bg-background px-3 py-2 text-sm" />
          <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} aria-label="Catégorie" className="rounded-xl border border-border bg-background px-3 py-2 text-sm">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={draft.keywords} onChange={(e) => setDraft({ ...draft, keywords: e.target.value })} placeholder="mots-clés, séparés, par, virgules" aria-label="Mots-clés" className="rounded-xl border border-border bg-background px-3 py-2 text-sm" />
          <input value={draft.short_answer} onChange={(e) => setDraft({ ...draft, short_answer: e.target.value })} placeholder="Réponse courte" aria-label="Réponse courte" className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2" />
          <textarea value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} placeholder="Contenu complet" aria-label="Contenu" rows={4} className="rounded-xl border border-border bg-background px-3 py-2 text-sm sm:col-span-2" />
        </div>
        <button onClick={create} className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
          <Plus className="h-4 w-4" /> Publier
        </button>
      </section>

      <h2 className="mt-10 font-display text-xl">Entrées ({entries.length})</h2>
      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
      ) : (
        <div className="mt-4 space-y-3">
          {entries.map((e, i) => (
            <div key={e.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={e.title}
                  onChange={(ev) => setEntries((list) => list.map((x, j) => (j === i ? { ...x, title: ev.target.value } : x)))}
                  aria-label={`Titre de ${e.slug}`}
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm font-medium"
                />
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{e.category}</span>
                <select
                  value={e.status}
                  onChange={(ev) => setEntries((list) => list.map((x, j) => (j === i ? { ...x, status: ev.target.value } : x)))}
                  aria-label={`Statut de ${e.slug}`}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs"
                >
                  <option value="published">published</option>
                  <option value="draft">draft</option>
                </select>
              </div>
              <textarea
                value={e.content}
                onChange={(ev) => setEntries((list) => list.map((x, j) => (j === i ? { ...x, content: ev.target.value } : x)))}
                aria-label={`Contenu de ${e.slug}`}
                rows={3}
                className="mt-2 w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm"
              />
              <div className="mt-2 flex gap-2">
                <button onClick={() => update(e)} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium">
                  <Save className="h-3.5 w-3.5" /> Enregistrer
                </button>
                <button onClick={() => remove(e.id)} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-destructive">
                  <Trash2 className="h-3.5 w-3.5" /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
