import { searchProducts } from "@/lib/search";
import { taka } from "@/lib/utils";

/**
 * The demo shop assistant. It runs in the browser, uses rules instead of an AI model, and only answers from shop data,
 * so it cannot invent a price or a promise.
 *
 * To connect a real AI model, replace the body of `askAssistant` with a request to your own server and return the same
 * shape: { text, products?, links?, chips?, add? }. Keep the model's API key on the server, never in this file.
 */
export async function askAssistant(message, shop, memory) {
  await new Promise((r) => setTimeout(r, 450));
  return reply(message, shop, memory);
}

const digits = (s) => s.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
const banglish = /\b(dam|daam|koto|kto|kemon|ache|achhe|chai|lagbe|kinbo|kinte|kisti|kivabe|kibhabe|korbo|dekhan|dekhao|bhalo|valo|somoy|apnader|amar|kon|konta|taka|joldi|ferot|hobe)\b/i;

/** Latin words must match whole words. Bangla words match anywhere, because endings attach to them. */
const has = (s, latin, bangla) => (latin && new RegExp(`\\b(${latin})\\b`, "i").test(s)) || (bangla && new RegExp(bangla).test(s));

const categoryWords = [
  ["lithium-batteries", "batter(y|ies)|lithium|lifepo4|easy.?bikes?|auto|rickshaw", "ব্যাটারি|লিথিয়াম|ইজি ?বাইক|অটো|রিকশা"],
  ["audio", "head ?phones?|ear ?(buds?|phones?)|audio|music", "হেডফোন|ইয়ারবাড|ইয়ারফোন|অডিও"],
  ["smartwatches", "(smart ?)?watch(es)?|ghori", "ঘড়ি|ওয়াচ"],
  ["accessories", "accessor(y|ies)|chargers?|power ?banks?|cables?|cases?|covers?", "এক্সেসরিজ|চার্জার|পাওয়ার ?ব্যাংক|ক্যাবল|কেস|কভার"],
  ["mobile-phones", "(smart|mobile )?phones?|mobiles?|android", "ফোন|মোবাইল"],
];
const typeWords = [
  ["earbuds", "ear ?buds?|ear ?phones?", "ইয়ারবাড|ইয়ারফোন"],
  ["headphones", "head ?phones?", "হেডফোন"],
  ["charger", "chargers?", "চার্জার"],
  ["powerbank", "power ?banks?", "পাওয়ার ?ব্যাংক"],
  ["cable", "cables?", "ক্যাবল"],
  ["case", "cases?|covers?", "কেস|কভার"],
];

const variantOf = (p) => p.variants.find((v) => v.stock > 0) ?? p.variants[0];
const priceOf = (p) => variantOf(p).sale ?? variantOf(p).price;

/** Reads "under 3000", "20k", "৩০ হাজার", "2 lakh". Numbers with a unit such as 64V or 206Ah are not money. */
function budgetOf(s) {
  const m = s.match(/(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|hajar|হাজার|lakh|lac|লাখ|taka|tk|bdt|টাকা|৳)?(?![\d,.]*\s*(?:v|volts?|ah|kwh|kg|mm|w|mah|months?|মাস|ভোল্ট)(?![a-z]))/i);
  if (!m) return null;
  const unit = (m[2] ?? "").toLowerCase();
  const n = +m[1].replace(/,/g, "") * (/^(k|thousand|hajar|হাজার)$/.test(unit) ? 1e3 : /^(lakh|lac|লাখ)$/.test(unit) ? 1e5 : 1);
  return n >= 300 && (unit || n >= 1000 || has(s, "under|below|within|budget|less|max", "মধ্যে|নিচে|কম|বাজেট")) ? n : null;
}

