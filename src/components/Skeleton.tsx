const LINE =
  "relative h-3.5 overflow-hidden rounded-lg bg-skeleton after:absolute after:inset-0 after:-translate-x-full after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-shimmer after:to-transparent after:content-['']";

export function Skeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-2.5 rounded-card border border-line bg-card p-4 shadow-card">
      <div className="flex justify-between">
        <div className={`${LINE} h-5 w-20`} />
        <div className={`${LINE} h-5 w-16`} />
      </div>
      <div className={`${LINE} h-5 w-[65%]`} />
      <div className={LINE} />
      <div className={`${LINE} w-[55%]`} />
    </div>
  );
}

export function SkeletonDetail() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4 rounded-card border border-line bg-card p-6 shadow-card">
      <div className={`${LINE} h-5 w-24`} />
      <div className={`${LINE} h-7 w-[60%]`} />
      <div className={`${LINE} h-11 rounded-input`} />
      <div className={LINE} />
      <div className={LINE} />
      <div className={`${LINE} w-[70%]`} />
    </div>
  );
}
