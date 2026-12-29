/** Set only for the GitHub Pages build, where the site lives in a folder and has no server. */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const serverless = process.env.NEXT_PUBLIC_SERVERLESS === "1";

/** Address of a file in public/ for anything that is not next/image. */
export const asset = (path: string) => base + path;
