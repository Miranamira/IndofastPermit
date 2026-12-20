import type { HeroOffsets, ServiceDetail, SiteContent } from '../types/content';

export type { ServiceDetail };

export const DEFAULT_HERO_OFFSETS: HeroOffsets = {
  brand: { x: 0, y: 0, scale: 1 },
  ghost: { x: 0, y: 0, scale: 1 },
  copy: { x: 0, y: 0, scale: 1 },
  discover: { x: 0, y: 0, scale: 1 },
};

export const SERVICES: ServiceDetail[] = [
  {
    slug: 'adventure-squad',
    src: '/assets/aistudio/Cheerful_Traveler_Trio_Selfie_b13417b8_cutout.png',
    bg: '#F4845F',
    panel: '#F79B7F',
    accentDark: '#9A3D21',
    ghostWord: 'TRAVEL',
    alt: 'Cheerful Traveler Trio Portrait',
    title: 'ADVENTURE SQUAD',
    tagline: 'Custom 3D portraits & figurines for travel crews and best friends.',
    description:
      'Best friends, backpacks, and boarding passes brought to life in vibrant 3D detail. A joyful keepsake for the trips and laughs you never want to forget.',
    heroSummary:
      'Turn your favorite vacation snapshot into an expressive, stylized 3D portrait or tabletop keepsake. Our artists hand-sculpt outfits, backpacks, sunglasses, hats, and luggage details so every personality from your trip shines right back at you.',
    price: 'From $129',
    turnaround: '7–10 business days',
    deliverables: [
      {
        label: 'Up to 3 Characters Included',
        detail: 'Individually sculpted faces, hair, poses, and signature travel accessories.',
      },
      {
        label: 'High-Resolution Digital Pack',
        detail: '4K transparent PNG cutouts plus matching color-graded wallpapers for print and social sharing.',
      },
      {
        label: 'Optional 3D Printed Figurine',
        detail: 'Matte hand-finished resin sculpture mounted on a weighted studio display base.',
      },
      {
        label: 'Two Proof Revisions',
        detail: 'Fine-tune expressions, wardrobe hues, and prop details before final rendering.',
      },
    ],
    steps: [
      {
        number: '01',
        title: 'Share Your Favorite Photos',
        detail: 'Upload 1–2 clear photos of each traveler along with any memorable props like passports, hats, or cameras.',
      },
      {
        number: '02',
        title: 'Review the 3D Sculpt',
        detail: 'Receive a full-color lighting preview within 5 days to approve facial likeness, poses, and palette.',
      },
      {
        number: '03',
        title: 'Download or Display',
        detail: 'Get your final digital gallery immediately, and optional physical figurines ship gift-boxed worldwide.',
      },
    ],
    idealFor: [
      {
        title: 'Post-Trip Gifts',
        detail: 'Surprise your travel buddies with a shared keepsake after a landmark getaway.',
      },
      {
        title: 'Group Reunions',
        detail: 'Create bold invitations, framed art, or custom merch everyone will actually keep.',
      },
      {
        title: 'Milestone Birthdays',
        detail: 'Celebrate inside jokes and unforgettable adventures in lasting 3D character form.',
      },
    ],
  },
  {
    slug: 'executive-crew',
    src: '/assets/aistudio/Confident_Corporate_Team_Portrait_a316d4fc_cutout.png',
    bg: '#C81D25',
    panel: '#E0484F',
    accentDark: '#7D0F14',
    ghostWord: 'LEADERS',
    alt: 'Confident Corporate Team Portrait',
    title: 'EXECUTIVE CREW',
    tagline: 'Cohesive 3D brand portraits for leadership teams, founders, and agencies.',
    description:
      'Sharp tailoring, bold confidence, and studio-grade sculpting for your whole team. Celebrate milestones, launches, and leadership with standout 3D portraits.',
    heroSummary:
      'Move past stiff corporate headshots. We craft unified, studio-lit 3D portraits that align your team’s wardrobe, lighting, and brand palette—ideal for websites, pitch decks, product launches, and office awards.',
    price: 'From $249',
    turnaround: '10–14 business days',
    deliverables: [
      {
        label: 'Group & Individual Assets',
        detail: 'Receive the composed team hero portrait plus individual cutout files for every member.',
      },
      {
        label: 'Brand-Matched Palette',
        detail: 'Custom backdrop colors and suit accents calibrated to your company identity.',
      },
      {
        label: 'Commercial Usage License',
        detail: 'Ready for websites, keynote slides, social campaigns, press kits, and print.',
      },
      {
        label: 'Dedicated Art Direction',
        detail: 'Direct revision rounds covering tailoring details, posture, eyewear, and lighting.',
      },
    ],
    steps: [
      {
        number: '01',
        title: 'Submit Team Brief & Photos',
        detail: 'Send individual portraits, brand colors, and preferred attire style for each person.',
      },
      {
        number: '02',
        title: 'Approve Composition & Lighting',
        detail: 'Review group arrangement, depth layering, and likenesses in a single interactive proof.',
      },
      {
        number: '03',
        title: 'Launch-Ready Delivery',
        detail: 'Download transparent PNGs, layered high-res exports, and optional display prints.',
      },
    ],
    idealFor: [
      {
        title: 'Company About Pages',
        detail: 'Stand out instantly with memorable, approachable 3D portraits that feel unified.',
      },
      {
        title: 'Product Launches & Decks',
        detail: 'Give investor presentations and press features cohesive studio art direction.',
      },
      {
        title: 'Work Anniversaries & Awards',
        detail: 'Turn major team wins into collectible desk figurines or framed studio prints.',
      },
    ],
  },
  {
    slug: 'family-moments',
    src: '/assets/aistudio/Warm_Family_Cuddle_Portrait_0c2002b3_cutout.png',
    bg: '#E882B4',
    panel: '#F0A6CA',
    accentDark: '#8F3360',
    ghostWord: 'FAMILY',
    alt: 'Warm Family Cuddle Portrait',
    title: 'FAMILY MOMENTS',
    tagline: 'Heartfelt 3D family portraits crafted for walls, shelves, and gifting.',
    description:
      'Soft textures, bright smiles, and cozy warmth captured in a single timeless frame. Crafted to turn your favorite everyday hugs into lasting art.',
    heroSummary:
      'Celebrate the little grins, matching sweaters, and close-knit hugs that make home feel like home. Our artists pay special attention to warm lighting, knit textures, and natural childlike expressions for a portrait you will treasure for years.',
    price: 'From $139',
    turnaround: '7–10 business days',
    deliverables: [
      {
        label: 'Multi-Member Composition',
        detail: 'Designed for couples, parents with kids, siblings, and beloved family pets too.',
      },
      {
        label: 'Tactile Clothing Detail',
        detail: 'Realistic sweater weaves, soft shadows, and expressive eyes sculpted by hand.',
      },
      {
        label: 'Print-Ready Wall Art',
        detail: 'Ultra-crisp exports sized for 8×10, 12×12, and 24×24 archival frames.',
      },
      {
        label: 'Keepsake Figurine Option',
        detail: 'Hand-finished matte resin sculpture packaged in protective gift-ready foam.',
      },
    ],
    steps: [
      {
        number: '01',
        title: 'Send Everyday Snapshots',
        detail: 'No studio photo required—even separate phone photos can be blended into one cozy pose.',
      },
      {
        number: '02',
        title: 'Preview Every Smile',
        detail: 'Approve proportions, warmth, clothing colors, and tiny details like curls or earrings.',
      },
      {
        number: '03',
        title: 'Frame or Gift It',
        detail: 'Receive high-resolution downloads for printing, sharing, or physical figurine crafting.',
      },
    ],
    idealFor: [
      {
        title: 'Nursery & Living Room Art',
        detail: 'Brighten any room with joyful, storybook-inspired family warmth.',
      },
      {
        title: 'Holidays & Mother’s Day',
        detail: 'Give a deeply personal gift that outshines standard photo frames.',
      },
      {
        title: 'First-Year Milestones',
        detail: 'Freeze a fleeting stage of childhood in expressive, tactile 3D detail.',
      },
    ],
  },
  {
    slug: 'golden-years',
    src: '/assets/aistudio/Heartwarming_Elderly_Couple_Portrait_b1ac027d_cutout.png',
    bg: '#6EB5FF',
    panel: '#98CBFF',
    accentDark: '#1E5794',
    ghostWord: 'LEGACY',
    alt: 'Heartwarming Elderly Couple Portrait',
    title: 'GOLDEN YEARS',
    tagline: 'Graceful 3D keepsakes honoring lifelong love and cherished elders.',
    description:
      'A lifetime of love sculpted with gentle expression, knitted textures, and quiet grace. A heartfelt tribute made to honor decades together.',
    heroSummary:
      'Honor grandparents, parents, and milestone anniversaries with a tender, dignified 3D portrait. From silver hair waves and reading glasses to cozy cardigans and gentle smiles, every detail is crafted with deep care and respect.',
    price: 'From $119',
    turnaround: '7–10 business days',
    deliverables: [
      {
        label: 'Dignified Likeness Sculpting',
        detail: 'Nuanced focus on eyewear, soft hair textures, warm eyes, and natural expressions.',
      },
      {
        label: 'Heirloom Print Quality',
        detail: 'Color-calibrated digital masters ready for museum-grade canvas or framed paper.',
      },
      {
        label: 'Custom Tribute Note Card',
        detail: 'Optional printed keepsake card featuring your family message alongside any figurine.',
      },
      {
        label: 'Guided Revision Care',
        detail: 'Thoughtful adjustments until every family member smiles at the likeness.',
      },
    ],
    steps: [
      {
        number: '01',
        title: 'Choose Meaningful Photos',
        detail: 'Share recent or favorite archive pictures—we can even unite memories from separate photos.',
      },
      {
        number: '02',
        title: 'Review With Family',
        detail: 'Get a gentle, softly lit preview link to share with siblings before finalizing.',
      },
      {
        number: '03',
        title: 'Treasure Forever',
        detail: 'Download heirloom files immediately or choose a gift-wrapped figurine delivery.',
      },
    ],
    idealFor: [
      {
        title: '25th–60th Anniversaries',
        detail: 'Mark decades of devotion with an original centerpiece everyone will talk about.',
      },
      {
        title: 'Retirement Celebrations',
        detail: 'Celebrate a well-earned new chapter with humor, warmth, and elegance.',
      },
      {
        title: 'Grandparents’ Gifts',
        detail: 'Create a timeless portrait worthy of the place of honor on their mantelpiece.',
      },
    ],
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'TOONHUB',
  heroGhostText: '3D SHAPE',
  heroGhostFontSize: null,
  discoverLabel: 'DISCOVER IT',
  backLabel: 'Back to Showcase',
  startOrderLabel: 'Start Your Order',
  includedHeading: "What's Included",
  includedIntro:
    'Every custom commission is hand-sculpted from scratch by our 3D character artists—never run through a generic filter.',
  howItWorksHeading: 'How It Works',
  perfectForHeading: 'Perfect For',
  perfectForIntro:
    'Popular ways our customers turn their custom portrait into something unforgettable.',
  exploreHeading: 'Explore Other Services',
  footerTagline: 'Custom 3D character portraits & collectible figurines.',
  heroOffsets: DEFAULT_HERO_OFFSETS,
  services: SERVICES,
};
