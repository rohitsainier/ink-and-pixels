/**
 * The real portfolio. Two kinds of work: films from instagram.com/ink.an.pixels
 * and software from rohitsainier.github.io/pages. The README explains how to add more.
 */
export const filters = ["Video editing", "AI commercials", "Mac and iPhone", "Browser and web", "Developer tools"] as const;
export type Filter = (typeof filters)[number];

export interface Film {
  kind: "film";
  slug: string;
  title: string;
  line: string;
  filters: Filter[];
  /** Seconds. */
  length: number;
  posted: string;
  /** Instagram marks these posts "AI content". */
  aiLabel?: boolean;
  href: string;
  tint: string;
  alt: string;
  idea: string;
  craft: string[];
  /** Files: /media/work/<slug>-1.jpg, -2.jpg, -3.jpg */
  stills: { title: string; text: string }[];
  transcript: string;
}

export interface App {
  kind: "app";
  slug: string;
  title: string;
  line: string;
  filters: Filter[];
  platforms: string;
  price: string;
  /** Flat stage colour, and whether text on it is dark. */
  ground: string;
  dark: boolean;
  /** Pixel size of /media/work/apps/<slug>.png */
  size: [number, number];
  alt: string;
  about: string;
  features: { title: string; text: string }[];
  facts?: { value: string; label: string }[];
  /** Where to get it. `page` is the product page. */
  get?: { label: string; href: string };
  page: string;
}
export type Project = Film | App;

export const films: Film[] = [
  {
    kind: "film",
    slug: "marketing-team",
    title: "An entire marketing team",
    line: "One chair, one red jacket, five services in under thirty seconds.",
    filters: ["Video editing", "AI commercials"],
    length: 29,
    posted: "27 December 2026",
    aiLabel: true,
    href: "https://www.instagram.com/ink.an.pixels/reel/Dhc01UzCQNT/",
    tint: "#8E0B14",
    alt: "A presenter in a red varsity jacket sits in a black armchair with the words Entire Marketing Team built around him",
    idea: "An offer with five parts usually becomes a list, and people scroll past lists. So the presenter never leaves the chair, and every service has to come to him.",
    craft: [
      "Red is the only strong colour in the room. The cap, the jacket, the type and the price card all share it, so the film reads as one object.",
      "The big words pass behind his head while the small ones sit in front. That one overlap gives a white studio its depth.",
    ],
    stills: [
      { title: "The advert inside the advert", text: "Posts, a profile and a finished ad stack up beside him as he names them." },
      { title: "One full stop", text: "He leaves the frame once, so the phone can show what being found looks like." },
      { title: "The name lands last", text: "The logo arrives in the same spot where every headline has been." },
    ],
    transcript: "What if you could get an entire marketing team starting at just 15,000 rupees? We create scroll-stopping content and manage your social media. We run targeted ads, improve your visibility on Google, and build your marketing strategy. We've got it all covered. You focus on running your business. We'll focus on growing it. We're Ink and Pixels. DM us today for more details.",
  },
  {
    kind: "film",
    slug: "where-are-the-customers",
    title: "Where are the customers?",
    line: "One direct question, asked until it stings.",
    filters: ["Video editing", "AI commercials"],
    length: 47,
    posted: "22 December 2026",
    aiLabel: true,
    href: "https://www.instagram.com/ink.an.pixels/reel/DhPqyhjCG-C/",
    tint: "#A80F33",
    alt: "A presenter in a red cap looks into the camera with the word Reach towering behind him",
    idea: "Everyone who has paid for marketing has been handed a pretty report. This film says out loud what they thought while reading it.",
    craft: [
      "Colour is the punctuation. When a question hurts, the picture drops to black and white, and the red cap comes back with the answer.",
      "Headlines bend around him, climb over him and disappear behind him. No two sentences are set the same way.",
    ],
    stills: [
      { title: "They promised you the moon", text: "So there is a moon, and the word falls off it." },
      { title: "Did the phone ring?", text: "One prop, one line, and enough empty space around them to feel it." },
      { title: "Likes that never buy", text: "A crowd of placards beside a hand full of money, never touching." },
    ],
    transcript: "You hired an agency, they promised you the moon. And what did you get? A report. A very pretty report. Charts, reach, impressions. But here's a question nobody asks. Where are the customers? Did the phone ring after your last campaign? Did even one person say, I saw your ad? Or do you just get likes from people who never buy? How many meetings last month? How many sales? If you stop marketing tomorrow, would anyone notice? Your agency is ghosting you. Now imagine the opposite. A poster that stops the scroll. A video that people forward. An offer that makes them call. That's not magic, that's strategy plus a little madness. We are Ink and Pixels. We don't chase likes, we chase leads. So ask yourself one last time, are you paying for marketing or for the results? If the answer is not really, then let's talk.",
  },
  {
    kind: "film",
    slug: "behind-every-post",
    title: "Behind every post",
    line: "A property agent, a kitchen, and the hours nobody sees.",
    filters: ["Video editing"],
    length: 48,
    posted: "21 December 2026",
    href: "https://www.instagram.com/ink.an.pixels/reel/DhN2ypeC0bV/",
    tint: "#5B5A45",
    alt: "A woman in a black blazer speaks in a bright kitchen while photographs of houses turn in a ring in front of her",
    idea: "Property videos show the house. This one stays on the person selling it, and lets the houses pass through her story.",
    craft: [
      "The graphics live in the room. Words sit behind her shoulders at the depth of the back wall, and she covers part of them as she moves.",
      "Everything stays quiet: soft type, slow moves and no effect louder than her voice.",
    ],
    stills: [
      { title: "Type with depth", text: "The key word is placed behind the speaker and partly hidden by her, like a sign on the wall." },
      { title: "A community, in three cards", text: "The people she mentions appear around her for as long as the sentence lasts." },
      { title: "Italics for emphasis", text: "Only the word she leans on gets the larger, slanted cut." },
    ],
    transcript: "My goal has always been to serve others. That's the foundation of everything I do as a real estate professional. Yes, I create content, you see me show up online consistently, but that is purely intentional for my clients. God has blessed me with this platform, a community full of real estate agents around the world, buyers locally and out of state, and what that means for my clients is real urgency. Before a listing ever hits the market, buyers already know it's coming. I built this to serve you, to glorify God, and to create a system that will work harder for you than the average agent ever will. So when these posts come across your feed, just know behind every single one are 14 hour days, late night phone calls, and me pouring everything I have into the best possible strategy for you and your family.",
  },
  {
    kind: "film",
    slug: "in-your-pocket",
    title: "Already in your pocket",
    line: "What used to cost thousands now costs nothing.",
    filters: ["Video editing"],
    length: 27,
    posted: "19 December 2026",
    href: "https://www.instagram.com/ink.an.pixels/reel/DhIGLRqzOQH/",
    tint: "#3E6B00",
    alt: "A woman speaks into a studio microphone with the word powerful glowing in green, framed by design guides",
    idea: "A podcast clip is one person talking. To hold a thumb for twenty-seven seconds, the edit has to move while she sits still.",
    craft: [
      "One acid green does all the work. It marks the word that matters, then floods the screen when the numbers get big.",
      "The selection box around the captions borrows from design software, a small wink to the people this is for.",
    ],
    stills: [
      { title: "A hard cut to white", text: "After seconds of dark, the subject of the film arrives on a blank page." },
      { title: "Zero, enlarged", text: "The whole argument is one number, so it gets the whole frame." },
      { title: "The count climbs", text: "The figure runs up under her as she says it, and stops with her." },
    ],
    transcript: "I think the most powerful business tool you have today is social media. Not just for marketing but because of its potential to go viral. We're living in a very unique time. Back in the day, you'd have to spend thousands of dollars on magazine ads, billboards or television commercials. But today, you can post a single Instagram reel for free. Literally, zero dollars and reach millions of people. That's the power of social media.",
  },
];

