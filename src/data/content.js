const b = (en, bn) => ({ en, bn });

export const defaultSettings = {
  phone: "01711-355143",
  email: "info@mypowerbd.com",
  address: b("House 117, Road 9/A, Dhanmondi, Dhaka, Bangladesh", "হাউস ১১৭, রোড ৯/এ, ধানমন্ডি, ঢাকা, বাংলাদেশ"),
  notice: b("Message or call us today for the best deal", "সেরা ডিল পেতে আজই মেসেজ করুন"),
  // Demo values. MyPower must confirm all of these before launch.
  feeDhaka: 80,
  feeOutside: 150,
  feeBattery: "", // empty means "confirmed by phone"
  payCod: true,
  payOnline: true,
  payEmi: true,
  emiCharge: 0, // % added to the financed amount in the calculator
  emiPartner: b("", ""), // bank or partner names, shown once agreed
  emiNotes: b("", ""), // who can apply and which papers are needed
  emiMonths: "3, 6, 9, 12",
  lowStock: 5,
  // Empty means "off". These need MyPower's approval, so they start off.
  batteryAdvance: "", // ৳ to confirm a battery order. The planning notes mention ৳1,000.
  vat: "", // %
  pickup: false, // collect from a branch
  orderPrefix: "MP",
  maxCompare: 4,
  hours: b("", ""),
  social: { facebook: "", instagram: "", youtube: "", tiktok: "" },
  // Tracking loads only when an ID is set and the visitor agrees.
  ga4: "",
  pixel: "",
  searchConsole: "",
};

export const seedBranches = [
  {
    id: "hq",
    code: "DHK-01",
    name: b("Head office", "হেড অফিস"),
    address: b("House 117, Road 9/A, Dhanmondi, Dhaka", "হাউস ১১৭, রোড ৯/এ, ধানমন্ডি, ঢাকা"),
    phone: "01711-355143",
    email: "info@mypowerbd.com",
    hours: b("", ""), // shown once confirmed
    services: b("Sales, warranty support", "বিক্রয়, ওয়ারেন্টি সাপোর্ট"),
    lat: "",
    lng: "",
    manager: "",
    active: true,
  },
];

export const seedCoupons = [
  { id: "c1", code: "WELCOME5", type: "percent", value: 5, minOrder: 1000, maxDiscount: 1000, active: true, start: "", end: "", limit: null, categories: [] },
  { id: "c2", code: "RIDE2000", type: "fixed", value: 2000, minOrder: 150000, maxDiscount: null, active: true, start: "", end: "", limit: null, categories: ["lithium-batteries"] },
];

export const seedFaqs = [
  {
    id: "f1",
    topic: b("Batteries", "ব্যাটারি"),
    q: b("Which battery fits my easy-bike?", "আমার ইজি বাইকে কোন ব্যাটারি লাগবে?"),
    a: b(
      "Match the voltage first. A 51.2V pack and a 64V pack are not interchangeable, so check the rating on your motor controller. After that, a higher Ah stores more energy. Measure the battery bay too: the packs are 700, 840 and 955 mm long.",
      "প্রথমে ভোল্টেজ মিলিয়ে নিন। 51.2V আর 64V ব্যাটারি একটির বদলে আরেকটি ব্যবহার করা যায় না, তাই কন্ট্রোলারের রেটিং দেখে নিন। এরপর Ah যত বেশি, শক্তি তত বেশি জমা থাকে। ব্যাটারি রাখার জায়গাটিও মাপুন: দৈর্ঘ্য 700, 840 ও 955 মিমি।",
    ),
  },
  {
    id: "f2",
    topic: b("Batteries", "ব্যাটারি"),
    q: b("How long does charging take?", "চার্জ হতে কত সময় লাগে?"),
    a: b(
      "On a 30A charger, the 178Ah packs take about 6–7 hours and the 206Ah pack takes about 7–8 hours.",
      "30A চার্জারে 178Ah ব্যাটারিতে প্রায় ৬–৭ ঘণ্টা এবং 206Ah ব্যাটারিতে প্রায় ৭–৮ ঘণ্টা লাগে।",
    ),
  },
  {
    id: "f3",
    topic: b("Batteries", "ব্যাটারি"),
    q: b("What guarantee do MyPower batteries carry?", "মাই পাওয়ার ব্যাটারিতে কত দিনের গ্যারান্টি?"),
    a: b(
      "30 months guarantee plus 20 months warranty. The written terms explain what each part covers.",
      "৩০ মাস গ্যারান্টি এবং ২০ মাস ওয়ারেন্টি। কোনটিতে কী কী পাওয়া যাবে তা লিখিত শর্তে থাকবে।",
    ),
  },
  {
    id: "f4",
    topic: b("Orders", "অর্ডার"),
    q: b("Do I need an account to order?", "অর্ডার করতে অ্যাকাউন্ট লাগবে?"),
    a: b(
      "No. Give your name, mobile number and address at checkout. Orders you place on this device are also listed on the Track order page.",
      "না। চেকআউটে নাম, মোবাইল নম্বর ও ঠিকানা দিলেই হবে। এই ডিভাইসে করা অর্ডারগুলো অর্ডার ট্র্যাক পেজেও দেখা যায়।",
    ),
  },
  {
    id: "f5",
    topic: b("Orders", "অর্ডার"),
    q: b("How do I track an order?", "অর্ডার ট্র্যাক করব কীভাবে?"),
    a: b(
      "Open Track order, then enter the order number and the mobile number you used.",
      "অর্ডার ট্র্যাক পেজে অর্ডার নম্বর ও অর্ডারের মোবাইল নম্বর দিন।",
    ),
  },
  {
    id: "f6",
    topic: b("Payment", "পেমেন্ট"),
    q: b("Can I pay by EMI?", "কিস্তিতে কেনা যাবে?"),
    a: b(
      "You can send an EMI request for any product. Our team calls you to discuss the terms. A request is not an approval; the financing partner decides.",
      "যেকোনো পণ্যের জন্য EMI অনুরোধ পাঠাতে পারেন। আমাদের টিম কল করে শর্ত জানাবে। অনুরোধ মানেই অনুমোদন নয়; সিদ্ধান্ত ফাইন্যান্সিং পার্টনারের।",
    ),
  },
];

