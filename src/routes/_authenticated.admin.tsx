import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — INNTIME" }] }),
  component: AdminLayout,
});

const LINKS = [
  { to: "/admin", label: "Tableau de bord", exact: true },
  { to: "/admin/payments", label: "Paiements" },
  { to: "/admin/refunds", label: "Remboursements" },
  { to: "/admin/disputes", label: "Litiges" },
  { to: "/admin/deliveries", label: "Livraisons" },
  { to: "/admin/webhooks", label: "Webhooks" },
  { to: "/admin/security", label: "Sécurité" },
  { to: "/admin/images", label: "Images produits" },
  { to: "/admin/system/checkout-test", label: "QA Checkout" },
] as const;

function AdminLayout() {
  const { isAdmin, loading } = useAuth();

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <h1 className="font-display text-3xl">Accès réservé</h1>
        <p className="mt-2 text-muted-foreground">Cet espace est réservé aux administrateurs.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <nav className="flex flex-wrap gap-2 text-sm">
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            activeOptions={{ exact: (l as { exact?: boolean }).exact ?? false }}
            className="rounded-full border border-border px-3 py-1.5 [&.active]:bg-primary [&.active]:text-primary-foreground"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
