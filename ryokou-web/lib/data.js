/**
 * @typedef {"electrical" | "fa" | "hvac"} CategoryKey
 * @typedef {{ id: string; key: string; category: CategoryKey; name: string; code: string; description: string; price: number; inStock: boolean; image: string }} ProductDef
 */

/** @type {Record<CategoryKey, string>} */
export const CATEGORY_LABELS = {
  electrical: "Electrical Materials",
  fa: "FA Equipment",
  hvac: "HVAC",
};

/** @type {ProductDef[]} */
export const PRODUCTS = [
  {
    id: "1",
    key: "cableTray",
    category: "electrical",
    name: "Steel Cable",
    code: "EL-101",
    description: "Cable",
    price: 120,
    inStock: true,
    image: "/asset/products/cable-tray.jpg",
  },
  {
    id: "2",
    key: "breaker",
    category: "electrical",
    name: "Circuit Breaker",
    code: "EL-204",
    description: "Cool Breaker.",
    price: 350,
    inStock: false,
    image: "/asset/products/breaker.png",
  },
  {
    id: "3",
    key: "plc",
    category: "fa",
    name: "PLC Controller",
    code: "FA-301",
    description: "factory automation.",
    price: 1200,
    inStock: true,
    image: "/asset/products/plc.jpg",
  },
  {
    id: "4",
    key: "inverter",
    category: "fa",
    name: "AC",
    code: "FA-402",
    description: "industrial machinery.",
    price: 850,
    inStock: true,
    image: "/asset/products/inverter.jpg",
  },
  {
    id: "5",
    key: "packagedAc",
    category: "hvac",
    name: "Air Conditioner",
    code: "HV-501",
    description: "High-efficiency",
    price: 2500,
    inStock: false,
    image: "/asset/products/packaged-ac.jpg",
  },
  {
    id: "6",
    key: "ventilator",
    category: "hvac",
    name: "Heat Ventilator",
    code: "HV-603",
    description: "ventilation",
    price: 640,
    inStock: true,
    image: "/asset/products/ventilator.jpg",
  },
];
