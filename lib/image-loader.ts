/** GitHub Pages cannot resize images, so scripts/pages.mjs makes the sizes ahead of time. */
export default function loader({ src, width }: { src: string; width: number }) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/img${src.replace(/\.\w+$/, "")}-${width}.webp`;
}
