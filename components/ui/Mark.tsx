/** The drop. Also the favicon. */
export const DROP = "M12 1.6C15.9 7 20 11 20 15.2a8 8 0 0 1-16 0C4 11 8.1 7 12 1.6Z";
export function Mark({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden><path d={DROP} fill="currentColor" /><path d="M8 15.4a4 4 0 0 0 3.4 4" fill="none" stroke="var(--color-void)" strokeWidth="1.6" strokeLinecap="round" /></svg>;
}