export function reply(raw, shop, memory = {}) {
  const { products: all, faqs, settings, lang, catalog } = shop;
  const { brands, top: categories } = catalog;
  const s = digits(raw).trim();
  const bn = /[\u0980-\u09FF]/.test(raw) || banglish.test(s) || (lang === "bn" && !/[a-z]{3,}/i.test(s));
  const t = (en, b) => (bn ? b : en);
  const pick = (v) => (v && typeof v === "object" ? (v[bn ? "bn" : "en"] ?? v.en) : v);
  const products = all.filter((p) => p.status === "published");
  const batteries = products.filter((p) => p.pack).sort((a, b) => a.pack.wh - b.pack.wh);
  const last = (memory.products ?? []).map((id) => products.find((p) => p.id === id)).filter(Boolean);

  const chips = {
    battery: t("Help me choose a battery", "ব্যাটারি বাছতে সাহায্য করুন"),
    compare: t("Compare the batteries", "ব্যাটারিগুলোর তুলনা করুন"),
    warranty: t("What is the warranty?", "ওয়ারেন্টি কত দিনের?"),
    delivery: t("How much is delivery?", "ডেলিভারি চার্জ কত?"),
    emi: t("Can I pay in instalments?", "কিস্তিতে কেনা যাবে?"),
    charge: t("How long does charging take?", "চার্জ হতে কত সময় লাগে?"),
    person: t("Talk to a person", "মানুষের সাথে কথা বলতে চাই"),
    phones: t("Show me phones", "মোবাইল ফোন দেখান"),
  };
  const person = [
    [t(`Call ${settings.phone}`, `কল করুন ${settings.phone}`), `tel:${settings.phone}`],
    ["WhatsApp", "whatsapp"],
  ];

  // What the message is about --------------------------------------------------
  const volts = s.match(/(\d+(?:\.\d+)?)\s*(?:v|volts?|ভোল্ট)(?![a-z])/i)?.[1];
  const amps = s.match(/(\d+)\s*(?:ah|অ্যাম্পিয়ার)/i)?.[1];
  const category = categoryWords.find(([, l, b]) => has(s, l, b))?.[0];
  const type = typeWords.find(([, l, b]) => has(s, l, b))?.[0];
  const brand = brands.find((b) => has(s, b.slug));
  // Known brands that are not in the shop, so "Samsung phone" gets an honest answer.
  const missing = !brand && s.match(/\b(samsung|xiaomi|redmi|realme|iphone|apple|oneplus|nokia|motorola|infinix|itel|poco|google pixel|jbl|sony|anker|baseus)\b/i)?.[0];
  const budget = budgetOf(s);
  const matchVolts = volts && batteries.filter((p) => Math.floor(p.pack.volts) === Math.floor(+volts));
  const exact = batteries.filter((p) => (!volts || matchVolts.includes(p)) && (!amps || p.pack.ah === +amps));
  const subject = (volts || amps) && exact.length === 1 ? exact[0] : last.length === 1 ? last[0] : null;

  // Small talk ----------------------------------------------------------------
  if (s.length < 30 && has(s, "hi|hello|hey|salam|assalamu.*|good (morning|evening|afternoon)", "হ্যালো|হাই|সালাম|আসসালামু"))
    return {
      text: t(
        "Hello! I can help you choose a battery, find a product, or explain warranty, delivery and instalments. What do you need?",
        "আসসালামু আলাইকুম! ব্যাটারি বাছাই, পণ্য খোঁজা, ওয়ারেন্টি, ডেলিভারি বা কিস্তি নিয়ে সাহায্য করতে পারি। কী জানতে চান?",
      ),
      chips: [chips.battery, chips.phones, chips.warranty],
    };
  if (s.length < 40 && has(s, "thanks?|thank you|thx|dhonnobad", "ধন্যবাদ"))
    return { text: t("You are welcome. Anything else?", "আপনাকেও ধন্যবাদ। আর কিছু জানতে চান?"), chips: [chips.delivery, chips.person] };

  // Actions -------------------------------------------------------------------
  if (has(s, "add (it|this|that|one)?.*(cart|bag)|buy (it|this|that)|(i will|i'll) take it", "কার্টে|এটা (নেব|কিনব)|এটি (নেব|কিনব)")) {
    const target = (volts || amps) && exact.length === 1 ? exact[0] : last.length === 1 ? last[0] : null;
    if (target) return { add: { product: target, variant: variantOf(target) }, bn, products: [target.id], quietProducts: true };
    return {
      text: t("Which one should I add? Use the button under the product you want.", "কোনটি যোগ করব? পছন্দের পণ্যের নিচের বোতামটি চাপুন।"),
      products: (last.length ? last : batteries).map((p) => p.id),
    };
  }
  if (has(s, "track(ing)?|where.*order|order status|my order", "ট্র্যাক|অর্ডার.*কোথায়|আমার অর্ডার"))
    return {
      text: t(
        "Enter your order number and the mobile number you ordered with on the tracking page. I cannot open orders here, to keep them private.",
        "ট্র্যাকিং পেজে অর্ডার নম্বর ও যে মোবাইল নম্বরে অর্ডার করেছেন সেটি দিন। গোপনীয়তার জন্য আমি এখানে অর্ডার দেখাতে পারি না।",
      ),
      links: [[t("Track order", "অর্ডার ট্র্যাক"), "/track"]],
    };
  if (has(s, "human|person|agent|call|contact|phone number|whatsapp|address|location|branch(es)?|office|showroom|email|kothay|thikana", "মানুষ|যোগাযোগ|কল |ঠিকানা|শাখা|অফিস|শোরুম|হোয়াটসঅ্যাপ|ফোন নম্বর|ইমেইল"))
    return {
      text: t(
        `Our team is on ${settings.phone}. The head office is at ${settings.address.en}.`,
        `আমাদের টিমের নম্বর ${settings.phone}। হেড অফিস: ${settings.address.bn}।`,
      ),
      links: [...person, [t("Branches", "শাখা"), "/branches"]],
    };

  // Service questions -----------------------------------------------------------
  if (has(s, "emi|instal?lments?|monthly|kisti", "কিস্তি|ইএমআই|মাসিক")) {
    const p = subject ?? (category === "lithium-batteries" ? batteries[0] : null);
    if (!p)
      return {
        text: t(
          "Yes, you can ask for instalments. Work out a monthly amount in the calculator, then send a request and we will call you. The financing partner sets the final terms.",
          "হ্যাঁ, কিস্তির জন্য অনুরোধ করা যায়। ক্যালকুলেটরে মাসিক হিসাব দেখে অনুরোধ পাঠান, আমরা কল করব। চূড়ান্ত শর্ত ঠিক করে ফাইন্যান্সিং পার্টনার।",
        ),
        links: [[t("Open the EMI calculator", "EMI ক্যালকুলেটর খুলুন"), "/emi"]],
        chips: [chips.battery],
      };
    const down = Math.round(priceOf(p) * 0.2);
    const month = ((priceOf(p) - down) * (1 + (settings.emiCharge || 0) / 100)) / 6;
    return {
      text: t(
        `For the ${p.name.en}: ${taka(down)} down (20%), then about ${taka(month)} a month for 6 months. ${settings.emiCharge > 0 ? `This includes an indicative ${settings.emiCharge}% charge.` : "Bank or partner charges are not included."} The financing partner sets the final terms.`,
        `${p.name.bn}: ডাউন পেমেন্ট ${taka(down)} (20%), তারপর ৬ মাস প্রতি মাসে আনুমানিক ${taka(month)}। ${settings.emiCharge > 0 ? `আনুমানিক ${settings.emiCharge}% চার্জসহ।` : "ব্যাংক বা পার্টনারের চার্জ যোগ করা হয়নি।"} চূড়ান্ত শর্ত ঠিক করে ফাইন্যান্সিং পার্টনার।`,
      ),
      links: [[t("Change the amounts", "হিসাব বদলান"), `/emi?product=${p.id}`]],
      products: [p.id],
      quietProducts: true,
    };
  }
  if (has(s, "warranty|guarantee|garanti|waranti|claim|repair|broken|damaged?", "ওয়ারেন্টি|গ্যারান্টি|নষ্ট|মেরামত"))
    return {
      text: t(
        `MyPower batteries carry 30 months guarantee plus 20 months warranty. For other products it depends on the item. You can register a product or make a claim online.`,
        `মাই পাওয়ার ব্যাটারিতে ৩০ মাস গ্যারান্টি ও ২০ মাস ওয়ারেন্টি। অন্য পণ্যে তা পণ্যভেদে আলাদা। অনলাইনেই পণ্য রেজিস্টার বা দাবি করা যায়।`,
      ),
      links: [
        [t("Make a claim", "দাবি করুন"), "/support?tab=claim"],
        [t("Warranty terms", "ওয়ারেন্টির শর্ত"), "/policy/warranty"],
      ],
    };
  if (has(s, "return|refund|exchange|ferot", "রিটার্ন|রিফান্ড|ফেরত|বদল"))
    return {
      text: t("Our returns page explains when you can return a product and how refunds work.", "কখন পণ্য ফেরত দেওয়া যায় এবং রিফান্ড কীভাবে হয়, তা রিটার্ন পেজে লেখা আছে।"),
      links: [[t("Returns & refunds", "রিটার্ন ও রিফান্ড"), "/policy/returns"], ...person],
    };
  if (has(s, "deliver(y|ed)?|shipping|courier|ship", "ডেলিভারি|কুরিয়ার|পাঠা"))
    return {
      text: t(
        `Delivery is ${taka(settings.feeDhaka)} in Dhaka and ${taka(settings.feeOutside)} elsewhere. ${settings.feeBattery === "" ? "For batteries, our team confirms the delivery and its charge by phone." : `Battery delivery is ${taka(settings.feeBattery)}.`}`,
        `ডেলিভারি চার্জ ঢাকায় ${taka(settings.feeDhaka)}, ঢাকার বাইরে ${taka(settings.feeOutside)}। ${settings.feeBattery === "" ? "ব্যাটারির ডেলিভারি ও চার্জ আমাদের টিম ফোনে নিশ্চিত করে।" : `ব্যাটারি ডেলিভারি ${taka(settings.feeBattery)}।`}`,
      ),
      links: [[t("Delivery policy", "ডেলিভারি নীতি"), "/policy/delivery"]],
      chips: [chips.warranty, chips.emi],
    };
  if (has(s, "pay|payment|cash|cod|bkash|nagad|card", "পেমেন্ট|ক্যাশ|বিকাশ|নগদ|কার্ড")) {
    const ways = [
      settings.payCod && t("cash on delivery", "ক্যাশ অন ডেলিভারি"),
      settings.payOnline && t("online payment", "অনলাইন পেমেন্ট"),
      settings.payEmi && t("an EMI request", "EMI অনুরোধ"),
    ].filter(Boolean);
    return { text: t(`At checkout you can choose: ${ways.join(", ")}.`, `চেকআউটে বেছে নিতে পারেন: ${ways.join(", ")}।`), chips: [chips.emi, chips.delivery] };
  }
  if (has(s, "range|mileage|how far|km|kilomet(er|re)s?|cycles?|water ?proof|life ?(span|time)", "কত কিলো|কিলোমিটার|মাইলেজ|সাইকেল|ওয়াটারপ্রুফ|কত দূর"))
    return {
      text: t(
        "I do not have a confirmed figure for that, so I will not guess. Our team can answer for your easy-bike.",
        "এ বিষয়ে নিশ্চিত তথ্য আমার কাছে নেই, তাই অনুমান করছি না। আপনার ইজি বাইকের জন্য আমাদের টিম সঠিক উত্তর দিতে পারবে।",
      ),
      links: person,
    };
  if (type !== "charger" && has(s, "charg(e|es|ing)|full charge", "চার্জ") && (has(s, "long|time|hours?|take", "সময়|ঘণ্টা|কতক্ষণ") || category === "lithium-batteries")) {
    const list = subject?.pack ? [subject] : batteries;
    return {
      text:
        t("On a 30A charger:", "30A চার্জারে:") +
        list.map((p) => `\n${p.pack.volts}V ${p.pack.ah}Ah: ${t(`about ${p.pack.hours.join("–")} hours`, `প্রায় ${p.pack.hours.join("–")} ঘণ্টা`)}`).join(""),
      chips: [chips.battery, chips.warranty],
    };
  }

  // Batteries -------------------------------------------------------------------
  if (has(s, "compare|difference|versus|vs", "তুলনা|পার্থক্য") && (!category || category === "lithium-batteries"))
    return {
      text:
        t("The three batteries side by side:", "তিনটি ব্যাটারি পাশাপাশি:") +
        batteries.map((p) => `\n${p.pack.volts}V ${p.pack.ah}Ah: ${(p.pack.wh / 1000).toFixed(1)} kWh, ${p.pack.kg} kg, ${p.pack.len} mm, ${taka(priceOf(p))}`).join("") +
        t("\nMatch the voltage to your motor controller first.", "\nপ্রথমে কন্ট্রোলারের ভোল্টেজ মিলিয়ে নিন।"),
      products: batteries.map((p) => p.id),
      chips: ["51.2V", "64V", chips.charge],
    };
  if (volts && !matchVolts.length)
    return {
      text: t(
        `We do not list a ${volts}V battery. Ours are ${[...new Set(batteries.map((p) => `${p.pack.volts}V`))].join(" and ")}, and voltages are not interchangeable. Please check with our team before you buy.`,
        `${volts}V ব্যাটারি আমাদের তালিকায় নেই। আমাদের আছে ${[...new Set(batteries.map((p) => `${p.pack.volts}V`))].join(" ও ")}, এবং এক ভোল্টেজের বদলে অন্যটি ব্যবহার করা যায় না। কেনার আগে আমাদের টিমের সাথে কথা বলুন।`,
      ),
      links: person,
    };
  if ((volts || amps) && exact.length) {
    const top = exact.at(-1);
    return {
      text:
        exact.length === 1
          ? t(
              `The ${top.name.en} stores ${(top.pack.wh / 1000).toFixed(1)} kWh, weighs ${top.pack.kg} kg and is ${top.pack.len} mm long. It costs ${taka(priceOf(top))}. Check that your controller is rated ${top.pack.volts}V and the battery bay is long enough.`,
              `${top.name.bn}: শক্তি ${(top.pack.wh / 1000).toFixed(1)} kWh, ওজন ${top.pack.kg} kg, দৈর্ঘ্য ${top.pack.len} মিমি, দাম ${taka(priceOf(top))}। কন্ট্রোলার ${top.pack.volts}V কি না এবং ব্যাটারি রাখার জায়গা যথেষ্ট কি না দেখে নিন।`,
            )
          : t(
              `For a ${top.pack.volts}V controller there are ${exact.length} choices. ${exact[0].pack.ah}Ah costs less and is lighter. ${top.pack.ah}Ah stores more energy but is ${top.pack.len} mm long, so measure the battery bay.`,
              `${top.pack.volts}V কন্ট্রোলারের জন্য ${exact.length}টি ব্যাটারি আছে। ${exact[0].pack.ah}Ah দামে কম ও হালকা। ${top.pack.ah}Ah বেশি শক্তি জমা রাখে, তবে দৈর্ঘ্য ${top.pack.len} মিমি, তাই জায়গা মেপে নিন।`,
            ),
      products: exact.map((p) => p.id),
      chips: [chips.charge, chips.warranty, chips.emi],
    };
  }
  if (category === "lithium-batteries" && !budget && !has(s, "price|cost|how much|cheap(est)?|dam|daam|koto|all|show", "দাম|কত|সস্তা|সব|দেখান"))
    return {
      text: t(
        "Start with the voltage on your easy-bike's motor controller. Which one is it?",
        "প্রথমে আপনার ইজি বাইকের কন্ট্রোলারে লেখা ভোল্টেজ দেখুন। সেটি কত?",
      ),
      chips: ["51.2V", "64V", t("I am not sure", "নিশ্চিত নই"), chips.compare],
    };
  if (has(s, "not sure|don'?t know|do not know|jani ?na", "নিশ্চিত নই|জানি না"))
    return {
      text: t(
        "No problem. The rating is printed on the motor controller or the old battery's label. You can also send us a photo on WhatsApp and we will check it with you.",
        "সমস্যা নেই। কন্ট্রোলার বা পুরোনো ব্যাটারির লেবেলে ভোল্টেজ লেখা থাকে। চাইলে WhatsApp-এ ছবি পাঠান, আমরা মিলিয়ে দেব।",
      ),
      links: person,
    };

  // Price of what we were just talking about
  if (!category && !brand && !budget && subject && has(s, "price|cost|how much|stock|available|dam|daam|koto", "দাম|কত|স্টক|আছে"))
    return {
      text: t(
        `${subject.name.en}: ${taka(priceOf(subject))}, ${variantOf(subject).stock ? "in stock" : "out of stock"}.`,
        `${subject.name.bn}: ${taka(priceOf(subject))}, ${variantOf(subject).stock ? "স্টকে আছে" : "স্টক শেষ"}।`,
      ),
      products: [subject.id],
    };

  // Products by category, brand and budget ----------------------------------------
  if (missing && !brands.some((b) => has(s, b.slug))) {
    const names = brands.filter((b) => products.some((p) => p.brand === b.slug && (!category || p.category === category))).map((b) => b.name);
    const list = products.filter((p) => (category ? p.category === category : !p.pack)).slice(0, 3);
    return {
      text: t(
        `We do not list ${missing} right now.${names.length ? ` The brands we have here: ${names.join(", ")}.` : ""}`,
        `${missing} এখন আমাদের শপে নেই।${names.length ? ` এখানে আছে: ${names.join(", ")}।` : ""}`,
      ),
      products: list.map((p) => p.id),
      sampleNote: list.some((p) => p.sample),
      links: [person[1]],
    };
  }
  if (category || brand || budget || has(s, "offers?|discount|sale", "অফার|ছাড়")) {
    const sale = has(s, "offers?|discount|sale", "অফার|ছাড়");
    const pool = products.filter(
      (p) =>
        (!category || p.category === category) && (!type || p.art.type === type) && (!brand || p.brand === brand.slug) && (!sale || variantOf(p).sale != null),
    );
    const list = pool.filter((p) => !budget || priceOf(p) <= budget).sort((a, b) => (budget ? priceOf(b) - priceOf(a) : priceOf(a) - priceOf(b)));
    if (has(s, "cheap(est)?|lowest|sosta", "সস্তা|কম দাম")) list.sort((a, b) => priceOf(a) - priceOf(b));
    const all = category ? `/category/${category}` : brand ? `/brand/${brand.slug}` : sale ? "/offers" : "/shop";
    if (list.length)
      return {
        text: budget
          ? t(`Here is what fits within ${taka(budget)}:`, `${taka(budget)} এর মধ্যে যা আছে:`)
          : list.length === 1
            ? t(`I found one, at ${taka(priceOf(list[0]))}:`, `একটি পণ্য পেয়েছি, দাম ${taka(priceOf(list[0]))}:`)
            : t(`I found ${list.length} for you, from ${taka(Math.min(...list.map(priceOf)))}:`, `${list.length}টি পণ্য পেয়েছি, দাম শুরু ${taka(Math.min(...list.map(priceOf)))} থেকে:`),
        products: list.slice(0, 3).map((p) => p.id),
        sampleNote: list.slice(0, 3).some((p) => p.sample),
        links: [[t("See all", "সব দেখুন"), all]],
      };
    if (pool.length) {
      const cheapest = pool.sort((a, b) => priceOf(a) - priceOf(b))[0];
      return {
        text: t(
          `Nothing is under ${taka(budget)}. The lowest price is ${taka(priceOf(cheapest))}:`,
          `${taka(budget)} এর মধ্যে কিছু নেই। সবচেয়ে কম দাম ${taka(priceOf(cheapest))}:`,
        ),
        products: [cheapest.id],
      };
    }
    return {
      text: t("We have nothing like that in the shop right now.", "এ রকম কোনো পণ্য এখন শপে নেই।"),
      links: [[t("Shop all", "সব পণ্য"), "/shop"]],
      chips: categories.slice(0, 3).map((c) => pick(c.name)),
    };
  }

  // Anything else: the written FAQs, then a product search --------------------------
  const words = s.toLowerCase().match(/[\p{L}\p{M}\p{N}]{4,}/gu) ?? [];
  const best = faqs
    .map((f) => ({ f, n: words.filter((w) => `${f.q.en} ${f.q.bn}`.toLowerCase().includes(w)).length }))
    .sort((a, b) => b.n - a.n)[0];
  if (best?.n >= 2) return { text: pick(best.f.a), links: [[t("More questions", "আরও প্রশ্ন"), "/faq"]] };
  const found = searchProducts(products, s, catalog).slice(0, 3);
  if (found.length)
    return {
      text: t("Is this what you are looking for?", "এগুলোর কোনোটি খুঁজছেন?"),
      products: found.map((p) => p.id),
      sampleNote: found.some((p) => p.sample),
    };
  return {
    text: t(
      "I am a demo assistant and I do not know that one. I can help with products, prices, warranty, delivery and instalments, or you can ask our team.",
      "আমি একটি ডেমো অ্যাসিস্ট্যান্ট, এটির উত্তর আমার জানা নেই। পণ্য, দাম, ওয়ারেন্টি, ডেলিভারি ও কিস্তি নিয়ে সাহায্য করতে পারি, অথবা আমাদের টিমকে জিজ্ঞেস করুন।",
    ),
    links: person,
    chips: [chips.battery, chips.delivery],
  };
}
