CREATE TABLE public.knowledge_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  category text NOT NULL DEFAULT 'faq',
  content text NOT NULL DEFAULT '',
  short_answer text,
  keywords text[] NOT NULL DEFAULT '{}',
  locale text NOT NULL DEFAULT 'fr',
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.knowledge_entries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.knowledge_entries TO authenticated;
GRANT ALL ON public.knowledge_entries TO service_role;

ALTER TABLE public.knowledge_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published knowledge is public"
  ON public.knowledge_entries FOR SELECT
  USING (status = 'published');

CREATE POLICY "Staff can read all knowledge"
  ON public.knowledge_entries FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]));

CREATE POLICY "Staff can insert knowledge"
  ON public.knowledge_entries FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]));

CREATE POLICY "Staff can update knowledge"
  ON public.knowledge_entries FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]))
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]));

CREATE POLICY "Staff can delete knowledge"
  ON public.knowledge_entries FOR DELETE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::app_role[]));

CREATE TRIGGER trg_knowledge_entries_updated
  BEFORE UPDATE ON public.knowledge_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_knowledge_status_category ON public.knowledge_entries (status, category);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER trg_notifications_updated
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_notifications_user_created ON public.notifications (user_id, created_at DESC);

INSERT INTO public.knowledge_entries (title, slug, category, short_answer, content, keywords, status, published_at) VALUES
('Quelle taille de gâteau choisir?', 'tailles-de-gateaux', 'sizing', 'Un 6" sert environ 6 à 8 personnes, un 8" environ 10 à 12, un 10" environ 16 à 20.', 'Les portions sont approximatives et dépendent de la découpe. Pour un dessert principal, comptez une part plus généreuse: 6" pour 6 personnes, 8" pour 10 personnes, 10" pour 16 personnes. Pour un buffet avec plusieurs desserts, vous pouvez viser le haut de la fourchette.', ARRAY['taille','portions','6 pouces','8 pouces','10 pouces','combien de personnes'], 'published', now()),
('Livraison le jour même', 'livraison-jour-meme', 'delivery', 'La livraison le jour même est possible à Montréal, Laval et la Rive-Nord selon l''heure de commande et la disponibilité du produit.', 'Les commandes passées tôt en journée ont les meilleures chances d''être livrées le jour même. Le délai réel de préparation et de livraison est confirmé au moment du paiement, jamais avant. Le suivi en direct est disponible dès que le livreur est assigné.', ARRAY['livraison','jour même','aujourd''hui','délai','uber'], 'published', now()),
('Allergènes et ingrédients', 'allergenes', 'allergens', 'La majorité de nos produits contiennent blé, produits laitiers et œufs, et sont préparés dans un atelier où circulent noix et arachides.', 'Nous ne pouvons pas garantir l''absence totale de traces d''allergènes. Si vous avez une allergie sévère, contactez-nous avant de commander. Les allergènes déclarés pour chaque produit sont affichés sur sa fiche.', ARRAY['allergie','allergène','noix','gluten','lactose','oeuf'], 'published', now()),
('Gâteau personnalisé', 'gateau-personnalise', 'custom', 'Les gâteaux personnalisés se commandent via le formulaire de devis; ils ne sont pas disponibles en livraison le jour même.', 'Décrivez l''occasion, le nombre de personnes, les saveurs et la date souhaitée. Notre équipe revient avec une proposition et un prix. Prévoyez un délai de quelques jours selon la complexité.', ARRAY['personnalisé','sur mesure','devis','custom'], 'published', now()),
('Conservation de votre gâteau', 'conservation', 'guide', 'Conservez le gâteau au réfrigérateur et sortez-le 15 minutes avant de servir.', 'Gardez le gâteau dans sa boîte, au réfrigérateur, à plat. Sortez-le 15 minutes avant dégustation pour retrouver les arômes. Les gâteaux à la crème se consomment idéalement dans les 48 heures.', ARRAY['conservation','frigo','réfrigérateur','durée'], 'published', now()),
('Annulation et remboursement', 'annulation-remboursement', 'policy', 'Une commande peut être annulée tant que la pâtisserie ne l''a pas acceptée; ensuite, contactez le support.', 'Après acceptation, la préparation commence et l''annulation n''est plus automatique. En cas de problème de livraison ou de produit, écrivez-nous avec votre numéro de commande et nous ouvrons un dossier.', ARRAY['annuler','remboursement','refund','politique'], 'published', now());