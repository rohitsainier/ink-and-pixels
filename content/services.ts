export type ServiceSlug = "film" | "ai-content" | "software" | "automation";

export interface Service {
  slug: ServiceSlug;
  short: string;
  name: string;
  line: string;
  body: string;
  items: string[];
  hue: string;
  /** Long form, used on the service page. */
  intro: string;
  steps: { title: string; text: string }[];
  handover: string[];
  related: string[];
}

export const services: Service[] = [
  {
    slug: "film",
    short: "Film",
    name: "Creative and video production",
    line: "Cut until it holds its breath.",
    body: "Raw footage in, finished film out. We edit, grade, animate and mix until every frame earns its place.",
    items: ["Video editing and post-production", "Cinematic advertisements", "Social media content and reels", "Motion graphics and 3D animation", "Color grading and visual effects"],
    hue: "#FF3D9A",
    intro: "Most footage is a pile of good moments looking for an order. We find the order, then build everything around it: rhythm, colour, sound, graphics and the shots nobody could film.",
    steps: [
      { title: "Find the spine", text: "We watch everything, mark the moments that matter and agree the story in one sentence before cutting." },
      { title: "Cut for rhythm", text: "A rough cut first, with no effects to hide behind. If it works silent and ungraded, it works." },
      { title: "Build what is missing", text: "Titles, motion graphics, 3D shots and clean-up are made to match the footage, not pasted on top." },
      { title: "Finish", text: "Grade, sound and masters for every format you publish in, each one framed on purpose." },
    ],
    handover: ["Master files in your delivery specs", "Versions for wide, square and vertical", "Captions and clean text-free versions", "Project files on request"],
    related: ["behind-every-post", "in-your-pocket", "where-are-the-customers"],
  },
  {
    slug: "ai-content",
    short: "AI content",
    name: "AI content generation",
    line: "Say it once. See it everywhere.",
    body: "One prompt becomes a campaign. We direct the models the way a director works with a crew, and nothing ships without a human eye.",
    items: ["AI-generated advertisements", "AI video and image generation", "AI avatars and voiceovers", "Product visualization", "Automated content repurposing"],
    hue: "#00E5FF",
    intro: "Generating a picture is easy. Generating forty that belong to the same brand is the work. We set the look, train the process and edit hard, so the result feels directed and not random.",
    steps: [
      { title: "Set the look", text: "Reference, palette, lens, light and tone of voice are written down as rules the models have to follow." },
      { title: "Generate wide", text: "Many directions, quickly. You react to pictures instead of descriptions of pictures." },
      { title: "Direct and repair", text: "The best takes are refined, retouched and rebuilt in 3D where a model cannot hold the detail." },
      { title: "Multiply", text: "The approved piece is adapted for each channel, language and format." },
    ],
    handover: ["Finished images, films and voiceovers", "A written style guide for the look", "The prompts and settings behind it", "A clear record of what was AI-generated"],
    related: ["marketing-team", "where-are-the-customers", "inkling"],
  },
  {
    slug: "software",
    short: "Software",
    name: "Software development",
    line: "Built to be used, not demoed.",
    body: "Websites, web apps, Mac and iPhone software. Designed and engineered by the same people, so nothing gets lost between the two.",
    items: ["Websites and web applications", "Custom business software", "macOS and iOS applications", "AI-powered products", "API and third-party integrations"],
    hue: "#8B5CFF",
    intro: "Good software feels obvious. Getting there takes design and engineering in the same room, making the same decisions. We prototype early, in code, and keep the version you can touch ahead of the version you can read about.",
    steps: [
      { title: "Map the job", text: "What someone is trying to get done, where it goes wrong today, and what the smallest useful version is." },
      { title: "Prototype in code", text: "A working slice within the first stage, so feedback is about the real thing." },
      { title: "Engineer it properly", text: "Tested, accessible and fast, with the unglamorous parts included: errors, empty states, slow networks." },
      { title: "Release and improve", text: "App Store, web or internal rollout, then changes based on how people really use it." },
    ],
    handover: ["Source code in your own repository", "Deployment set up on your accounts", "Documentation written for the next developer", "A support window after launch"],
    related: ["creatorcut", "inkling", "vista"],
  },
  {
    slug: "automation",
    short: "Automation",
    name: "AI and business automation",
    line: "The work that does itself.",
    body: "Agents that read, decide and act across the tools you already use, and ask a person when it matters.",
    items: ["AI agents and assistants", "Automated lead generation", "Intelligent customer support", "Workflow automation", "Automated publishing and reporting"],
    hue: "#4D7CFF",
    intro: "Every business has a job someone does by copying from one window to another. We connect the windows, add judgement where it is needed, and keep a person in charge of the decisions that count.",
    steps: [
      { title: "Follow the work", text: "We trace one real task from start to finish and count every handover, wait and copy-paste." },
      { title: "Decide who decides", text: "Which steps are rules, which need a model, and which stay with a person." },
      { title: "Connect", text: "APIs, inboxes, spreadsheets and databases joined into one flow, with a log of every action." },
      { title: "Watch and tune", text: "It runs beside the old way until you trust it, then takes over." },
    ],
    handover: ["A running workflow on your accounts", "A log of what every agent did and why", "Approval steps where you want them", "A plain-language manual for your team"],
    related: ["flux-terminal", "stylesnap", "linkedcomment"],
  },
];

export const serviceBySlug = (s: string) => services.find((x) => x.slug === s);
