import loadingSvg from "@/assets/svg/loading.svg";
import { cn } from "@/lib/utils";

interface LoadingFallbackProps {
  className?: string;
}

export const LoadingFallback = ({ className }: LoadingFallbackProps) => (
  <div
    className={cn(
      "flex min-h-[200px] w-full items-center justify-center",
      className,
    )}
    role="status"
    aria-label="Loading"
  >
    <img
      src={loadingSvg}
      alt=""
      className="h-40 w-40 object-contain"
      aria-hidden="true"
    />
  </div>
);
