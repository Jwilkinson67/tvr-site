/* ============================================================
   TVR CONTENT — EDIT EVERYTHING HERE
   ============================================================

   This file is the single source of truth for the prototype.
   Edit text in quotes; add a trailer by adding an entry to fleet[].

   Photos can ALSO be replaced visually: just drag-and-drop a new
   image onto any photo placeholder in the running prototype.
   The drop persists across reloads (stored locally per slot id).

   ============================================================ */

window.TVR_CONTENT = {

  /* ---------- Brand ---------- */
  brand: {
    phone:    "(423) 395-1377",
    email:    "info@rentwithtvr.com",
    city:     "Chattanooga, TN",
    yearFooter: "© 2026 Tennessee Valley Rentals, LLC",
    pickupAddress: "4217 Shady Oak Dr, Ooltewah TN 37363",
  },

  /* ---------- Marketing · top nav ----------
     Items beyond fleet entries (which are auto-added). */
  nav: {
    reserveLabel: "Reserve",
  },

  /* ---------- Marketing · hero ---------- */
  hero: {
    kicker:        "TRAILER RENTALS · CHATTANOOGA TN",
    titleLine1:    "Your Cargo,",
    titleLine2:    "Our Equipment.",
    body:          "Reserve online and pick up today. Support local with simple trailer rentals, no upsells or hassle.",
    primaryCta:    "Book Today",
    secondaryCta:  "View fleet",
    photo:         "assets/fleet/hero-truck-trailer-5.png", // fallback if no drop
  },

  /* ---------- Marketing · fleet section heading ---------- */
  fleetSection: {
    heading: "The fleet",
    link:    "Reserve a trailer",
  },

  /* ============================================================
     FLEET — add a new trailer by appending a new object below.
     All marketing pages, the booking step, the nav and the order
     summary read from this array.
     ============================================================ */
  fleet: [
    {
      id:        "cargo",
      kicker:    "Spartan",
      name:      "Enclosed Cargo 7 × 14",
      navLabel:  "Enclosed Cargo 14ft",
      subheading:"7ft x 14ft, 6000lbs",
      tagline:   "Secure, weather-protected enclosed trailer perfect for moving, storage, and keeping your items protected. Includes a hand truck, two furniture dollies, straps, motorcycle wheel chock, moving blankets, and an adjustable hitch for an easy pickup-and-go rental.",
      detailTagline: "Dry, lockable, ramp-equipped. Built for moves and freight in any weather. Includes a hand truck, two furniture dollies, ratchet straps, moving blankets, motorcycle wheel chock, and a hitch if you need it.",
      photo:     "assets/fleet/Spartan-enclosed-14ft-hero.png",
      photoExtra: [
        "assets/fleet/Spartan-enclosed-14ft.jpg.png",
        "assets/fleet/Spartan-enclosed-back-14ft.jpg",
        "assets/fleet/Spartan-enclosed-14ft-3.jpg",
        "assets/fleet/Spartan-enclosed-14ft-4.jpg",
        "assets/fleet/Spartan-enclosed-14ft-5.jpg",
        "assets/fleet/Spartan-enclosed-14ft-7.jpg",
      ],
      photoScale: 1,        // visual zoom inside the card / summary plate
      daily:     110,
      weekly:    600,
      deposit:   50,
      kickerLong:"Spartan",
      kickerBooking: "Spartan · 6,000 lb GVWR",
      specs: [
        { v: "7 × 14",  u: "Dimensions (ft)" },
        { v: "6,000 lb",  u: "GVWR" },
        { v: "Tandem",    u: "Axle config" },
        { v: '6\'6"',     u: "Interior height" },
      ],
    },
    {
      id:        "hauler",
      kicker:    "Liberty",
      name:      "Car Hauler / Equipment 7 × 20",
      navLabel:  "Car Hauler / Equipment 20ft",
      subheading:"7ft x 20ft, holds up to 7,000lbs",
      tagline:   "Heavy-duty open-deck car hauler with loading ramps, perfect for vehicles, ATVs, equipment, and project hauls. Holds loads up to 7,000 lbs. Includes a toolbox with various straps, a 12K winch, and a roadside kit for a smoother, more prepared rental.",
      detailTagline: "Oversized Winch, Loading ramp, Car Straps Included. Vehicles, ATVs, equipment — loads up to 7,000 lb.",
      photo:     "assets/fleet/Liberty-car-hauler-hero.png",
      photoExtra: [
        "assets/fleet/Liberty-car-hauler-20ft.jpg",
        "assets/fleet/Liberty-car-hauler-front-20ft.jpg",
        "assets/fleet/Liberty-car-hauler-ramps-20ft.jpg",
        "assets/fleet/Liberty-car-hauler-winch-20ft.jpg",
        "assets/fleet/Liberty-car-hauler-straps-20ft.jpg",
      ],
      photoScale: 1,
      daily:     100,
      weekly:    500,
      deposit:   50,
      kickerLong:"Liberty",
      kickerBooking: "Liberty · 9,000 lb GVWR",
      specs: [
        { v: "7 × 20", u: "Dimensions (ft)" },
        { v: "9,000 lb", u: "GVWR" },
        { v: "Tandem",   u: "Axle config" },
        { v: '82"',      u: "Deck width" },
      ],
    },

    {
      id:        "deckover",
      kicker:    "PJ Trailers",
      name:      "Deckover Tilt",
      navLabel:  "Deckover Tilt 22ft",
      subheading:"8.5ft x 22ft, 14,000lbs",
      tagline:   "Deckover trailer with hydraulic tilt bed and electric winch. This trailer is perfect for loading and transporting equipment, vehicles, materials, and oversized items like sheds. The full hydraulic tilt deck eliminates the hassle of ramps, making loading safer, faster, and more efficient.",
      detailTagline: "Hydraulic tilt deck · electric winch · no ramps needed. Ideal for equipment, vehicles, materials, and oversized loads up to 14,000 lb.",
      photo:     "assets/fleet/deckover-tilt-22ft.webp",
      photoScale: 1,
      daily:     150,
      weekly:    750,
      deposit:   150,
      contactOnly: true,
      kickerLong:"PJ Trailers",
      kickerBooking: "PJ · 14,000 lb GVWR Deckover Tilt",
      specs: [
        { v: "8.5 × 22", u: "Dimensions (ft)" },
        { v: "14,000 lb", u: "GVWR" },
        { v: "Tandem",    u: "Axle config" },
        { v: "Hydraulic", u: "Tilt type" },
      ],
    },

    {
      id:        "utility",
      hidden:    true,
      kicker:    "TVR",
      name:      "Utility Trailer",
      navLabel:  "Utility Trailer 16ft",
      subheading:"7ft x 16ft, 7,000lbs",
      tagline:   "Open utility trailer perfect for hauling landscaping materials, debris, ATVs, lawn equipment, and general cargo. Easy load-in with a rear gate ramp and a no-frills design that handles everyday jobs without the premium.",
      detailTagline: "Open deck · rear gate ramp · 7,000 lb capacity. Ideal for landscaping, debris, ATVs, and everyday utility hauls.",
      photo:     "assets/fleet/utility-trailer-16ft.webp",
      photoScale: 1,
      daily:     75,
      weekly:    375,
      deposit:   75,
      contactOnly: true,
      kickerLong:"TVR Utility",
      kickerBooking: "TVR · 7,000 lb Utility Trailer",
      specs: [
        { v: "7 × 16",   u: "Dimensions (ft)" },
        { v: "7,000 lb", u: "GVWR" },
        { v: "Tandem",   u: "Axle config" },
        { v: "Gate",     u: "Rear loading" },
      ],
    },

    {
      id:        "totes",
      hidden:    true,
      kicker:    "TVR",
      name:      "Moving Bin Rental",
      navLabel:  "Moving Bins",
      subheading:"40 bins · 4 dollies",
      tagline:   "Skip the cardboard. 40 sturdy, stackable plastic bins and 4 rolling dollies — ready for pickup in Ooltewah. Perfect for home moves, office relocations, and renovations. First week $180, each additional week $100.",
      detailTagline: "40 bins · 4 dollies · labels & zip ties included. First week $180, additional weeks $100 each.",
      photo:     "assets/fleet/tvr-totes-hero.jpg",
      photoScale: 1,
      daily:     0,
      weekly:    180,
      additionalWeekly: 100,
      deposit:   50,
      noTow:       true,
      contactOnly: true,
      kickerLong:"TVR Moving Bins",
      kickerBooking: "TVR · 40 Bins + 4 Dollies",
      specs: [
        { v: "40",    u: "Bins" },
        { v: "4",     u: "Dollies" },
        { v: "$180",  u: "First week" },
        { v: "$100",  u: "Each add'l week" },
      ],
    },
    {
      id:        "bundle",
      hidden:    true,
      kicker:    "TVR",
      name:      "Enclosed Trailer + Bin Bundle",
      navLabel:  "Trailer + Bin Bundle",
      subheading:"5-day bundle · save over $100",
      tagline:   "Everything you need to move in one booking. The 7×14 enclosed cargo trailer and 40 moving bins with 4 dollies, all at one flat rate. Trailer includes hand truck, furniture dollies, straps, and blankets.",
      detailTagline: "Enclosed 7×14 trailer + 40 bins + 4 dollies. All trailer accessories included. Flat 5-day rate.",
      photo:     "assets/fleet/tvr-bundle-hero.jpg",
      photoScale: 1,
      daily:     130,
      weekly:    650,
      flatRateLabel: "5-day flat rate",
      deposit:   50,
      noTow:     false,
      contactOnly: true,
      kickerLong:"TVR Bundle",
      kickerBooking: "TVR Bundle · Enclosed Trailer + 40 Bins",
      specs: [
        { v: "7 × 14",  u: "Trailer (ft)" },
        { v: "40",      u: "Bins" },
        { v: "4",       u: "Dollies" },
        { v: "5 days",  u: "Bundle period" },
      ],
    },

    /* ---- HOW TO ADD A NEW TRAILER ----
       Copy the block above, change every field, give it a unique `id`,
       and the prototype picks it up everywhere — nav, fleet grid,
       detail page, booking dropdown, order summary.

       For the photo: either set `photo` to a file in assets/fleet/,
       OR leave the existing path and just drag-and-drop your photo
       onto the placeholder in the running page. ------------------ */
  ],

  /* ---------- Marketing · How it works ---------- */
  howItWorks: {
    kicker:  "HOW IT WORKS",
    heading: "Simple from start to finish.",
    steps: [
      { title: "Book online",         body: "Pick your trailer and dates, fill out your info, and upload your license and insurance. Takes about 3 minutes." },
      { title: "We review & approve", body: "We verify your documents and approve your booking within minutes. You'll get a confirmation email with pickup details." },
      { title: "Pick up your trailer",body: "Come to our Ooltewah location and the trailer will be ready for you to load and go." },
      { title: "Return when done",    body: "Drop off the trailer any time using our contactless return — no need to coordinate a time or wait around." },
    ],
  },

  /* ---------- Marketing · FAQ ---------- */
  faq: {
    kicker:  "FAQ",
    heading: "Common questions.",
    items: [
      { q: "What do I need to rent a trailer?",
        a:  "A valid driver's license, proof of insurance covering your tow vehicle, and a vehicle capable of towing. We verify everything before approving your booking." },
      { q: "What size hitch ball do I need?",
        a:  "Both trailers require a 2 5/16\" hitch ball. You'll also need a 7-way trailer plug and a brake controller on your tow vehicle." },
      { q: "Where do I pick up the trailer?",
        a:  "Pickup is in Ooltewah, TN. The exact address is sent with your confirmation email once your booking is approved." },
      { q: "How far in advance do I need to book?",
        a:  "Same-day bookings are available — we typically approve requests within minutes. Reserve online anytime." },
      { q: "What if I need the trailer longer than planned?",
        a:  "Call or text us at (423) 395-1377. Additional days are charged at the daily rate." },
      { q: "Do you deliver?",
        a:  "Yes, delivery is available in the Chattanooga area for an additional fee. Contact us to arrange." },
    ],
  },

  /* ---------- Marketing · rental terms band ---------- */
  termsBand: {
    kicker:  "RENTAL TERMS",
    heading: "The rules of the road.",
    items: [
      { title: "The Rental Period",
        body:  "Each rental period starts when the customer signs the rental contract. The customer will be charged an additional fee for any extra time until the trailer is returned." },
      { title: "Customer Liability",
        body:  "The customer is responsible for the rental fee and all damage to the trailer. The contract signed at the time of rental details liability." },
      { title: "Towing Vehicle Requirements",
        body:  "The towing vehicle must be in good working condition with the correct trailer light wiring to match the trailer being rented. The customer must not exceed the towing limits specified in the towing vehicle's owner's manual." },
      { title: "License / Insurance Requirement",
        body:  "The customer must present a valid driver's license and proof of insurance coverage — including proof that the insurance covers whatever the vehicle is towing. Towing vehicle must have valid and up-to-date tags before renting." },
    ],
  },

  /* ---------- Marketing · pre-footer CTA ---------- */
  ctaBand: {
    line1: "Pick a date. Pick a trailer.",
    line2: "We'll have it ready.",
    cta:   "Reserve now",
  },

  /* ---------- Marketing · footer ---------- */
  footer: {
    blurb: "Tennessee Valley Rentals LLC — trailer rental operation based in Chattanooga, TN. Serving Chattanooga, Ooltewah, Cleveland, and surrounding areas. Pickup details sent with your confirmation.",
    columns: [],
  },

  /* ---------- Booking · misc copy ---------- */
  booking: {
    backToSite:   "Back to TVR.com",
    secureNote:   "Secure booking · est. 3 min",
    headerLabel:  "Booking",
    helpPrefix:   "Need help?",
    taxRate:      0.0925,
  },

  /* ---------- Reviews ---------- */
  reviews: [
    {
      name: "Jeff Bohannon",
      date: "September 17, 2026",
      stars: 5,
      text: "Rented a car hauler had a perfect setup for hauling a car winch and straps made it easy.",
      photo: "assets/jeff-bohannon.png",
    },
    {
      name: "Michael Dill",
      date: "October 10, 2026",
      stars: 5,
      text: "Was a great trailer to haul my tractor. They even helped me get hooked up in the rain! Thank you!",
      photo: "assets/ryan-holloway.png",
    },
    {
      name: "Garrett Davis",
      date: "September 17, 2026",
      stars: 5,
      text: "Julian was exceptional to work and communicate with. The trailer was very nice and kept clean, and also came with every accessory that you could need. 10/10 will definitely use their services again.",
      photo: "assets/garrett-davis.jpg",
    },
    {
      name: "David Myers",
      date: "July 9, 2026",
      stars: 5,
      text: "Julian was great! The pickup and drop off was so smooth. The trailer did great handling my $60,000 baby! Would trust this trailer again. Comes with a winch too! Can't beat it for the price. He was very helpful. 10/10",
      photo: "assets/David Myers.png",
    },
  ],
  googleReviewUrl: "https://g.page/r/CWniJIMNhoVzEBM/review",
  totalReviews: 11,

};
