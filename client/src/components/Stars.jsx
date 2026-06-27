import { Star } from "lucide-react";

export function Stars({ value = 0, onChange, label = "Rating" }) {
  return (
    <div className="stars" aria-label={`${label}: ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          className={score <= value ? "filled" : ""}
          onClick={() => onChange?.(score)}
          disabled={!onChange}
          aria-label={`${score} star${score === 1 ? "" : "s"}`}
        >
          <Star size={18} fill="currentColor" />
        </button>
      ))}
    </div>
  );
}
