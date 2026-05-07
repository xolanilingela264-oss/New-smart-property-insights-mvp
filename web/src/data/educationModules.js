import { rentingCategory, rentingModules } from "./rentingModules.js";

export const educationCategories = [
  {
    id: "first-time-buyers",
    title: "First-Time Buyers",
    description:
      "Everything you need to know before buying your first property",
    icon: "🏠",
  },
  rentingCategory,
  {
    id: "investors",
    title: "Investors",
    description: "Learn how property can build wealth and generate income",
    icon: "📈",
  },
  {
    id: "sellers",
    title: "Sellers",
    description: "Get the best price and avoid common selling mistakes",
    icon: "🏷️",
  },
  {
    id: "young-adults",
    title: "Young Adults / Starting Out",
    description: "Move out smart and avoid costly mistakes",
    icon: "🎯",
  },
  {
    id: "relocating",
    title: "Relocating / Finding Areas",
    description: "Choose the right location for your lifestyle",
    icon: "🗺️",
  },
  {
    id: "essential-knowledge",
    title: "Essential Property Knowledge",
    description: "Must-know topics every property person should understand",
    icon: "💡",
  },
];

export const educationModules = {
  "first-time-buyers": [
    {
      id: "what-is-home-loan",
      title: "What is a home loan and how does it work?",
      isPremium: false,
      content: {
        simple:
          "A home loan (also called a bond or mortgage) is money a bank lends you to help buy a property. You pay it back slowly over many years, usually 20 or 30 years. Each month, you pay a bit of the money back, plus extra money called interest.",
        realLife:
          "Sarah wants to buy a house that costs R800,000, but she only has R80,000 saved. The bank agrees to lend her R720,000. Now she can buy the house. Every month, she pays the bank about R7,200. Over 20 years, she will pay back all the money the bank lent her, plus interest.",
        whatToDo: [
          "Save up for a deposit first",
          "Check what you can afford before looking at houses",
          "Compare interest rates from different banks",
          "Understand what your monthly payment will be",
        ],
        whatNotToDo: [
          "Do not borrow the maximum amount the bank offers",
          "Do not skip reading the loan agreement",
          "Do not lie about your income to get approved",
          "Do not forget about other costs like rates and insurance",
        ],
        solution:
          "Before you apply for a home loan, use our calculator to see what you can really afford. Make sure the monthly payment fits comfortably in your budget, with room left for emergencies.",
        smartTip:
          "Even a slightly lower interest rate can save you thousands over 20 years. Always shop around and negotiate.",
      },
    },
    {
      id: "what-is-deposit",
      title: "What is a deposit and why does it matter?",
      isPremium: false,
      content: {
        simple:
          "A deposit is your own money that you put down first when buying a property. The bank then lends you the rest. Most banks want you to pay at least 10% of the property price as a deposit.",
        realLife:
          "John wants to buy a flat for R500,000. The bank asks for a 10% deposit, which is R50,000. John must save R50,000 of his own money. The bank will lend him the other R450,000.",
        whatToDo: [
          "Start saving early for your deposit",
          "Aim for at least 10% of the property price",
          "Keep your deposit money in a separate savings account",
          "A bigger deposit means lower monthly payments",
        ],
        whatNotToDo: [
          "Do not use all your savings for the deposit",
          "Do not borrow money for your deposit",
          "Do not forget you also need money for moving and legal costs",
          "Do not skip building an emergency fund first",
        ],
        solution:
          "Set a savings goal. If you want to buy in 2 years, work out how much you need to save each month. Cut unnecessary spending and track your progress.",
        smartTip:
          "The bigger your deposit, the less you borrow, and the less interest you pay over time.",
      },
    },
    {
      id: "hidden-costs",
      title: "Hidden costs people forget when buying a house",
      isPremium: false,
      content: {
        simple:
          "When you buy a property, the price you see is not the only cost. There are many extra costs people forget about, like transfer fees, bond registration, rates, insurance, and moving costs.",
        realLife:
          "Lisa bought a house for R600,000. She thought she only needed R60,000 for the deposit. But she also had to pay R25,000 in transfer fees, R8,000 for bond costs, R5,000 for a home inspection, and R10,000 to move. In total, she needed R108,000 just to get into the house.",
        whatToDo: [
          "Budget for legal and transfer fees (about 5-8% of property price)",
          "Include bond registration costs",
          "Set aside money for moving, painting, and repairs",
          "Remember monthly costs like rates, levies, and insurance",
        ],
        whatNotToDo: [
          "Do not assume the property price is your only expense",
          "Do not forget about monthly running costs",
          "Do not skip a proper home inspection",
          "Do not move in without an emergency fund left over",
        ],
        solution:
          "Before you make an offer, write down all the costs. Add up the deposit, transfer fees, moving costs, and monthly payments. Make sure you can afford all of it.",
        smartTip:
          "Budget for at least 10-15% extra on top of your deposit for all the hidden costs.",
      },
    },
    {
      id: "transfer-duties-explained",
      title: "Transfer duties and transfer costs explained",
      isPremium: false,
      content: {
        simple:
          "Transfer duty is a government tax you pay when buying property. Transfer costs are fees you pay to the lawyer who handles the transfer of ownership. Together, these can cost thousands of rands.",
        realLife:
          "Michael bought a property for R1,200,000. He paid R20,000 in transfer duty to the government, plus R18,000 to the transfer attorney for legal fees. He had not budgeted for this R38,000 and had to borrow from family.",
        whatToDo: [
          "Ask the seller or agent for an estimate of transfer costs upfront",
          "Include transfer duty in your budget",
          "Use online calculators to estimate transfer costs",
          "Understand that this is not optional - you must pay it",
        ],
        whatNotToDo: [
          "Do not assume transfer costs are included in the property price",
          "Do not wait until signing day to find out the costs",
          "Do not skip budgeting for it",
          "Do not think you can avoid paying it",
        ],
        solution:
          "When you find a property you like, immediately get a transfer cost estimate. Add it to your deposit budget so you know the real total cost.",
        smartTip:
          "First-time buyers buying property under a certain price may qualify for transfer duty exemptions. Ask the attorney.",
      },
    },
    {
      id: "bond-registration-costs",
      title: "Bond registration costs - what are they?",
      isPremium: false,
      content: {
        simple:
          "Bond registration costs are legal fees you pay to register your home loan with the Deeds Office. This makes your loan official. It usually costs around R5,000 to R15,000 depending on the loan amount.",
        realLife:
          "Thandi got approved for a R800,000 home loan. She was so happy. Then the bank told her she also needed R12,000 for bond registration fees. She did not have it saved and the sale almost fell through.",
        whatToDo: [
          "Budget for bond registration costs in advance",
          "Ask the bank for an estimate when applying for the loan",
          "Add this to your extra costs list",
          "Save for it separately from your deposit",
        ],
        whatNotToDo: [
          "Do not assume the bank pays for this",
          "Do not skip budgeting for it",
          "Do not wait until the last minute to find out",
          "Do not rely on the bank to tell you - ask upfront",
        ],
        solution:
          "When you get pre-approved for a loan, immediately ask the bank: What are the bond registration costs? Add that amount to your budget.",
        smartTip:
          "Bond registration costs are separate from transfer costs. You pay both.",
      },
    },
    {
      id: "why-rejected",
      title: "Why some people get rejected for a home loan",
      isPremium: false,
      content: {
        simple:
          "Banks look at your credit score, your income, and how much debt you already have. If you have bad credit, too much debt, or cannot prove your income, the bank may say no.",
        realLife:
          "Mike applied for a home loan but got rejected. He found out he had missed some credit card payments two years ago, and his credit score was low. He also had a car loan and personal loan, so the bank thought he already owed too much money.",
        whatToDo: [
          "Check your credit score before applying",
          "Pay off or reduce existing debt",
          "Make sure you have proof of steady income",
          "Fix any mistakes on your credit report",
        ],
        whatNotToDo: [
          "Do not apply for new credit cards before buying",
          "Do not miss any payments in the months before applying",
          "Do not change jobs right before applying",
          "Do not lie about your income or debts",
        ],
        solution:
          "Get a free credit report. Check if there are any errors. If your score is low, spend a few months paying bills on time and reducing debt before you apply.",
        smartTip:
          "Even small late payments can hurt your credit score. Set up automatic payments to never miss a due date.",
      },
    },
    {
      id: "renting-vs-buying",
      title: "Renting vs buying",
      isPremium: false,
      content: {
        simple:
          "Renting means you pay someone else to live in their property. You can move easily, but you build no wealth. Buying means you own the property and build wealth over time, but you are tied down and responsible for all repairs.",
        realLife:
          "Tom rents a flat for R6,000 a month. After 5 years, he has paid R360,000 and owns nothing. His friend Amy bought a flat. Her bond payment is R7,000 a month. After 5 years, she has paid R420,000, but she now owns part of the property and can sell it.",
        whatToDo: [
          "Rent if you need flexibility or are not sure where you want to live",
          "Buy if you plan to stay in one place for at least 5 years",
          "Compare the total cost of renting vs buying in your area",
          "Think about your lifestyle and future plans",
        ],
        whatNotToDo: [
          "Do not buy just because people say you should",
          "Do not rent forever if building wealth is important to you",
          "Do not rush into buying if you are not financially ready",
          "Do not forget to factor in maintenance costs when buying",
        ],
        solution:
          "Ask yourself: Will I stay here for at least 5 years? Can I afford the deposit and monthly payments? If yes, buying may be better. If no, renting gives you more freedom.",
        smartTip:
          "Buying builds wealth over time, but only if you can afford it and stay long enough.",
      },
    },
    {
      id: "questions-before-viewing",
      title: "Questions to ask before viewing a property",
      isPremium: false,
      content: {
        simple:
          "Before you waste time viewing a property, ask key questions like: What are the monthly rates and levies? Why is the seller moving? How old is the roof and geyser? Is there parking? What is included in the sale?",
        realLife:
          "Emma saw a beautiful house online. She drove 2 hours to view it, only to find out the levies were R3,500 a month—way more than she could afford. She wasted time and petrol because she did not ask upfront.",
        whatToDo: [
          "Ask about monthly costs (rates, levies, water, electricity)",
          "Find out why the seller is moving",
          "Ask when major repairs were last done (roof, plumbing, electrical)",
          "Confirm what is included (appliances, curtains, etc.)",
        ],
        whatNotToDo: [
          "Do not view a property without knowing the full monthly cost",
          "Do not assume all fixtures stay with the property",
          "Do not skip asking about major repairs",
          "Do not forget to ask about security and parking",
        ],
        solution:
          "Make a checklist of questions. Call or email the agent before you go view. This saves you time and helps you focus on properties you can actually afford.",
        smartTip:
          "The more questions you ask upfront, the fewer surprises you will have later.",
      },
    },
    {
      id: "buying-you-cannot-afford",
      title: "Buying a property you cannot actually afford",
      isPremium: false,
      content: {
        simple:
          "Many people buy properties they technically qualify for, but cannot comfortably afford. The bank may approve you, but that does not mean you can actually live well while paying the bond.",
        realLife:
          "James got approved for a R12,000 monthly bond payment. His salary was R35,000. After paying the bond, rates, and insurance, he had R18,000 left for everything else. He could not save, go out, or handle emergencies. He regretted buying such an expensive house.",
        whatToDo: [
          "Keep your bond payment under 30% of your gross income",
          "Calculate ALL monthly costs, not just the bond",
          "Make sure you can still save money every month",
          "Leave room in your budget for fun and emergencies",
        ],
        whatNotToDo: [
          "Do not max out your affordability",
          "Do not ignore other monthly costs",
          "Do not assume your salary will increase soon",
          "Do not let the bank decide what you can afford",
        ],
        solution:
          "Use the affordability calculator. If the bond payment feels tight, choose a cheaper property. Your quality of life matters more than a big house.",
        smartTip:
          "Just because the bank approves you does not mean you should borrow that much.",
      },
    },
    {
      id: "bad-area-selection",
      title: "Choosing the wrong area and regretting it later",
      isPremium: false,
      content: {
        simple:
          "The area you buy in matters as much as the house itself. A cheap house in a bad area can cost you in safety, resale value, commute time, and quality of life.",
        realLife:
          "Sophie bought a beautiful house 50km from work because it was cheap. She now spends 3 hours commuting every day, wastes R3,000 on petrol monthly, and feels exhausted. The area also has no shops or entertainment nearby.",
        whatToDo: [
          "Visit the area at different times of day and night",
          "Check commute times to work",
          "Look for shops, schools, hospitals, and transport nearby",
          "Ask locals about safety and the community",
        ],
        whatNotToDo: [
          "Do not buy based only on price",
          "Do not skip visiting the area first",
          "Do not ignore long commute times",
          "Do not assume all suburbs in a city are the same",
        ],
        solution:
          "Make a list of what matters most to you: work distance, safety, schools, nightlife, quiet, etc. Score each area. Pick the one with the highest score you can afford.",
        smartTip:
          "A slightly more expensive house in a great area is better than a cheap house in a bad area.",
      },
    },
    {
      id: "emotional-vs-smart-buying",
      title: "Emotional buying vs smart buying",
      isPremium: false,
      content: {
        simple:
          "Emotional buying is when you fall in love with a property and ignore red flags. Smart buying is when you check facts, compare options, and make decisions based on logic and budget.",
        realLife:
          "Lerato saw a house with a stunning view. She made an offer immediately. Later, she discovered the roof needed replacing, the area had high crime, and the levies were R4,000 a month. She bought emotionally and regretted it.",
        whatToDo: [
          "Make a checklist of must-haves before viewing",
          "Compare at least 3 properties before deciding",
          "Sleep on it before making an offer",
          "Get advice from someone not emotionally involved",
        ],
        whatNotToDo: [
          "Do not make offers on the same day you view",
          "Do not ignore red flags because you love the house",
          "Do not skip comparing other options",
          "Do not let urgency or pressure make you rush",
        ],
        solution:
          "View the property twice. Make a pros and cons list. Ask yourself: Is this a smart financial decision, or am I just in love with it?",
        smartTip:
          "Falling in love with a house is normal. Just make sure the facts also make sense.",
      },
    },
    {
      id: "buying-with-partner",
      title: "Buying with a partner - what to discuss first",
      isPremium: false,
      content: {
        simple:
          "Buying property with a partner (spouse, boyfriend, girlfriend, friend) can be great, but you must discuss money, ownership, and what happens if things go wrong before you sign anything.",
        realLife:
          "Mpho and Thabo bought a house together. They split the bond 50/50. Two years later, they broke up. They argued about who gets the house, who pays what, and how to sell it. It became a legal nightmare because they never discussed this upfront.",
        whatToDo: [
          "Agree on ownership split (50/50 or different percentages)",
          "Decide who pays what if one person loses their job",
          "Discuss what happens if you break up",
          "Put the agreement in writing with a lawyer",
        ],
        whatNotToDo: [
          "Do not assume everything will work out",
          "Do not skip the difficult conversations",
          "Do not buy if you are not both financially stable",
          "Do not ignore the legal side of joint ownership",
        ],
        solution:
          "Before you buy, sit down and have an honest conversation. Agree on: How do we split costs? What happens if one of us cannot pay? What if we break up? Write it down.",
        smartTip:
          "Talking about breakups and money feels awkward, but it protects both of you if things change.",
      },
    },
    {
      id: "why-pre-approval-matters",
      title: "Why bond pre-approval matters before you search",
      isPremium: false,
      content: {
        simple:
          "Pre-approval is when a bank tells you in advance exactly how much they will lend you. With pre-approval, you know your real budget and sellers take you seriously. Without it, you might fall in love with a property you cannot afford.",
        realLife:
          "James started house hunting without pre-approval. He found his dream home for R950,000 and made an offer. The bank then assessed him and only approved R780,000. The sale fell through. He wasted weeks, lost the house, and damaged his relationship with the agent.",
        whatToDo: [
          "Apply for pre-approval before you start viewing properties",
          "Give the bank accurate information about your income and expenses",
          "Use the pre-approval amount as your maximum budget",
          "Pre-approval is usually free and valid for 3 months",
        ],
        whatNotToDo: [
          "Do not view properties above your pre-approval amount",
          "Do not change jobs or take new loans during the process",
          "Do not assume approval means the bank will give you the full amount",
          "Do not let your pre-approval expire before you buy",
        ],
        solution:
          "Go to your bank or use a bond originator to apply for pre-approval. This is a quick process and gives you a clear budget to work with before you start searching.",
        smartTip:
          "Bond originators apply to multiple banks at once on your behalf — for free. This increases your chances of approval and gets you the best interest rate.",
      },
    },
    {
      id: "mistakes-first-time-buyers-make",
      title: "Biggest mistakes first-time buyers make",
      isPremium: false,
      content: {
        simple:
          "First-time buyers often make costly mistakes because they don't know what they don't know. The most common mistakes are: not getting pre-approved, skipping the home inspection, choosing the wrong area, overspending, and not budgeting for hidden costs.",
        realLife:
          "Chloe bought her first home without a professional inspection. She fell in love with the look of the house and made an offer immediately. Three months after moving in, she discovered the roof needed replacing (R45,000), there was major plumbing damage (R20,000), and the electrical system was non-compliant (R15,000). Total: R80,000 in repairs she hadn't budgeted for.",
        whatToDo: [
          "Always get a professional home inspection before making an offer",
          "Get pre-approved for a bond before you start looking",
          "Budget for ALL costs, not just the bond",
          "View at least 5–10 properties before deciding",
        ],
        whatNotToDo: [
          "Do not buy the first property you fall in love with",
          "Do not skip the inspection to save a few thousand",
          "Do not make offers the same day you view",
          "Do not let an agent pressure you into a quick decision",
        ],
        solution:
          "Slow down. Buying a home is the biggest financial decision of your life. Take your time, do the research, ask questions, and get professional help.",
        smartTip:
          "A good buyer's agent works for you — not the seller. Consider hiring one to help you avoid rookie mistakes.",
      },
    },
  ],
  "essential-knowledge": [
    {
      id: "property-scams-red-flags",
      title: "Property scams and red flags to watch for",
      isPremium: false,
      content: {
        simple:
          "Property scams happen when dishonest people try to trick you into paying for fake properties, fake deposits, or properties they do not own. Common scams include fake listings, fake agents, and deposit scams.",
        realLife:
          "Nomsa found a beautiful flat online listed at a great price. The landlord asked her to pay a deposit before viewing. She sent R8,000. The landlord disappeared, the phone was disconnected, and the flat did not exist. She lost her money.",
        whatToDo: [
          "Never pay a deposit before viewing the property in person",
          "Verify the agent or landlord is legitimate",
          "Check the title deed to confirm ownership",
          "Meet at the property, not in random locations",
        ],
        whatNotToDo: [
          "Do not pay deposits to people you have not met",
          "Do not trust listings that are too good to be true",
          "Do not skip verifying ownership",
          "Do not send money to unverified bank accounts",
        ],
        solution:
          "Always view the property in person. Verify the agent or owner is real. Never pay anything until you have seen the property and confirmed ownership.",
        smartTip:
          "If a deal feels too good to be true, it probably is. Trust your instincts.",
      },
    },
    {
      id: "false-assumptions-deposits",
      title: "False assumptions people make about deposits",
      isPremium: false,
      content: {
        simple:
          "Many people assume they can buy a house with no deposit, or that the deposit is the only money they need. Both assumptions are wrong. Most banks require a deposit, and you need extra money for costs and emergencies.",
        realLife:
          "Sipho thought he could buy a house with zero deposit because he heard about 100% loans. The bank rejected him. He also did not know he needed extra money for transfer fees and moving costs. He was not ready to buy.",
        whatToDo: [
          "Save at least 10% deposit",
          "Budget for extra costs on top of the deposit",
          "Build an emergency fund before buying",
          "Understand that most banks require a deposit",
        ],
        whatNotToDo: [
          "Do not assume you can buy with no deposit",
          "Do not think the deposit is your only upfront cost",
          "Do not drain all your savings for the deposit",
          "Do not rely on 100% loans - they are rare",
        ],
        solution:
          "Save for a deposit plus extra costs. A good rule: if the property costs R500,000, save R75,000 to R100,000 to cover deposit, fees, and moving.",
        smartTip:
          "Banks prefer buyers with deposits. The bigger your deposit, the better your loan terms.",
      },
    },
    {
      id: "costs-after-moving-in",
      title: "Costs after moving in that surprise new owners",
      isPremium: false,
      content: {
        simple:
          "After you move into your new property, costs keep coming: rates, insurance, maintenance, repairs, garden services, security, and utilities. Many new owners are shocked at how expensive it is to run a home.",
        realLife:
          "Tshepo moved into his first house. In the first 3 months, he had to fix a leaking geyser (R6,000), pay for garden services (R800/month), replace broken tiles (R2,500), and pay higher electricity bills than expected. He was not prepared.",
        whatToDo: [
          "Budget for monthly running costs",
          "Set aside an emergency fund for repairs",
          "Get quotes for services like garden and security",
          "Expect the unexpected",
        ],
        whatNotToDo: [
          "Do not assume your bond payment is your only cost",
          "Do not move in without savings left over",
          "Do not ignore maintenance",
          "Do not wait for things to break before planning for repairs",
        ],
        solution:
          "Before you buy, calculate ALL monthly costs: bond, rates, levies, insurance, utilities, security, and garden. Add 10% for emergencies.",
        smartTip: "Owning a home is more expensive than renting. Plan for it.",
      },
    },
    {
      id: "maintenance-surprises",
      title: "Maintenance surprises that cost thousands",
      isPremium: false,
      content: {
        simple:
          "Every property needs maintenance. Roofs leak, geysers burst, pipes break, and paint peels. These repairs cost thousands and happen when you least expect them.",
        realLife:
          "Zanele bought a house that looked perfect. Six months later, the geyser burst and flooded the house. The repair cost R15,000. She did not have savings and had to borrow money from family.",
        whatToDo: [
          "Get a home inspection before buying",
          "Ask when major items were last replaced",
          "Keep an emergency fund for repairs",
          "Budget 1-2% of property value per year for maintenance",
        ],
        whatNotToDo: [
          "Do not skip the home inspection",
          "Do not assume everything will be fine",
          "Do not buy without an emergency fund",
          "Do not ignore small problems - they become big ones",
        ],
        solution:
          "Before buying, inspect the property. After buying, keep an emergency fund. Expect repairs and plan for them.",
        smartTip:
          "A R600,000 house should have a R6,000 to R12,000 annual maintenance budget.",
      },
    },
    {
      id: "pressure-from-agents-sellers",
      title: "Handling pressure from agents or sellers",
      isPremium: false,
      content: {
        simple:
          "Some agents and sellers create urgency to pressure you into making quick decisions. They say things like someone else is interested or the price goes up tomorrow. Do not let pressure rush you into a bad decision.",
        realLife:
          "Bongani viewed a house. The agent said, There is another offer coming in today. You need to decide now. Bongani felt rushed and made an offer. Later, he found out there was no other offer. The agent lied to create urgency.",
        whatToDo: [
          "Take your time to decide",
          "View multiple properties before choosing",
          "Get advice from someone not trying to sell you anything",
          "Walk away if you feel pressured",
        ],
        whatNotToDo: [
          "Do not make offers on the same day you view",
          "Do not believe other buyers stories without proof",
          "Do not let urgency override logic",
          "Do not skip comparing other options",
        ],
        solution:
          "If an agent or seller pressures you, slow down. Say, I need time to think. Compare other properties. Make your decision calmly.",
        smartTip:
          "Pressure is a sales tactic. Good deals do not require you to rush.",
      },
    },
  ],
  investors: [
    {
      id: "how-property-makes-money",
      title: "How property can make you money",
      isPremium: false,
      content: {
        simple:
          "Property can make you money in two main ways: rental income (tenants pay you rent every month) and capital growth (the property value goes up over time, so you can sell it for more than you paid).",
        realLife:
          "David bought a small flat for R400,000. He rents it out for R4,500 per month. After paying his bond, rates, and levies, he makes R800 profit every month. After 10 years, the flat is worth R600,000. He made money from rent and from the value increase.",
        whatToDo: [
          "Look for properties in areas where rent demand is high",
          "Calculate if the rent will cover your bond and expenses",
          "Choose areas likely to grow in value over time",
          "Think long-term: property builds wealth slowly",
        ],
        whatNotToDo: [
          "Do not expect to get rich quickly",
          "Do not buy in areas with no rental demand",
          "Do not ignore running costs",
          "Do not over-leverage yourself with too much debt",
        ],
        solution:
          "Before buying an investment property, calculate the numbers. Make sure the rent covers at least 90% of your costs. Look for areas with good schools, transport, and jobs.",
        smartTip:
          "Rental income is like a salary the property pays you every month. Capital growth is the bonus when you sell.",
      },
    },
    {
      id: "rental-income-explained",
      title: "Rental income explained simply",
      isPremium: false,
      content: {
        simple:
          "Rental income is the money tenants pay you every month to live in your property. From this, you must pay the bond, rates, levies, insurance, and repairs. What is left over is your profit.",
        realLife:
          "Sophie owns a flat she rents for R5,500 a month. Her bond payment is R3,800, rates and levies are R1,200, and insurance is R300. Her total expenses are R5,300. She makes R200 profit per month. If a geyser breaks and costs R8,000 to fix, she will make no profit for 40 months.",
        whatToDo: [
          "Set rent at market rate to attract good tenants",
          "Keep an emergency fund for repairs",
          "Track all income and expenses carefully",
          "Screen tenants properly to avoid non-payment",
        ],
        whatNotToDo: [
          "Do not assume all rent is profit",
          "Do not set rent too high and leave the property empty",
          "Do not skip maintenance to save money",
          "Do not rent to people without checking their background",
        ],
        solution:
          "Calculate your real rental profit. Subtract all costs from the rent. If there is little or no profit, the property is not a good investment yet.",
        smartTip:
          "A property with no profit but good capital growth can still be worth it if you can afford to hold it for many years.",
      },
    },
    {
      id: "what-is-cash-flow",
      title: "What is cash flow?",
      isPremium: false,
      content: {
        simple:
          "Cash flow is the money left over each month after all expenses are paid. Positive cash flow means the property makes you money. Negative cash flow means you must add your own money every month to cover costs.",
        realLife:
          "Mark bought an investment property. The rent is R6,000. His bond, rates, and levies total R6,500. His cash flow is -R500, so he must pay R500 from his own pocket every month to keep the property.",
        whatToDo: [
          "Aim for positive or neutral cash flow",
          "Calculate all expenses honestly before buying",
          "Keep rent competitive to avoid vacancies",
          "Plan for periods when the property is empty",
        ],
        whatNotToDo: [
          "Do not buy if the negative cash flow is too big",
          "Do not ignore vacancy periods in your calculations",
          "Do not assume rent will always increase",
          "Do not forget maintenance and repair costs",
        ],
        solution:
          "Before you buy, write down all monthly costs and subtract them from the expected rent. If the number is negative, ask yourself if you can afford to cover it.",
        smartTip:
          "Negative cash flow is okay if you can afford it and the property grows in value, but positive cash flow is always safer.",
      },
    },
    {
      id: "how-to-spot-good-deal",
      title: "How to spot a good deal",
      isPremium: true,
      preview:
        "Learn the key signs of an undervalued property and how to calculate if a deal is really profitable.",
      content: {
        simple:
          "A good deal is a property you can buy below market value, in an area with high rental demand and growth potential. Good deals are often found through motivated sellers, off-market properties, or properties that need small repairs.",
        realLife:
          "Jane found a flat listed for R450,000 in an area where similar flats sell for R550,000. The owner needed to sell quickly because of a job relocation. Jane offered R420,000 and got it. She spent R30,000 on paint and new flooring. Now the flat is worth R550,000, and she made R100,000 in equity immediately.",
        whatToDo: [
          "Compare the asking price to recent sales in the area",
          "Look for motivated sellers who need to sell quickly",
          "Check if small repairs can add big value",
          "Calculate the rental yield and potential profit",
        ],
        whatNotToDo: [
          "Do not assume all cheap properties are good deals",
          "Do not ignore major structural problems",
          "Do not buy in areas with no demand",
          "Do not overestimate how much you can increase the rent",
        ],
        solution:
          "Use property websites to check recent sales. Visit the area and ask locals about rental demand. Run the numbers before you make an offer.",
        smartTip:
          "The best deals are not advertised. Build relationships with agents who can call you first when a motivated seller appears.",
      },
    },
    {
      id: "rental-yield-basics",
      title: "Rental yield basics — is this investment worth it?",
      isPremium: false,
      content: {
        simple:
          "Rental yield is how much money you make from rent compared to what you paid for the property. It is expressed as a percentage. A good rental yield is usually above 7% in South Africa. Below 5% means your rent barely covers costs.",
        realLife:
          "Linda bought a flat for R600,000. She rents it for R5,000 per month. Annual rent = R60,000. Rental yield = R60,000 ÷ R600,000 × 100 = 10%. That is a good yield. Her friend paid R800,000 for a house that rents for R4,500/month. Annual rent = R54,000. Yield = 6.75%. After bond, rates, and levies, her friend makes almost nothing.",
        whatToDo: [
          "Calculate gross rental yield before buying (annual rent ÷ purchase price × 100)",
          "Aim for at least 7–8% gross yield in South Africa",
          "Also check the area's vacancy rate — empty properties earn nothing",
          "Factor in all costs to get your net yield",
        ],
        whatNotToDo: [
          "Do not buy purely on gut feeling — always run the numbers",
          "Do not forget that your bond payment must come from rent",
          "Do not ignore the impact of a month or two of vacancy per year",
          "Do not confuse gross yield with net yield — costs make a big difference",
        ],
        solution:
          "Before buying any investment property, calculate the yield. If the gross yield is below 6%, the property needs strong capital growth to be worthwhile. Use our calculator to see the full picture.",
        smartTip:
          "Cash flow is king. A property with a 10% yield and little growth can be better than one with 5% yield and 'potential'.",
      },
    },
  ],
  sellers: [
    {
      id: "prepare-before-selling",
      title: "How to prepare a property before selling",
      isPremium: false,
      content: {
        simple:
          "Before you sell, make your property look its best. Clean, declutter, fix small problems, and make it easy for buyers to imagine living there. First impressions matter.",
        realLife:
          "Karen wanted to sell her house. It was messy, the garden was overgrown, and the walls had scuff marks. She got no offers. She spent R5,000 on paint, cleaned the garden, and removed personal items. Two weeks later, she got an offer R30,000 above her asking price.",
        whatToDo: [
          "Clean and declutter every room",
          "Paint walls in neutral colors",
          "Fix broken taps, doors, and lights",
          "Tidy the garden and entrance",
        ],
        whatNotToDo: [
          "Do not leave the house messy during viewings",
          "Do not overspend on major renovations",
          "Do not leave personal items everywhere",
          "Do not ignore bad smells or obvious damage",
        ],
        solution:
          "Walk through your property as if you are a buyer. What do you see? What would turn you off? Fix those things first.",
        smartTip:
          "Buyers see every new listing immediately online. If your price is wrong, they skip it. You only get one first impression.",
      },
    },
    {
      id: "how-to-price-correctly",
      title: "How to price your property correctly",
      isPremium: false,
      content: {
        simple:
          "Pricing your property correctly is the single most important decision when selling. Too high and buyers ignore you. Too low and you lose money. The right price attracts multiple buyers and often leads to a better sale.",
        realLife:
          "Peter listed his house at R1.5 million because he believed it was worth that. Similar homes in his area sold for R1.2–R1.3 million. His house sat on the market for 6 months with no offers. He eventually reduced to R1.25 million and sold in 2 weeks — but lost months of mortgage payments and stress during the wait.",
        whatToDo: [
          "Compare recent sales of similar properties in your area",
          "Ask 2–3 agents to provide a comparative market analysis",
          "Price within 5% of market value to attract serious buyers",
          "Consider market conditions — are buyers or sellers in control?",
        ],
        whatNotToDo: [
          "Do not price based on what you need or want",
          "Do not add renovation costs to the asking price — buyers don't care",
          "Do not choose the agent who gives you the highest valuation",
          "Do not ignore buyer feedback if you're getting no offers",
        ],
        solution:
          "Get a comparative market analysis from a reputable agent. Price realistically from day one. Overpriced properties sit and become stigmatised — buyers wonder what's wrong with it.",
        smartTip:
          "The first 2 weeks on the market are your best opportunity. Price right from the start and you'll attract the most buyers.",
      },
    },
    {
      id: "mistakes-when-overpricing",
      title: "Why overpricing your property kills the sale",
      isPremium: false,
      content: {
        simple:
          "Overpriced properties sit on the market for months. The longer a property sits, the more buyers assume something is wrong with it. Eventually, sellers are forced to drop the price — often ending up below what they would have got if they priced correctly from day one.",
        realLife:
          "Nomvula priced her home at R900,000 because she wanted to leave room to negotiate. The market value was R780,000. After 4 months with no offers, she reduced to R820,000. Then R790,000. She eventually sold for R760,000 — R20,000 LESS than she would have got pricing correctly from day one. Plus she paid 4 extra months of bond and rates.",
        whatToDo: [
          "Price at market value from the start",
          "Review your pricing strategy after 3 weeks with no offers",
          "Ask for honest feedback from agents and buyers",
          "Be willing to reduce quickly if the market tells you the price is wrong",
        ],
        whatNotToDo: [
          "Do not price based on what you need or want",
          "Do not price based on what you need or want",
          "Do not price based on what you need or want",
          "Do not price based on what you need or want",
        ],
        solution:
          "Use our calculator to see what rent fits your budget. Start saving 3-6 months before you plan to move. Visit a few properties to compare before choosing.",
        smartTip:
          "Your first place does not have to be perfect. It just has to be affordable and safe.",
      },
    },
  ],
  "young-adults": [
    {
      id: "move-out-first-time",
      title: "I want to move out for the first time — where do I start?",
      isPremium: false,
      content: {
        simple:
          "Moving out is exciting but needs planning. First, work out what rent you can afford. Then decide if you want to rent alone, with a partner, or share with friends. Look for places near your work or college. Visit properties and ask lots of questions.",
        realLife:
          "Thabo just got his first job earning R12,000 a month. He wants to move out. A friend told him rent should be no more than 30% of his income, so R3,600. He found a bachelor flat for R3,500 near work. He calculated he also needs money for electricity, food, transport, and emergencies, so he waited another month to save more before moving.",
        whatToDo: [
          "Calculate what rent you can afford (ideally 25-30% of income)",
          "Save at least 3 months of rent before moving",
          "Check the area for safety, transport, and shops",
          "Read the lease carefully before signing",
        ],
        whatNotToDo: [
          "Do not move out without savings",
          "Do not spend all your salary on rent",
          "Do not sign a lease without reading it",
          "Do not forget about electricity, water, and internet costs",
        ],
        solution:
          "Use our calculator to see what rent fits your budget. Start saving 3-6 months before you plan to move. Visit a few properties to compare before choosing.",
        smartTip:
          "Your first place does not have to be perfect. It just has to be affordable and safe.",
      },
    },
    {
      id: "what-rent-afford",
      title: "How to know what rent you can actually afford",
      isPremium: false,
      content: {
        simple:
          "A safe rule is to spend no more than 30% of your monthly income on rent. This leaves enough money for food, transport, savings, and emergencies. If you earn R10,000, your rent should be around R3,000 or less.",
        realLife:
          "Lerato earns R15,000 per month. She found a flat she loves for R6,000. That is 40% of her income. After paying rent, she only has R9,000 left for everything else. She struggles to save and stresses about money. She should have chosen a place for R4,500 or less.",
        whatToDo: [
          "Stick to the 30% rule",
          "Include all costs: rent, electricity, water, internet",
          "Leave room in your budget for fun and savings",
          "Choose a place slightly below what you can afford",
        ],
        whatNotToDo: [
          "Do not spend more than 30% of income on rent",
          "Do not forget about other bills",
          "Do not assume your salary will increase soon",
          "Do not take a place you cannot afford, hoping to manage",
        ],
        solution:
          "Write down your monthly income. Multiply by 0.3. That is your safe rent limit. Stick to it.",
        smartTip:
          "Living slightly below your means gives you freedom and peace of mind.",
      },
    },
  ],
  relocating: [
    {
      id: "choose-right-area",
      title: "How to choose the right area for your lifestyle",
      isPremium: false,
      content: {
        simple:
          "The right area depends on your needs. Think about your work, your family, safety, transport, schools, shops, and entertainment. Visit the area at different times of day before deciding.",
        realLife:
          "Nina moved to a new city for work. She found a cheap flat far from the office. She spent 2 hours commuting each day and felt exhausted. After 6 months, she moved closer to work, paid R1,000 more rent, but saved time and felt happier.",
        whatToDo: [
          "Choose an area close to your work or study",
          "Check safety by visiting at night",
          "Look for good transport links",
          "Visit shops, parks, and local amenities",
        ],
        whatNotToDo: [
          "Do not choose based only on price",
          "Do not skip visiting the area first",
          "Do not ignore your daily routine needs",
          "Do not assume all areas in a city are the same",
        ],
        solution:
          "Make a list of what matters most to you: work, safety, schools, nightlife, quiet, etc. Score each area you visit. Pick the one with the highest score you can afford.",
        smartTip:
          "Time is money. A longer commute costs you in petrol, stress, and lost hours.",
      },
    },
  ],
  renting: rentingModules,
};