/** `review` shows the page with a note that the text is not final. `published` removes the note. `hidden` takes the page away. */
const policyText = {
  terms: {
    title: b("Terms & conditions", "শর্তাবলি"),
    body: [
      [
        b("Orders", "অর্ডার"),
        b(
          "An order is confirmed when our team contacts you and accepts it. Prices and stock are checked again when you place the order.",
          "আমাদের টিম যোগাযোগ করে গ্রহণ করলে অর্ডার নিশ্চিত হয়। অর্ডার দেওয়ার সময় দাম ও স্টক আবার যাচাই করা হয়।",
        ),
      ],
      [
        b("Product information", "পণ্যের তথ্য"),
        b(
          "Battery dimensions, weight and charging times are approximate. Confirm voltage and fit before you buy.",
          "ব্যাটারির মাপ, ওজন ও চার্জিং সময় আনুমানিক। কেনার আগে ভোল্টেজ ও মাপ মিলিয়ে নিন।",
        ),
      ],
    ],
  },
  privacy: {
    title: b("Privacy policy", "গোপনীয়তা নীতি"),
    body: [
      [
        b("What we collect", "আমরা যা সংগ্রহ করি"),
        b(
          "Your name, mobile number, address and order details, so we can deliver and support your order.",
          "নাম, মোবাইল নম্বর, ঠিকানা ও অর্ডারের তথ্য, যাতে পণ্য পৌঁছানো ও সেবা দেওয়া যায়।",
        ),
      ],
      [
        b("What we never store", "আমরা যা সংরক্ষণ করি না"),
        b(
          "Card numbers and wallet PINs. Payments are handled on the payment provider's own page.",
          "কার্ড নম্বর ও ওয়ালেট পিন। পেমেন্ট হয় পেমেন্ট প্রোভাইডারের নিজস্ব পেজে।",
        ),
      ],
    ],
  },
  delivery: {
    title: b("Delivery policy", "ডেলিভারি নীতি"),
    body: [
      [
        b("Phones and accessories", "ফোন ও এক্সেসরিজ"),
        b(
          "The delivery charge depends on whether the address is inside Dhaka and is shown before you place the order.",
          "ঠিকানা ঢাকার ভেতরে নাকি বাইরে তার ওপর চার্জ নির্ভর করে এবং অর্ডারের আগেই দেখানো হয়।",
        ),
      ],
      [
        b("Lithium batteries", "লিথিয়াম ব্যাটারি"),
        b(
          "Batteries weigh 72 to 102 kg, so our team confirms the delivery method and charge with you by phone.",
          "ব্যাটারির ওজন 72 থেকে 102 কেজি, তাই ডেলিভারির পদ্ধতি ও চার্জ আমাদের টিম ফোনে নিশ্চিত করে।",
        ),
      ],
    ],
  },
  returns: {
    title: b("Return & refund policy", "রিটার্ন ও রিফান্ড নীতি"),
    body: [
      [
        b("Check on delivery", "ডেলিভারির সময় দেখে নিন"),
        b(
          "Check the product when it arrives and tell us at once if it is damaged or wrong.",
          "পণ্য হাতে পেয়ে দেখে নিন। ক্ষতিগ্রস্ত বা ভুল পণ্য হলে সঙ্গে সঙ্গে জানান।",
        ),
      ],
      [
        b("Time limits", "সময়সীমা"),
        b(
          "Return periods for each category will be published here once approved.",
          "অনুমোদনের পর প্রতিটি ক্যাটাগরির রিটার্নের সময়সীমা এখানে থাকবে।",
        ),
      ],
    ],
  },
  warranty: {
    title: b("Warranty terms", "ওয়ারেন্টির শর্ত"),
    body: [
      [
        b("MyPower batteries", "মাই পাওয়ার ব্যাটারি"),
        b("30 months guarantee plus 20 months warranty, 50 months in total.", "৩০ মাস গ্যারান্টি ও ২০ মাস ওয়ারেন্টি, মোট ৫০ মাস।"),
      ],
      [
        b("To make a claim", "দাবি করতে"),
        b(
          "Keep your invoice and serial number. Register the product, then send a claim with a short description of the problem.",
          "ইনভয়েস ও সিরিয়াল নম্বর রেখে দিন। পণ্য রেজিস্টার করুন, তারপর সমস্যার বিবরণসহ দাবি পাঠান।",
        ),
      ],
    ],
  },
};

