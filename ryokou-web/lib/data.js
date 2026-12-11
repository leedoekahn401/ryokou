/**
 * @typedef {"electrical" | "fa" | "hvac"} CategoryKey
 * @typedef {{ id: string; key: string; category: CategoryKey; name: string; code: string; description: string; price: number; inStock: boolean; image: string; keywords: string[] }} ProductDef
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
    keywords: ["cable", "wire", "wiring", "ケーブル", "配線", "電線", "cáp", "dây điện"],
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
    keywords: ["breaker", "ブレーカー", "遮断器", "漏電", "分電盤", "cầu dao", "aptomat"],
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
    keywords: ["plc", "controller", "automation", "制御", "自動化", "シーケンサ", "điều khiển", "tự động"],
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
    keywords: ["inverter", "motor", "インバーター", "インバータ", "モーター", "biến tần", "động cơ"],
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
    keywords: ["air condition", "aircon", "hvac", "エアコン", "空調", "冷房", "暖房", "điều hòa", "máy lạnh"],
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
    keywords: ["ventilat", "exhaust", "fan", "換気", "送風", "thông gió", "quạt"],
  },
];
