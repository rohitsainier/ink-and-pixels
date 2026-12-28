export const process = [
  { key: "discover", title: "Discover", text: "Understand the idea, audience and objectives.", detail: "We ask a lot of questions and write the answer down in one sentence." },
  { key: "imagine", title: "Imagine", text: "Explore creative and technical possibilities.", detail: "Many shapes, fast. The strange ones stay on the wall longest." },
  { key: "design", title: "Design", text: "Build the visual direction and experience.", detail: "The rules appear: proportion, colour, motion, tone." },
  { key: "engineer", title: "Engineer", text: "Develop, automate and bring the idea to life.", detail: "Structure under the surface, tested where it will be used." },
  { key: "launch", title: "Launch", text: "Deliver, optimize and scale.", detail: "It leaves the studio, and we stay close while it finds its feet." },
] as const;

export interface ToolGroup { key: string; name: string; use: string; tools: { name: string; icon?: string }[] }

export const toolGroups: ToolGroup[] = [
  { key: "ai", name: "AI and LLMs", use: "Reading, writing, seeing and deciding. We choose the model after we understand the job.", tools: [{ name: "Claude", icon: "claude" }, { name: "OpenAI" }, { name: "Gemini", icon: "googlegemini" }, { name: "Hugging Face", icon: "huggingface" }, { name: "PyTorch", icon: "pytorch" }, { name: "Ollama", icon: "ollama" }] },
  { key: "3d", name: "3D", use: "Every 3D scene on this page was modelled, lit and rendered here.", tools: [{ name: "Blender", icon: "blender" }, { name: "Cycles" }, { name: "Three.js", icon: "threedotjs" }, { name: "GLSL" }, { name: "Houdini", icon: "houdini" }] },
  { key: "film", name: "Video and motion", use: "Cut, grade, animate, mix and master for every format.", tools: [{ name: "DaVinci Resolve", icon: "davinciresolve" }, { name: "Premiere Pro" }, { name: "After Effects" }, { name: "FFmpeg", icon: "ffmpeg" }, { name: "ElevenLabs", icon: "elevenlabs" }] },
  { key: "web", name: "Web", use: "Fast, accessible sites and apps, including the one you are on.", tools: [{ name: "React", icon: "react" }, { name: "Next.js", icon: "nextdotjs" }, { name: "TypeScript", icon: "typescript" }, { name: "Tailwind", icon: "tailwindcss" }, { name: "GSAP" }] },
  { key: "backend", name: "Backend", use: "The quiet half: data, queues, models and the services that connect them.", tools: [{ name: "Python", icon: "python" }, { name: "FastAPI", icon: "fastapi" }, { name: "Postgres", icon: "postgresql" }, { name: "Redis", icon: "redis" }, { name: "Docker", icon: "docker" }] },
  { key: "apple", name: "Apple platforms", use: "Native Mac and iPhone software that feels at home on the device.", tools: [{ name: "Swift", icon: "swift" }, { name: "SwiftUI" }, { name: "Xcode", icon: "xcode" }, { name: "App Store", icon: "appstore" }] },
  { key: "automation", name: "APIs and automation", use: "Your existing tools, finally talking to each other.", tools: [{ name: "n8n", icon: "n8n" }, { name: "Make", icon: "make" }, { name: "Zapier", icon: "zapier" }, { name: "Stripe", icon: "stripe" }, { name: "Notion", icon: "notion" }, { name: "Shopify", icon: "shopify" }] },
];

export const brief = {
  kinds: ["A film or advert", "A set of AI-made content", "A website", "An app or product", "An automation", "Something hard to name"],
  budgets: ["Under $2,000", "$2,000 to $5,000", "$5,000 to $15,000", "$15,000 to $50,000", "Over $50,000", "Not sure yet"],
  timelines: ["As soon as possible", "Within a month", "One to three months", "Three months or more", "Flexible"],
} as const;
