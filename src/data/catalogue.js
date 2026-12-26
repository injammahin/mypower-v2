/**
 * Seed catalogue.
 * The three MyPower batteries come from the supplied leaflets (prices and specs).
 * Everything with `sample: true` is placeholder stock for the demo: replace it with approved product data.
 */
const b = (en, bn) => ({ en, bn });

/** `filter` puts a field in the shop sidebar. `required` must be filled in before a product can be published. */
const specs = {
  batteries: [
    { key: "voltage", label: b("Nominal voltage", "নমিনাল ভোল্টেজ"), filter: true, required: true },
    { key: "capacity", label: b("Capacity", "ক্যাপাসিটি"), filter: true, required: true },
    { key: "energy", label: b("Energy", "মোট শক্তি"), required: true },
    { key: "cell", label: b("Cell type", "সেল টাইপ") },
    { key: "fullCharge", label: b("Full charge voltage", "ফুল চার্জ ভোল্টেজ") },
    { key: "cutoff", label: b("Discharge cut-off voltage", "ডিসচার্জ কাট-অফ ভোল্টেজ") },
    { key: "mode", label: b("Charging mode", "চার্জিং মোড") },
    { key: "chargeTime", label: b("Charging time (30A charger)", "চার্জিং সময় (30A চার্জারে)") },
    { key: "bms", label: b("Protection", "সুরক্ষা ব্যবস্থা") },
    { key: "size", label: b("Size, approx. (L × W × H)", "মাপ, আনুমানিক (দৈর্ঘ্য × প্রস্থ × উচ্চতা)") },
    { key: "weight", label: b("Weight (approx.)", "ওজন (আনুমানিক)") },
    { key: "temp", label: b("Temperature", "তাপমাত্রা") },
  ],
  phones: [
    { key: "network", label: b("Network", "নেটওয়ার্ক"), filter: true, required: true },
    { key: "display", label: b("Display", "ডিসপ্লে"), required: true },
    { key: "chipset", label: b("Chipset", "চিপসেট") },
    { key: "camera", label: b("Main camera", "মূল ক্যামেরা") },
    { key: "battery", label: b("Battery", "ব্যাটারি") },
    { key: "charging", label: b("Charging", "চার্জিং") },
    { key: "os", label: b("Software", "সফটওয়্যার") },
  ],
  audio: [
    { key: "type", label: b("Type", "ধরন"), filter: true, required: true },
    { key: "connectivity", label: b("Connection", "কানেকশন"), filter: true, required: true },
    { key: "anc", label: b("Noise cancelling", "নয়েজ ক্যান্সেলিং"), filter: true },
    { key: "mic", label: b("Microphone", "মাইক্রোফোন") },
    { key: "playtime", label: b("Playtime", "প্লেটাইম") },
    { key: "port", label: b("Charging port", "চার্জিং পোর্ট") },
  ],
  watches: [
    { key: "display", label: b("Display", "ডিসপ্লে"), required: true },
    { key: "calling", label: b("Bluetooth calling", "ব্লুটুথ কলিং"), filter: true },
    { key: "battery", label: b("Battery life", "ব্যাটারি লাইফ") },
    { key: "water", label: b("Water-resistance rating", "ওয়াটার রেজিস্ট্যান্স রেটিং") },
    { key: "compat", label: b("Works with", "যে ফোনে চলবে") },
  ],
  accessories: [
    { key: "type", label: b("Type", "ধরন"), filter: true, required: true },
    { key: "output", label: b("Output", "আউটপুট") },
    { key: "connector", label: b("Connector", "কানেক্টর") },
    { key: "material", label: b("Material", "উপাদান") },
    { key: "compat", label: b("Works with", "যে ডিভাইসে চলবে") },
  ],
};

const category = (order, slug, name, intro, extra = {}) => ({
  id: slug,
  slug,
  parent: null,
  order,
  active: true,
  name,
  intro,
  image: null,
  specs: [],
  ...extra,
});

