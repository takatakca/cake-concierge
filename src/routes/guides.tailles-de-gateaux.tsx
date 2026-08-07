import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/guides/tailles-de-gateaux")({
  head: () => ({
    meta: [
      { title: "Quelle taille de gâteau choisir? 6\", 8\" ou 10\" | Sucré" },
      { name: "description", content: "Guide des tailles de gâteaux : portions approximatives pour un 6 pouces, 8 pouces et 10 pouces, et comment choisir selon l'occasion." },
      { property: "og:title", content: "Quelle taille de gâteau choisir?" },
      { property: "og:description", content: "Portions approximatives pour les formats 6\", 8\" et 10\"." },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://sweet-dash-now.lovable.app/guides/tailles-de-gateaux" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://sweet-dash-now.lovable.app/guides/tailles-de-gateaux" }],
  }),
  component: Page,
});

const SIZES = [
  { size: '6"', people: "environ 6 à 8 portions", use: "Petit groupe, anniversaire intime, bureau." },
  { size: '8"', people: "environ 10 à 12 portions", use: "Anniversaire familial, souper entre amis." },
  { size: '10"', people: "environ 16 à 20 portions", use: "Grande fête, baptême, événement d'entreprise." },
];

function Page() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-4xl">Quelle taille de gâteau choisir?</h1>
      <p className="mt-3 text-muted-foreground">
        Les portions sont approximatives : elles varient selon la découpe, la hauteur du gâteau et le reste du repas.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {SIZES.map((s) => (
          <div key={s.size} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <p className="font-display text-3xl text-primary">{s.size}</p>
            <p className="mt-2 text-sm font-medium">{s.people}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.use}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-display text-2xl">Nos repères</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Comptez une portion par invité, plus deux ou trois de marge.</li>
        <li>Si le gâteau est le seul dessert, montez d'un format.</li>
        <li>Pour un buffet avec plusieurs desserts, un format plus petit suffit souvent.</li>
        <li>Les cheesecakes se coupent en portions plus fines : un 10" nourrit facilement un grand groupe.</li>
      </ul>
      <p className="mt-6 text-xs text-muted-foreground">Ces estimations sont indicatives et ne constituent pas une garantie.</p>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link to="/cakes" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Voir les gâteaux</Link>
        <Link to="/guides" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold">Tous les guides</Link>
      </div>
    </article>
  );
}