const pages = "https://rohitsainier.github.io/pages";
export const apps: App[] = [
  {
    kind: "app", slug: "creatorcut", title: "CreatorCut", line: "Record once. Get the reel and the wide cut.",
    filters: ["Mac and iPhone"], platforms: "Mac and iPhone", price: "Free, with a Pro upgrade", ground: "#F0B43C", dark: true, size: [1530, 1440],
    alt: "CreatorCut recording window with a teleprompter above portrait and landscape previews",
    about: "One take gives you a vertical video and a widescreen one. The portrait frame follows your face, the teleprompter follows your voice, and everything is processed on the device.",
    features: [
      { title: "Two formats, one take", text: "A 9:16 reel and a 16:9 video, both rendered locally." },
      { title: "A teleprompter that listens", text: "The script moves at the speed you talk, and waits when you pause." },
      { title: "It keeps you centred", text: "Face tracking moves the portrait crop, smoothed so small movements do not shake the frame." },
    ],
    get: { label: "Get it on the App Store", href: "https://apps.apple.com/in/app/creatorcut/id6770961941" }, page: `${pages}/creatorcut/`,
  },
  {
    kind: "app", slug: "vista", title: "Vista", line: "A browser that stays out of your screen share.",
    filters: ["Mac and iPhone"], platforms: "Mac", price: "$19.99, once", ground: "#CFC6F2", dark: true, size: [1600, 756],
    alt: "Vista browser start page with the You Can't See Me switch turned on",
    about: "Flip one switch and the whole window disappears from Zoom, Meet, Teams and screen recordings, while you keep using it as normal. Useful for speaker notes, client tabs and anything you would rather not present by accident.",
    features: [
      { title: "One switch", text: "It uses a standard macOS window setting, so there is nothing extra to install." },
      { title: "A proper browser", text: "Tabs, the shortcuts you know, and a choice of four search engines." },
      { title: "Private by default", text: "History stays on the Mac, trackers are blocked, and it can clear itself when you quit." },
    ],
    page: `${pages}/vista/`,
  },
  {
    kind: "app", slug: "mechkeys", title: "MechKeys", line: "The sound of a mechanical keyboard, without the keyboard.",
    filters: ["Mac and iPhone"], platforms: "Mac menu bar", price: "$4.99, once", ground: "#19B79B", dark: true, size: [795, 649],
    alt: "MechKeys menu showing the Cherry MX Blue sound pack and a VS Code profile",
    about: "A small menu bar app that plays a realistic key sound the moment you type. Give each app its own switch, or mute it in calls.",
    features: [
      { title: "A sound for every app", text: "Clicky in your editor, silent in meetings." },
      { title: "Never robotic", text: "Pitch and volume shift slightly on each stroke." },
      { title: "Fully offline", text: "It knows that a key was pressed, never which one." },
    ],
    facts: [{ value: "47", label: "sound packs built in" }, { value: "0", label: "bytes of data collected" }],
    get: { label: "Get MechKeys", href: "https://rohitsainier.gumroad.com/l/agdaac" }, page: `${pages}/mechkeys/`,
  },
  {
    kind: "app", slug: "inkling", title: "Inkling", line: "A quiet home for the lines you want to keep.",
    filters: ["Mac and iPhone"], platforms: "iPhone", price: "$0.99, once", ground: "#EADBC6", dark: true, size: [617, 1344],
    alt: "Inkling on an iPhone showing a quote card with overlapping pink and blue circles",
    about: "Save a sentence, and Inkling sets it as a card worth sharing. The AI that suggests lines and rewrites them runs on the phone, so your words stay there.",
    features: [
      { title: "Typeset for you", text: "Every quote becomes a card with considered type and spacing." },
      { title: "AI on the device", text: "Write a new line or reshape an old one without sending it anywhere." },
      { title: "The right size, every time", text: "Export for a story, a wallpaper, a portrait post and more." },
    ],
    get: { label: "Get Inkling", href: "https://rohitsainier.gumroad.com/l/vsttyg" }, page: `${pages}/inkling/`,
  },
  {
    kind: "app", slug: "quickkit", title: "QuickKit", line: "Twenty-five small tools, one click away.",
    filters: ["Mac and iPhone", "Developer tools"], platforms: "Mac menu bar", price: "Free", ground: "#D98BFF", dark: true, size: [578, 844],
    alt: "QuickKit panel with a search field and a grid of developer tools",
    about: "The little jobs that send you to a random website, collected in the menu bar: format JSON, pick a colour, test a pattern, make a password, shrink an image.",
    features: [
      { title: "Search, do not browse", text: "Press Command K and type what you need." },
      { title: "Works offline", text: "Only the link shortener needs a connection." },
      { title: "Native Swift", text: "No outside dependencies, and nothing to sign up for." },
    ],
    facts: [{ value: "25+", label: "tools in one panel" }],
    get: { label: "Get it on the Mac App Store", href: "https://apps.apple.com/in/app/quickkit/id6760336852?mt=12" }, page: `${pages}/quickkit/`,
  },
  {
    kind: "app", slug: "instagrab", title: "InstaGrab", line: "A whole profile, neatly filed.",
    filters: ["Mac and iPhone"], platforms: "Mac", price: "$9, once", ground: "#FF6B57", dark: true, size: [953, 1373],
    alt: "InstaGrab window part-way through downloading 36 posts from a profile",
    about: "Type a username and InstaGrab saves the photos and videos in original quality, sorted into folders, with a history of everything you have archived.",
    features: [
      { title: "Sorted as it saves", text: "Images and videos go to their own folders." },
      { title: "Stop at any point", text: "Cancel mid-download without a mess left behind." },
      { title: "No password typed", text: "It uses the login already in your browser and never stores a password." },
    ],
    get: { label: "Get InstaGrab", href: "https://rohitsainier.gumroad.com/l/yfdau" }, page: `${pages}/instagrab/`,
  },
  {
    kind: "app", slug: "flux-terminal", title: "Flux Terminal", line: "Say what you want. It writes the command.",
    filters: ["Developer tools"], platforms: "Mac", price: "Open source", ground: "#7440F0", dark: false, size: [1600, 582],
    alt: "Flux Terminal turning a plain English request into a find command",
    about: "A fast terminal built in Rust that turns plain English into shell commands, warns you about dangerous ones, and shares files straight to another machine.",
    features: [
      { title: "Your choice of model", text: "Works with Claude, OpenAI, or Ollama running on your own machine." },
      { title: "A network toolkit inside", text: "Port scans, DNS, certificates and Wi-Fi checks without leaving the window." },
      { title: "Drawn by the GPU", text: "Scanlines, matrix rain and six themes, for those who want them." },
    ],
    facts: [{ value: "28", label: "network and security tools" }, { value: "6", label: "themes" }],
    get: { label: "See it on GitHub", href: "https://github.com/rohitsainier/terminal" }, page: `${pages}/flux-terminal/`,
  },
  {
    kind: "app", slug: "bharatlink", title: "BharatLink", line: "Send a file to anyone. No server in the middle.",
    filters: ["Developer tools"], platforms: "Mac, Linux and Windows", price: "Free", ground: "#1F8A56", dark: false, size: [1310, 1468],
    alt: "Two terminal windows, one sending photo.jpg with BharatLink and the other receiving it",
    about: "Two terminals, one command each. BharatLink finds the other machine, encrypts the connection and moves the file directly, across the room or across networks.",
    features: [
      { title: "Always encrypted", text: "QUIC and TLS 1.3 on every connection, with no way to turn it off." },
      { title: "Picks up where it stopped", text: "A dropped connection resumes instead of starting again." },
      { title: "A command and a library", text: "Use it by hand, in scripts, or inside your own Rust app." },
    ],
    facts: [{ value: "0", label: "servers, accounts or clouds" }],
    get: { label: "Install from crates.io", href: "https://crates.io/crates/bharatlink" }, page: `${pages}/bharatlink/`,
  },
  {
    kind: "app", slug: "linkedcomment", title: "LinkedComment", line: "Something worth saying, before the thread moves on.",
    filters: ["Browser and web"], platforms: "Chrome", price: "Free", ground: "#9FE3C4", dark: true, size: [723, 464],
    alt: "LinkedComment panel with five comment styles and a Generate Reply button",
    about: "It spots posts that are taking off on LinkedIn and X, and drafts a comment in the tone you choose. You read it, change it, and decide whether to post.",
    features: [
      { title: "Five tones", text: "Insightful, supportive, curious, contrarian or critical." },
      { title: "Your angle", text: "Add a line about who you are, and the draft is written from there." },
      { title: "Your own key", text: "Works with Claude, OpenAI, Gemini or Ollama, and keys stay on your device." },
    ],
    get: { label: "Add to Chrome", href: "https://chromewebstore.google.com/detail/odicebaikojbnipgkeoemijoacodmkjd" }, page: `${pages}/linkedcomment/`,
  },
  {
    kind: "app", slug: "stylesnap", title: "StyleSnap", line: "Point at anything on the web. Take its style.",
    filters: ["Browser and web", "Developer tools"], platforms: "Chrome", price: "Free, Pro $1.99 a month", ground: "#FF8A2B", dark: true, size: [960, 1500],
    alt: "StyleSnap panel with an Activate Inspector button, page capture and export formats",
    about: "Hover over any part of a page to see how it is built, then copy it as CSS, Tailwind, SCSS or JavaScript. Pro exports whole components.",
    features: [
      { title: "Hover to read", text: "Computed styles, grouped and easy to scan." },
      { title: "Copy your way", text: "Four formats, one click." },
      { title: "Capture the page", text: "Full-length PNG or PDF, stitched for you." },
    ],
    get: { label: "Add to Chrome", href: "https://chromewebstore.google.com/detail/hcfbhgjjejahcgnjibhehpdihhpebhok" }, page: `${pages}/stylesnap/`,
  },
  {
    kind: "app", slug: "mdtomedium", title: "MD to Medium", line: "Write in Markdown. Paste into Medium.",
    filters: ["Browser and web"], platforms: "Web", price: "Free", ground: "#E9E7E1", dark: true, size: [1600, 1000],
    alt: "MD to Medium editor with Markdown on the left and a Medium-style preview on the right",
    about: "A two-pane editor that shows your article the way Medium will. One button copies it with the formatting intact.",
    features: [
      { title: "Live preview", text: "Headings, quotes and code appear as you type." },
      { title: "One copy, no clean-up", text: "Paste straight into Medium and the formatting holds." },
      { title: "Markdown or HTML", text: "Start from either, and save your work as a file." },
    ],
    get: { label: "Open the editor", href: `${pages}/mdtomedium/` }, page: `${pages}/mdtomedium/`,
  },
];

export const projects: Project[] = [...films, ...apps];
export const projectBySlug = (s: string) => projects.find((p) => p.slug === s);
/** Still image for any project: a film frame or an app cut-out. */
export const cover = (p: Project) => (p.kind === "film" ? `/media/work/${p.slug}.jpg` : `/media/work/apps/${p.slug}.png`);
export const credit = (p: Project) => (p.kind === "film" ? "Film for Instagram" : p.platforms);