/** Starting categories. The admin can add, nest, reorder, hide and edit them. A child without specs uses its parent's. */
export const seedCategories = [
  category(1, "lithium-batteries", b("Lithium batteries", "লিথিয়াম ব্যাটারি"), b("LiFePO₄ packs for easy-bikes, with a built-in BMS.", "ইজি বাইকের জন্য LiFePO₄ ব্যাটারি, বিল্ট-ইন BMS সহ।"), { specs: specs.batteries }),
  category(2, "mobile-phones", b("Mobile phones", "মোবাইল ফোন"), b("Smartphones with storage and colour options.", "স্টোরেজ ও রঙের অপশনসহ স্মার্টফোন।"), { specs: specs.phones }),
  category(3, "audio", b("Headphones & earbuds", "হেডফোন ও ইয়ারবাড"), b("Wireless sound for calls and music.", "কল ও গানের জন্য ওয়্যারলেস সাউন্ড।"), { specs: specs.audio }),
  category(4, "smartwatches", b("Smartwatches", "স্মার্টওয়াচ"), b("Time, calls and activity on your wrist.", "কব্জিতেই সময়, কল ও অ্যাক্টিভিটি।"), { specs: specs.watches }),
  category(5, "accessories", b("Mobile accessories", "মোবাইল এক্সেসরিজ"), b("Chargers, cables, power banks and protection.", "চার্জার, ক্যাবল, পাওয়ার ব্যাংক ও প্রটেকশন।"), { specs: specs.accessories }),
  category(1, "headphones", b("Headphones", "হেডফোন"), b("Over-ear sound for long journeys.", "লম্বা যাত্রার জন্য ওভার-ইয়ার সাউন্ড।"), { parent: "audio" }),
  category(2, "earbuds", b("Earbuds", "ইয়ারবাড"), b("Small, wireless and easy to carry.", "ছোট, ওয়্যারলেস, সহজে বহনযোগ্য।"), { parent: "audio" }),
  category(1, "chargers", b("Chargers", "চার্জার"), b("Fast charging for phones and laptops.", "ফোন ও ল্যাপটপের জন্য ফাস্ট চার্জিং।"), { parent: "accessories" }),
  category(2, "power-banks", b("Power banks", "পাওয়ার ব্যাংক"), b("Extra charge away from the wall.", "বাইরে থাকলেও বাড়তি চার্জ।"), { parent: "accessories" }),
  category(3, "cables", b("Cables", "ক্যাবল"), b("Charging and data cables.", "চার্জিং ও ডেটা ক্যাবল।"), { parent: "accessories" }),
  category(4, "cases", b("Phone cases", "ফোন কেস"), b("Protection for your phone.", "আপনার ফোনের সুরক্ষা।"), { parent: "accessories" }),
];

/** Brand names from the planning notes. MyPower must confirm them before launch. */
export const seedBrands = [
  ["mypower", "MyPower"],
  ["akij", "AKIJ"],
  ["havit", "Havit"],
  ["vivo", "vivo"],
  ["oppo", "OPPO"],
  ["tecno", "TECNO"],
  ["honor", "HONOR"],
].map(([slug, name], i) => ({
  id: slug,
  slug,
  name,
  order: i + 1,
  active: true,
  logo: null,
  website: "",
  intro: slug === "mypower" ? b("Our own lithium batteries for easy-bikes.", "ইজি বাইকের জন্য আমাদের নিজস্ব লিথিয়াম ব্যাটারি।") : b("", ""),
}));

/** Which child category each sample product belongs to. */
const childOf = { headphones: "headphones", earbuds: "earbuds", charger: "chargers", powerbank: "power-banks", cable: "cables", case: "cases" };

export const swatches = {
  Midnight: { hex: "#16263a", bn: "মিডনাইট" },
  Glacier: { hex: "#8fc7e6", bn: "গ্লেসিয়ার" },
  Teal: { hex: "#1a9aa8", bn: "টিল" },
  Pearl: { hex: "#e8edf2", bn: "পার্ল" },
  Sunbeam: { hex: "#f3c63a", bn: "সানবিম" },
};

