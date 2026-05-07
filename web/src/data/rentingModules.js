// Renting category and modules — imported by educationModules.js
export const rentingCategory = {
  id: "renting",
  title: "Renting Smart",
  description:
    "Find the right rental, avoid traps, and rent within your budget",
  icon: "🔑",
};

export const rentingModules = [
  {
    id: "how-much-rent-afford",
    title: "How to calculate how much rent you can afford",
    isPremium: false,
    content: {
      simple:
        "A safe rule is to spend no more than 30% of your monthly take-home pay on rent. This leaves enough for food, transport, savings, and emergencies. If you earn R15,000, your rent should be R4,500 or less.",
      realLife:
        "Thabo earns R18,000 per month. He found a flat he loves for R7,000. That is 39% of his income. After rent, he only has R11,000 left for everything else. He ran out of money before month end every month. He moved to a R5,000 flat and finally started saving.",
      whatToDo: [
        "Calculate 30% of your monthly income — that is your safe rent limit",
        "Include utilities in your budget (water, electricity, internet)",
        "Save at least 2 months rent as deposit before looking",
        "Leave room in your budget for food, transport, and emergencies",
      ],
      whatNotToDo: [
        "Do not spend more than 30–35% of income on rent",
        "Do not forget utilities and other monthly costs",
        "Do not sign a lease you cannot afford hoping things will improve",
        "Do not move in without a savings buffer",
      ],
      solution:
        "Calculate your safe rent limit before you start searching. Stick to it. A smaller, affordable flat is better than a big flat you cannot sustain.",
      smartTip:
        "If rent + utilities + other fixed costs exceeds 60% of income, you are in the danger zone. Review your budget urgently.",
    },
  },
  {
    id: "what-to-check-before-signing-lease",
    title: "What to check before signing a lease",
    isPremium: false,
    content: {
      simple:
        "A lease is a legal contract. Once you sign, you are bound by it. Before signing, read every clause carefully. Check the deposit amount, notice period, what happens if things break, and whether pets are allowed.",
      realLife:
        "Nomsa signed a lease quickly because she was excited. Six months later she needed to leave for a new job. The lease required 2 months notice and a penalty. She had to pay R14,000 to break the lease early. She had not read the early termination clause.",
      whatToDo: [
        "Read the full lease before signing — every page",
        "Check the notice period (usually 1–2 months)",
        "Confirm the deposit amount and conditions for getting it back",
        "Ask about maintenance responsibilities — who fixes what",
      ],
      whatNotToDo: [
        "Do not sign a lease you have not fully read",
        "Do not assume verbal promises count — if it is not written, it does not count",
        "Do not pay a deposit without a written receipt",
        "Do not skip the move-in inspection checklist",
      ],
      solution:
        "Before signing, make a list of questions. Read the full lease. Ask a trusted person to review it. Document the property condition on move-in day with photos.",
      smartTip:
        "Always do a written inspection checklist with your landlord on move-in day. Sign it together. This protects your deposit when you leave.",
    },
  },
  {
    id: "rental-deposit-guide",
    title: "The rental deposit — how it works and how to get it back",
    isPremium: false,
    content: {
      simple:
        "A rental deposit is money you pay upfront — usually 1 to 2 months rent — that the landlord holds as security. You get it back when you leave, provided you leave the property in the same condition you found it.",
      realLife:
        "Michael paid a R6,000 deposit. When he moved out, the landlord claimed the oven was broken and deducted R3,500. Michael had photos from move-in day showing the oven was already broken before he moved in. He showed these to the landlord and got his full deposit back.",
      whatToDo: [
        "Photograph every room, appliance, and wall on move-in day",
        "Complete a detailed inspection checklist signed by both parties",
        "Keep all receipts and communication in writing",
        "Give proper written notice before moving out",
      ],
      whatNotToDo: [
        "Do not assume the deposit is automatically returned",
        "Do not skip the move-in inspection",
        "Do not pay a deposit in cash without a written receipt",
        "Do not damage the property and expect to get your deposit back",
      ],
      solution:
        "Treat move-in day as a business transaction. Document everything. The landlord has 14 days to return your deposit after you vacate. If they fail to, you can approach the Rental Housing Tribunal.",
      smartTip:
        "Under South African law, landlords must keep your deposit in an interest-bearing account. You are entitled to the interest when you leave.",
    },
  },
  {
    id: "tenants-rights-south-africa",
    title: "Know your rights as a tenant in South Africa",
    isPremium: false,
    content: {
      simple:
        "As a tenant, you have legal rights under the Rental Housing Act. Landlords cannot evict you without a court order. They cannot enter your home without notice. They must maintain the property in a liveable condition.",
      realLife:
        "Zanele's landlord tried to remove her furniture from the flat when she was one month behind on rent. This is illegal. Landlords cannot do this — they must go to court first. Zanele knew her rights, contacted the Rental Housing Tribunal, and had her belongings returned.",
      whatToDo: [
        "Know that your landlord needs a court order to evict you",
        "Report maintenance issues in writing — the landlord must fix them",
        "Contact the Rental Housing Tribunal if your rights are violated",
        "Know that the landlord must give at least 24 hours notice before entering",
      ],
      whatNotToDo: [
        "Do not allow illegal eviction or removal of your belongings",
        "Do not ignore your responsibilities — pay rent on time and maintain the property",
        "Do not withhold rent without legal advice even if things are broken",
        "Do not allow the landlord to enter without prior notice",
      ],
      solution:
        "If you believe your rights are being violated, contact the Rental Housing Tribunal in your province. It is free and designed to resolve landlord-tenant disputes without going to court.",
      smartTip:
        "Always communicate rental issues in writing (WhatsApp, email). Written records protect you if a dispute arises.",
    },
  },
];
