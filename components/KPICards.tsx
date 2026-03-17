import { AnimatedNumber } from "@/components/AnimatedNumber";

interface Props {
  totals: {
    views: number;
    likes: number;
    comments: number;
    engagement: number;
  };
  labels?: {
    views: string;
    likes: string;
    comments: string;
    engagement: string;
  };
}

export function KPICards({ totals, labels }: Props) {
  const items = [
    { label: labels?.views ?? "Total Views", value: totals.views },
    { label: labels?.likes ?? "Total Likes", value: totals.likes },
    { label: labels?.comments ?? "Total Comments", value: totals.comments },
    { label: labels?.engagement ?? "Total Engagement", value: totals.engagement }
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item, index) => (
        <div
          key={item.label}
          className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-card backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90"
        >
          <span
            className="absolute left-0 top-0 h-1.5 w-full"
            style={{
              background:
                index === 0
                  ? "linear-gradient(90deg,#3b82f6,#60a5fa)"
                  : index === 1
                    ? "linear-gradient(90deg,#8b5cf6,#a78bfa)"
                    : index === 2
                      ? "linear-gradient(90deg,#14b8a6,#2dd4bf)"
                      : "linear-gradient(90deg,#f59e0b,#fbbf24)"
            }}
          />
          <p className="text-xs uppercase tracking-wide text-slate-500">{item.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            <AnimatedNumber value={item.value} />
          </p>
        </div>
      ))}
    </div>
  );
}
