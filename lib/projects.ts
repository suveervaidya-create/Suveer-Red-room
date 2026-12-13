/**
 * The single source of truth for the portfolio.
 *
 * Add a project by adding an entry below; the tabs, their counts, the cards and
 * the carousels all read from these arrays. Reel covers live in
 * `/public/work/reels` and come from each reel's own public preview, so every
 * still belongs to the project it sits on.
 */

export type ReelProject = {
  /** Stable id, used as the React key. */
  id: string;
  /** Card title: the publishing account for new reels, the client before. */
  title: string;
  /** Content label shown above the title. */
  label: string;
  /** The reel itself — the card's destination. */
  reelUrl: string;
  /** Local cover, 9:16. */
  thumbnail: string;
};

/**
 * The two cover sizes a reel card offers. Every cover has a `.sm.jpg` sibling
 * at 480 wide and the original at 720, and the card draws the cover at 240 CSS
 * px. A phone at 2x picks the 480 file, so it decodes 1.4 MB per card instead
 * of 3.5 MB; a 3x screen still gets the sharp 720.
 */
export function coverSrcSet(thumbnail: string) {
  return `${thumbnail.replace(/\.jpg$/, ".sm.jpg")} 480w, ${thumbnail} 720w`;
}

export type MarketingProject = {
  id: string;
  category: string;
  title: string;
  points: [string, string];
  cta: string;
  image: string;
};

/**
 * Creative Collectives — commercial production, corporate content, brand
 * storytelling and creative campaigns. The first six are the original
 * corporate shoots, kept with their own stills and links.
 */
export const COLLECTIVE_PROJECTS: ReelProject[] = [
  {
    id: "eazy-erp",
    title: "Eazy_ERP",
    label: "Corporate Film",
    reelUrl: "https://www.youtube.com/shorts/CXaxviUy3N0",
    thumbnail: "/work/eazy-erp.jpg",
  },
  {
    id: "skets-studio",
    title: "@sketsstudio",
    label: "Corporate Film",
    reelUrl: "https://www.instagram.com/reel/DcLEPpKxU4Z/",
    thumbnail: "/work/skets-studio.jpg",
  },
  {
    id: "hi2hoi",
    title: "@hi2hoi",
    label: "Corporate Film",
    reelUrl: "https://www.instagram.com/reel/Db-Py5oK8EK/",
    thumbnail: "/work/hi2hoi.jpg",
  },
  {
    id: "hedge-media",
    title: "@hedgemedia.ae",
    label: "Corporate Film",
    reelUrl: "https://www.instagram.com/reel/DLz0-mKTabW/",
    thumbnail: "/work/hedge-media.jpg",
  },
  {
    id: "savoury-india",
    title: "@savouryindia",
    label: "Corporate Film · Brand Story",
    reelUrl:
      "https://www.instagram.com/reel/DMQVncwPFRk/?jplx=MW1pNHBwbG40dDhkNQ==",
    thumbnail: "/work/savoury-india.jpg",
  },
  {
    id: "chai-story",
    title: "@the_chaistory",
    label: "Corporate Film · Product",
    reelUrl:
      "https://www.instagram.com/reel/CoxDdXIhXOR/?fqnt=MWNtN294YnRnMW5yMg==",
    thumbnail: "/work/chai-story.jpg",
  },
  {
    id: "truelenses-contact-lenses",
    title: "@truelenses_",
    label: "Product Film · Eyewear",
    reelUrl: "https://www.instagram.com/reel/DeCHc7sudh-/",
    thumbnail: "/work/reels/DeCHc7sudh-.jpg",
  },
  {
    id: "truelenses-gold-edition",
    title: "@truelenses_",
    label: "Product Campaign · Eyewear",
    reelUrl: "https://www.instagram.com/reel/DeZpNe2hzh6/",
    thumbnail: "/work/reels/DeZpNe2hzh6.jpg",
  },
  {
    id: "pallette-india",
    title: "@lodhibhawan.india",
    label: "Brand Film · Hospitality",
    reelUrl: "https://www.instagram.com/reel/DZM4n7SRwN-/",
    thumbnail: "/work/reels/DZM4n7SRwN-.jpg",
  },
  {
    id: "anardana-golf-course-road",
    title: "@anardana.in",
    label: "Brand Story · Hospitality",
    reelUrl: "https://www.instagram.com/reel/DAFqb-LSS5K/",
    thumbnail: "/work/reels/DAFqb-LSS5K.jpg",
  },
];

/**
 * Creator Canvas — creator collaborations, short-form, influencer videos,
 * personal branding and editing. The first four are the original edits.
 */