const battery = (id, v, ah, wh, cells, full, cut, hours, len, kg, price, img) => ({
  id,
  slug: `mypower-${v.replace(".", "-")}v-${ah}ah`,
  featured: true,
  status: "published",
  category: "lithium-batteries",
  brand: "mypower",
  art: { type: "battery", img },
  name: b(`MyPower ${v}V ${ah}Ah LiFePO₄ battery`, `মাই পাওয়ার ${v}V ${ah}Ah লিথিয়াম ব্যাটারি`),
  short: b(
    `${(wh / 1000).toFixed(1)} kWh lithium pack for easy-bikes, with a built-in BMS.`,
    `ইজি বাইকের জন্য ${(wh / 1000).toFixed(1)} kWh লিথিয়াম ব্যাটারি, বিল্ট-ইন BMS সহ।`,
  ),
  description: b(
    `A ${cells}-cell LiFePO₄ pack rated at ${v}V and ${ah}Ah, storing ${wh.toLocaleString("en-US")} Wh. It charges in about ${hours} hours on a 30A CC-CV charger, and the built-in battery management system protects the cells. Match the voltage to your easy-bike's motor controller before you order; call us if you are not sure.`,
    `${cells}টি LiFePO₄ সেলের ব্যাটারি, ${v}V ${ah}Ah, মোট শক্তি ${wh.toLocaleString("en-US")} Wh। 30A CC-CV চার্জারে প্রায় ${hours} ঘণ্টায় চার্জ হয় এবং বিল্ট-ইন BMS সেলগুলোকে সুরক্ষা দেয়। অর্ডারের আগে আপনার ইজি বাইকের কন্ট্রোলারের ভোল্টেজ মিলিয়ে নিন; নিশ্চিত না হলে আমাদের কল করুন।`,
  ),
  warranty: b("30 months guarantee + 20 months warranty", "৩০ মাস গ্যারান্টি + ২০ মাস ওয়ারেন্টি"),
  pack: { volts: +v, ah, wh, cells, len, kg, hours: hours.split("–").map(Number) },
  specs: {
    voltage: `${v}V`,
    capacity: `${ah}Ah`,
    energy: `${wh.toLocaleString("en-US")} Wh (${(wh / 1000).toFixed(1)} kWh)`,
    cell: `LiFePO₄, ${cells}S (3.2V × ${cells})`,
    fullCharge: `${full}V`,
    cutoff: `${cut}V`,
    mode: "CC-CV",
    chargeTime: b(`About ${hours} hours`, `প্রায় ${hours} ঘণ্টা`),
    bms: b("Built-in BMS", "বিল্ট-ইন BMS"),
    size: `${len} × 435 × 255 mm`,
    weight: `${kg} kg`,
    temp: b("Charge 0–45°C, discharge -20–55°C", "চার্জ 0–45°C, ডিসচার্জ -20–55°C"),
  },
  variants: [{ id: `${id}-v1`, sku: `MP-${v.replace(".", "")}-${ah}`, options: {}, price, sale: null, stock: 12, at: { hq: 12 } }],
  ship: { kg, size: `${len} × 435 × 255 mm` },
});

const variants = (id, sku, rows) =>
  rows.map(([options, price, sale, stock], i) => ({
    id: `${id}-v${i + 1}`,
    sku: `${sku}-${i + 1}`,
    options,
    price,
    sale,
    stock,
    at: { hq: stock },
  }));

