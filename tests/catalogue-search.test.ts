import { describe, expect, test } from "bun:test";
import type { CatalogProduct } from "../src/lib/catalogue.functions";
import { fallbackSuggestions, searchCatalogue } from "../src/lib/catalogue-search";
import { EMPTY_CONSTRAINTS, interpretLocally } from "../src/lib/search-constraints";

const bakery = {
  id: "fixture-bakery", slug: "fixture-bakery", name: "Pâtisserie de recette",
  area: null, blurb: null, cover: null, prepMins: 60, sameDay: false, rating: null,
};

function cake(id: string, name: string, categoryName: string): CatalogProduct {
  return {
    id, slug: id, name, bakeryId: bakery.id, bakerySlug: bakery.slug, bakery,
    categories: [categoryName], categoryName, image: null, hasRealImage: false,
    blurb: "", description: null, prepMins: 60, sameDay: false,
    variants: [{
      id, size: '8"', price: 30, sku: null, stockStatus: "instock",
      stockQuantity: null, manageStock: false,
    }],
    optionGroups: [],
  };
}

const chocolate = cake("chocolate", "Gâteau anniversaire chocolat", "gateaux");
const vanilla = cake("vanilla", "Gâteau anniversaire vanille", "gateaux");
const cheesecake = cake("cheesecake", "Cheesecake anniversaire chocolat", "gateaux-fromage");
const catalogue = [chocolate, vanilla, cheesecake];
const birthday = { ...EMPTY_CONSTRAINTS, query: "anniversaire" };

describe("public catalogue refinements", () => {
  test("an eight-inch search does not select cheaper 18 or 8.5 inch variants", () => {
    const base = vanilla.variants[0]!;
    const product = { ...vanilla, variants: [
      { ...base, size: '18"', price: 10 },
      { ...base, size: '8.5"', price: 15 },
      { ...base, size: "8,5 po", price: 18 },
      { ...base, size: "8 po", price: 30 },
    ] };
    const criteria = interpretLocally('8"');
    const hits = searchCatalogue(criteria, [product]);
    expect(hits.map(({ size }) => size)).toEqual(["8 po"]);
    expect(searchCatalogue({ ...criteria, budget_max: 20 }, [product])).toEqual([]);
  });

  test("an item with no variants does not prevent other matches", () => {
    const hits = searchCatalogue(birthday, [{ ...chocolate, variants: [] }, vanilla]);
    expect(hits.map(({ cake }) => cake.id)).toEqual(["vanilla"]);
  });

  test("a text match cannot satisfy a requested flavour", () => {
    const hits = searchCatalogue({ ...birthday, flavours: ["chocolat"] }, catalogue);
    expect(hits.map(({ cake }) => cake.id).sort()).toEqual(["cheesecake", "chocolate"]);
  });

  test("a matching flavour cannot satisfy a requested category", () => {
    const hits = searchCatalogue({
      ...birthday, flavours: ["chocolat"], categories: ["gateaux-fromage"],
    }, catalogue);
    expect(hits.map(({ cake }) => cake.id)).toEqual(["cheesecake"]);
  });

  test("accepts either flavour when the shopper asks for more than one", () => {
    const hits = searchCatalogue({ ...birthday, flavours: ["vanille", "chocolat"] }, catalogue);
    expect(hits.map(({ cake }) => cake.id).sort()).toEqual(["cheesecake", "chocolate", "vanilla"]);
  });

  test("an explicitly excluded flavour is not inferred as a positive requirement", () => {
    const constraints = interpretLocally("anniversaire sans chocolat");
    expect(constraints.flavours).toEqual([]);
    expect(searchCatalogue(constraints, catalogue).map(({ cake }) => cake.id)).toEqual(["vanilla"]);
    expect(interpretLocally("anniversaire sans fromage").categories).toEqual([]);
  });

  test("alternatives may relax a category while retaining the requested flavour", () => {
    const constraints = { ...birthday, flavours: ["chocolat"], categories: ["gateaux-fromage"] };
    expect(searchCatalogue(constraints, [chocolate, vanilla])).toEqual([]);
    expect(fallbackSuggestions(constraints, [chocolate, vanilla]).map(({ cake }) => cake.id))
      .toEqual(["chocolate"]);
  });
});
