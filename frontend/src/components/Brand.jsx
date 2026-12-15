import { BookOpenCheck } from "lucide-react";

export default function Brand({ light = false, compact = false }) {
  return (
    <a className={`brand ${light ? "brand-light" : ""}`} href="/" aria-label="Sai Success Point home">
      <span className="brand-mark">
        <BookOpenCheck size={22} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="brand-copy">
          <strong>Sai Success Point</strong>
          <small>Praveen Batra · Mathematics Educator</small>
        </span>
      )}
    </a>
  );
}