const sample = (id, category, brand, name, short, art, specs, sku, rows, extra = {}) => ({
  id,
  slug: name.en.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  category,
  brand,
  name,
  short,
  art,
  specs,
  sample: true,
  status: "published",
  description: b(
    `${short.en} This is a placeholder listing that shows how this category works. The final model, photos, specifications and price will replace it before launch.`,
    `${short.bn} এটি একটি নমুনা পণ্য, এই ক্যাটাগরি কীভাবে কাজ করে তা দেখানোর জন্য। লঞ্চের আগে আসল মডেল, ছবি, স্পেসিফিকেশন ও দাম যোগ হবে।`,
  ),
  warranty: b("Warranty to be confirmed per product", "পণ্যভেদে ওয়ারেন্টি নিশ্চিত করা হবে"),
  extra: childOf[art.type] ? [childOf[art.type]] : [],
  variants: variants(id, sku, rows),
  ...extra,
});

const yes = b("Yes", "আছে"),
  no = b("No", "নেই");

export const seedProducts = [
  battery("p1", "51.2", 178, 9114, 16, 58.4, 40, "6–7", 700, 72, 160000, "b51"),
  battery("p2", "64", 178, 11392, 20, 73, 50, "6–7", 840, 89, 190000, "b64s"),
  battery("p3", "64", 206, 13184, 20, 73, 50, "7–8", 955, 102, 220000, "b64l"),

  sample(
    "p4",
    "mobile-phones",
    "vivo",
    b("vivo 5G smartphone", "vivo 5G স্মার্টফোন"),
    b("A slim 5G phone with a bright AMOLED display.", "উজ্জ্বল AMOLED ডিসপ্লের স্লিম 5G ফোন।"),
    { type: "phone", cams: 3, img: "phone-1" },
    { network: "5G", display: "6.7″ AMOLED, 120Hz", camera: "50 MP", battery: "5,000 mAh", charging: "44W", os: "Android" },
    "SMP-VV5G",
    [
      [{ color: "Glacier", storage: "8/128GB" }, 32990, 29990, 9],
      [{ color: "Glacier", storage: "8/256GB" }, 35990, 33490, 5],
      [{ color: "Midnight", storage: "8/128GB" }, 32990, 29990, 7],
      [{ color: "Midnight", storage: "8/256GB" }, 35990, 33490, 0],
    ],
    { featured: true },
  ),
  sample(
    "p5",
    "mobile-phones",
    "oppo",
    b("OPPO portrait smartphone", "OPPO পোর্ট্রেট স্মার্টফোন"),
    b("Made for people who take a lot of portraits.", "যারা প্রচুর পোর্ট্রেট ছবি তোলেন তাদের জন্য।"),
    { type: "phone", cams: 2, img: "phone-2" },
    { network: "5G", display: "6.6″ AMOLED, 120Hz", camera: "64 MP", battery: "4,800 mAh", charging: "67W", os: "Android" },
    "SMP-OPPO",
    [
      [{ color: "Teal", storage: "8/256GB" }, 38990, null, 6],
      [{ color: "Pearl", storage: "8/256GB" }, 38990, null, 4],
      [{ color: "Pearl", storage: "12/256GB" }, 42990, null, 3],
    ],
    { featured: true },
  ),
  sample(
    "p6",
    "mobile-phones",
    "tecno",
    b("TECNO big-battery smartphone", "TECNO বিগ-ব্যাটারি স্মার্টফোন"),
    b("A big battery and a big screen at a friendly price.", "সাধ্যের দামে বড় ব্যাটারি ও বড় স্ক্রিন।"),
    { type: "phone", cams: 4, img: "phone-3" },
    { network: "4G", display: "6.8″ IPS, 90Hz", camera: "50 MP", battery: "6,000 mAh", charging: "33W", os: "Android" },
    "SMP-TCN",
    [
      [{ color: "Midnight", storage: "4/128GB" }, 15990, 14490, 14],
      [{ color: "Sunbeam", storage: "4/128GB" }, 15990, 14490, 8],
      [{ color: "Midnight", storage: "8/128GB" }, 17990, null, 10],
    ],
  ),
  sample(
    "p7",
    "mobile-phones",
    "honor",
    b("HONOR curved-display smartphone", "HONOR কার্ভড-ডিসপ্লে স্মার্টফোন"),
    b("A light phone with a curved display.", "কার্ভড ডিসপ্লের হালকা ফোন।"),
    { type: "phone", cams: 3, img: "phone-4" },
    { network: "5G", display: "6.78″ AMOLED, 120Hz", camera: "108 MP", battery: "5,300 mAh", charging: "35W", os: "Android" },
    "SMP-HNR",
    [
      [{ color: "Teal", storage: "8/256GB" }, 36990, 34990, 5],
      [{ color: "Midnight", storage: "8/256GB" }, 36990, 34990, 2],
    ],
  ),

  sample(
    "p8",
    "audio",
    "havit",
    b("Havit over-ear wireless headphones", "Havit ওভার-ইয়ার ওয়্যারলেস হেডফোন"),
    b("Soft cushions and long playtime for travel.", "নরম কুশন ও লম্বা প্লেটাইম, ভ্রমণের জন্য।"),
    { type: "headphones", img: "headphones" },
    {
      type: b("Over-ear", "ওভার-ইয়ার"),
      connectivity: "Bluetooth 5.3",
      anc: yes,
      playtime: b("Up to 40 hours", "সর্বোচ্চ 40 ঘণ্টা"),
      port: "USB-C",
    },
    "SMP-HVH",
    [
      [{ color: "Midnight" }, 3490, 2990, 18],
      [{ color: "Pearl" }, 3490, 2990, 11],
      [{ color: "Teal" }, 3490, null, 6],
    ],
    { featured: true },
  ),
  sample(
    "p9",
    "audio",
    "havit",
    b("Havit true wireless earbuds", "Havit ট্রু ওয়্যারলেস ইয়ারবাড"),
    b("Pocket-size earbuds with a charging case.", "চার্জিং কেসসহ পকেট সাইজ ইয়ারবাড।"),
    { type: "earbuds", img: "earbuds" },
    {
      type: b("Earbuds", "ইয়ারবাড"),
      connectivity: "Bluetooth 5.3",
      anc: no,
      playtime: b("Up to 24 hours with case", "কেসসহ সর্বোচ্চ 24 ঘণ্টা"),
      port: "USB-C",
    },
    "SMP-HVE",
    [
      [{ color: "Pearl" }, 1890, 1590, 25],
      [{ color: "Midnight" }, 1890, 1590, 3],
    ],
    { featured: true },
  ),
  sample(
    "p10",
    "audio",
    "honor",
    b("HONOR noise-cancelling earbuds", "HONOR নয়েজ-ক্যান্সেলিং ইয়ারবাড"),
    b("Quieter calls on noisy roads.", "ব্যস্ত রাস্তাতেও শান্ত কল।"),
    { type: "earbuds", img: "earbuds-blue" },
    {
      type: b("Earbuds", "ইয়ারবাড"),
      connectivity: "Bluetooth 5.4",
      anc: yes,
      playtime: b("Up to 30 hours with case", "কেসসহ সর্বোচ্চ 30 ঘণ্টা"),
      port: "USB-C",
    },
    "SMP-HNE",
    [
      [{ color: "Glacier" }, 4990, null, 7],
      [{ color: "Midnight" }, 4990, null, 9],
    ],
  ),

  sample(
    "p11",
    "smartwatches",
    "honor",
    b("HONOR round smartwatch", "HONOR রাউন্ড স্মার্টওয়াচ"),
    b("A round AMOLED watch that takes calls.", "কল ধরা যায় এমন গোল AMOLED ঘড়ি।"),
    { type: "watch", round: true, img: "watch-round" },
    { display: "1.43″ AMOLED", calling: yes, battery: b("Up to 10 days", "সর্বোচ্চ 10 দিন"), compat: "Android, iOS" },
    "SMP-HNW",
    [
      [{ color: "Midnight" }, 7990, 6990, 8],
      [{ color: "Teal" }, 7990, 6990, 5],
    ],
    { featured: true },
  ),
  sample(
    "p12",
    "smartwatches",
    "havit",
    b("Havit square fitness watch", "Havit স্কয়ার ফিটনেস ওয়াচ"),
    b("A light everyday watch for steps and sport.", "হাঁটা ও খেলাধুলার জন্য হালকা ঘড়ি।"),
    { type: "watch", img: "watch-square" },
    { display: "1.83″ TFT", calling: no, battery: b("Up to 7 days", "সর্বোচ্চ 7 দিন"), compat: "Android, iOS" },
    "SMP-HVW",
    [
      [{ color: "Midnight" }, 2490, null, 20],
      [{ color: "Pearl" }, 2490, null, 12],
      [{ color: "Sunbeam" }, 2490, 2190, 4],
    ],
    { featured: true },
  ),

  sample(
    "p13",
    "accessories",
    "havit",
    b("65W GaN fast charger", "65W GaN ফাস্ট চার্জার"),
    b("Charges a phone and a laptop from one plug.", "এক প্লাগেই ফোন ও ল্যাপটপ চার্জ।"),
    { type: "charger", img: "charger" },
    {
      type: b("Charger", "চার্জার"),
      output: "65W max",
      connector: "2× USB-C, 1× USB-A",
      compat: b("Phones, tablets, laptops", "ফোন, ট্যাব, ল্যাপটপ"),
    },
    "SMP-CHG",
    [
      [{ color: "Pearl" }, 2290, 1890, 30],
      [{ color: "Midnight" }, 2290, 1890, 16],
    ],
    { featured: true },
  ),
  sample(
    "p14",
    "accessories",
    "havit",
    b("20,000 mAh power bank", "20,000 mAh পাওয়ার ব্যাংক"),
    b("Days of phone charging in one brick.", "এক চার্জে কয়েক দিনের ব্যাকআপ।"),
    { type: "powerbank", img: "powerbank" },
    {
      type: b("Power bank", "পাওয়ার ব্যাংক"),
      output: "22.5W",
      connector: "USB-C, USB-A",
      compat: b("Phones, earbuds, watches", "ফোন, ইয়ারবাড, ঘড়ি"),
    },
    "SMP-PWB",
    [
      [{ color: "Midnight" }, 2490, null, 22],
      [{ color: "Glacier" }, 2490, null, 9],
    ],
    { featured: true },
  ),
  sample(
    "p15",
    "accessories",
    "havit",
    b("Braided 3-in-1 charging cable", "ব্রেইডেড ৩-ইন-১ চার্জিং ক্যাবল"),
    b("One tough cable for three kinds of device.", "তিন ধরনের ডিভাইসের জন্য একটি মজবুত ক্যাবল।"),
    { type: "cable", img: "cable" },
    { type: b("Cable", "ক্যাবল"), connector: "USB-A – USB-C, Lightning, Micro-USB", material: b("Braided nylon", "ব্রেইডেড নাইলন"), compat: b("Phones, tablets, earbuds", "ফোন, ট্যাব, ইয়ারবাড") },
    "SMP-CBL",
    [
      [{ color: "Midnight" }, 590, 450, 60],
      [{ color: "Teal" }, 590, 450, 40],
    ],
  ),
  sample(
    "p16",
    "accessories",
    "havit",
    b("Shockproof phone case", "শকপ্রুফ ফোন কেস"),
    b("Raised edges guard the camera and screen.", "উঁচু কিনারা ক্যামেরা ও স্ক্রিন রক্ষা করে।"),
    { type: "case", img: "case" },
    { type: b("Case", "কেস"), compat: b("Selected phone models", "নির্বাচিত ফোন মডেল") },
    "SMP-CSE",
    [
      [{ color: "Glacier" }, 690, null, 35],
      [{ color: "Sunbeam" }, 690, null, 15],
      [{ color: "Midnight" }, 690, null, 0],
    ],
  ),
];
