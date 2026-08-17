import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  value: number | null;
  onChange?: (value: number) => void;
  size?: "sm" | "md";
}

export function RatingStars({ value, onChange, size = "md" }: RatingStarsProps) {
  const stars = [1, 2, 3, 4, 5];
  const starSize = size === "sm" ? "size-3.5" : "size-5";

  return (
    <div className="flex items-center gap-0.5" role={onChange ? "radiogroup" : undefined}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          className={cn("text-muted-foreground", onChange && "cursor-pointer hover:text-primary")}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          <Star className={cn(starSize, value !== null && star <= value && "fill-primary text-primary")} />
        </button>
      ))}
    </div>
  );
}