export const seedPages = Object.entries(policyText).map(([id, p]) => ({
  id,
  title: p.title,
  body: p.body.map(([heading, text]) => ({ heading, text })),
  status: "review",
  seoTitle: b("", ""),
  seoText: b("", ""),
}));

export const orderStatuses = {
  pending: b("New", "নতুন"),
  confirmed: b("Confirmed", "নিশ্চিত"),
  processing: b("Processing", "প্রস্তুত হচ্ছে"),
  ready: b("Ready to send", "পাঠানোর জন্য প্রস্তুত"),
  shipped: b("Shipped", "পাঠানো হয়েছে"),
  delivered: b("Delivered", "ডেলিভারি সম্পন্ন"),
  pickup: b("Ready for pickup", "সংগ্রহের জন্য প্রস্তুত"),
  completed: b("Picked up", "সংগ্রহ করা হয়েছে"),
  cancelled: b("Cancelled", "বাতিল"),
  return_requested: b("Return requested", "রিটার্নের অনুরোধ"),
  returned: b("Returned", "ফেরত এসেছে"),
};
const flows = {
  delivery: ["pending", "confirmed", "processing", "ready", "shipped", "delivered"],
  pickup: ["pending", "confirmed", "processing", "pickup", "completed"],
};
export const orderFlow = (order) => flows[order.fulfilment ?? "delivery"];

/** The only moves an order may make. Stock already sent out can come back only through a return. */
export function nextStatuses(order) {
  const flow = orderFlow(order);
  const end = flow.at(-1);
  if (order.status === "return_requested") return ["returned", end];
  if (order.status === end) return ["return_requested"];
  const i = flow.indexOf(order.status);
  if (i < 0) return []; // cancelled and returned orders are finished
  const next = flow[i + 1];
  return order.status === "shipped" ? [next] : [next, "cancelled"];
}
/** These need a written reason and the permission `order.cancel`. */
export const reasonNeeded = ["cancelled", "return_requested", "returned"];
export const isOpen = (o) => ["pending", "confirmed", "processing", "ready", "pickup"].includes(o.status);
export const counts = (o) => !["cancelled", "returned"].includes(o.status);

export const paymentStatuses = {
  unpaid: b("Not paid yet", "এখনও পরিশোধ হয়নি"),
  partial: b("Partly paid", "আংশিক পরিশোধিত"),
  paid: b("Paid", "পরিশোধিত"),
  partially_refunded: b("Partly refunded", "আংশিক ফেরত"),
  refunded: b("Refunded", "টাকা ফেরত দেওয়া হয়েছে"),
};
export const paymentMethods = {
  cod: b("Cash on delivery", "ক্যাশ অন ডেলিভারি"),
  online: b("Online payment", "অনলাইন পেমেন্ট"),
  emi: b("EMI request", "কিস্তির অনুরোধ"),
};
export const requestStatuses = {
  emi: ["submitted", "contacted", "documents pending", "sent to partner", "approved", "declined", "completed", "cancelled"],
  warranty: ["submitted", "under review", "approved", "rejected"],
  claim: ["submitted", "under review", "information requested", "approved", "in service", "resolved", "rejected", "closed"],
  enquiry: ["new", "contacted", "converted", "closed"],
};
export const statusBn = {
  submitted: "জমা হয়েছে",
  contacted: "যোগাযোগ হয়েছে",
  "documents pending": "কাগজপত্র বাকি",
  "sent to partner": "পার্টনারের কাছে",
  approved: "অনুমোদিত",
  declined: "নাকচ",
  "under review": "যাচাই চলছে",
  rejected: "নাকচ",
  "in service": "সার্ভিসে",
  resolved: "সমাধান হয়েছে",
  new: "নতুন",
  converted: "অর্ডার হয়েছে",
  closed: "বন্ধ",
  completed: "সম্পন্ন",
  cancelled: "বাতিল",
  "information requested": "আরও তথ্য দরকার",
};