export const CANVAS_PROJECTS: ReelProject[] = [
  {
    id: "aahana-sharma",
    title: "Aahana Sharma",
    label: "Sneaker Reel · Fashion",
    reelUrl:
      "https://www.instagram.com/reel/DBGiUn_OLTD/?knvt=ZmNmdXo5anZyOXB2",
    thumbnail: "/work/aahana-sharma.jpg",
  },
  {
    id: "ankur-warikoo",
    title: "Ankur Warikoo",
    label: "Explainer Short · Cars & Money",
    reelUrl: "https://youtube.com/shorts/3TlXOh2VbNw?si=vyv3sqSyYtjuQJTS",
    thumbnail: "/work/ankur-warikoo.jpg",
  },
  {
    id: "jiya-sharma",
    title: "@jiyasharmaa_",
    label: "Beauty Reel · Haircare",
    reelUrl:
      "https://www.instagram.com/reel/DKaCTAXSuvp/?jplx=NDByYnB5cXAzY3kw",
    thumbnail: "/work/jiya-sharma.jpg",
  },
  {
    id: "mustafa-bharmal",
    title: "@mr.bharmalll",
    label: "Fragrance Reel · Top 5 Picks",
    reelUrl:
      "https://www.instagram.com/reel/C_FjSwMNZax/?fqnt=MWZkdGc0OTVwcjRubg==",
    thumbnail: "/work/mustafa-bharmal.jpg",
  },
  {
    id: "karan-malik",
    title: "@karan.malik1",
    label: "Creator Reel · Food",
    reelUrl: "https://www.instagram.com/reel/DZhYSLbq02A/",
    thumbnail: "/work/reels/DZhYSLbq02A.jpg",
  },
  {
    id: "paidaishi-foodie",
    title: "@paidaishi_foodie",
    label: "Creator Reel · Food & Beverage",
    reelUrl: "https://www.instagram.com/reel/C32xjIlpDYl/",
    thumbnail: "/work/reels/C32xjIlpDYl.jpg",
  },
  {
    id: "muskaan-chopra",
    title: "@muskaannchopra",
    label: "Creator Reel · Lifestyle",
    reelUrl: "https://www.instagram.com/reel/DcGkxZpPyP0/",
    thumbnail: "/work/reels/DcGkxZpPyP0.jpg",
  },
  {
    id: "coquetteblogs-singleton",
    title: "@coquetteblogs",
    label: "Creator Reel · Nightlife",
    reelUrl: "https://www.instagram.com/reel/DehY7lZPwj2/",
    thumbnail: "/work/reels/DehY7lZPwj2.jpg",
  },
  {
    id: "coquetteblogs-espresso-tonic",
    title: "@coquetteblogs",
    label: "Creator Reel · Beverage",
    reelUrl: "https://www.instagram.com/reel/DYrnS95vVOX/",
    thumbnail: "/work/reels/DYrnS95vVOX.jpg",
  },
  {
    id: "manika-chadha",
    title: "@manikachadha",
    label: "Creator Reel · Food",
    reelUrl: "https://www.instagram.com/reel/Dgg4DD1RVba/",
    thumbnail: "/work/reels/Dgg4DD1RVba.jpg",
  },
];

/** Digital Marketing & Growth — unchanged 4:3 service cards. */
export const MARKETING_PROJECTS: MarketingProject[] = [
  {
    id: "performance-marketing",
    category: "Meta Ads · Performance Marketing",
    title: "Scroll-Stopping Ads Built to Scale Revenue.",
    points: [
      "High-retention video creatives engineered to lower your cost per acquisition—not just burn ad spend.",
      "Weekly creative testing and real-time budget scaling so winning ads compound your ROAS month after month.",
    ],
    cta: "Explore Performance Marketing",
    image: "/work/marketing-performance.webp",
  },
  {
    id: "lead-generation",
    category: "Google Ads · Lead Generation",
    title: "Capture High-Intent Buyers Ready to Talk.",
    points: [
      "Search and funnel campaigns that filter out tire-kickers and deliver sales-ready enquiries straight to your team.",
      "Landing page and offer optimisation designed to turn clicks into booked calls at a predictable cost per lead.",
    ],
    cta: "Explore Lead Generation",
    image: "/work/marketing-lead-gen.webp",
  },
  {
    id: "social-media",
    category: "Content Strategy · Social Media",
    title: "Turn Passive Viewers Into Loyal Buyers.",
    points: [
      "Cinema-grade reels and brand storytelling structured around 3-second hooks that keep your audience watching.",
      "Consistent, authority-building content systems that grow organic demand and make your paid ads convert faster.",
    ],
    cta: "Explore Social Media Marketing",
    image: "/work/marketing-social.webp",
  },
];

/**
 * The tabs, their labels and their projects. Counts are the array lengths, so a
 * new project updates its tab without any other edit. The union lets the panel
 * render a reel carousel or the marketing grid from the same entry.
 */
export type PortfolioTab =
  | {
      key: "collectives" | "canvas";
      label: string;
      short: string;
      projects: ReelProject[];
    }
  | {
      key: "marketing";
      label: string;
      short: string;
      projects: MarketingProject[];
    };

export const PORTFOLIO_TABS: PortfolioTab[] = [
  {
    key: "collectives",
    label: "Creative Collectives",
    short: "Collectives",
    projects: COLLECTIVE_PROJECTS,
  },
  {
    key: "canvas",
    label: "Creator Canvas",
    short: "Canvas",
    projects: CANVAS_PROJECTS,
  },
  {
    key: "marketing",
    label: "Digital Marketing & Growth",
    short: "Marketing",
    projects: MARKETING_PROJECTS,
  },
];

export type PortfolioCategory = PortfolioTab["key"];
