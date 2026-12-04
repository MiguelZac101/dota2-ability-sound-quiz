import type { ReactNode } from "react";

function Corner({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute h-3.5 w-3.5 border-white/25 ${className}`}
    />
  );
}

export default function ScreenFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto flex min-h-dvh w-full flex-col bg-[radial-gradient(120%_70%_at_50%_0%,#2a1f4d_0%,#150f2b_55%,#0d0a1c_100%)] px-5 pb-10 pt-12 text-white md:w-3/5 md:border-x md:border-white/10 md:shadow-[0_0_80px_rgba(0,0,0,0.75)] lg:w-1/3 lg:min-w-[420px] lg:max-w-[520px]">
      <Corner className="left-6 top-6 border-l-2 border-t-2" />
      <Corner className="right-6 top-6 border-r-2 border-t-2" />
      <Corner className="bottom-6 left-6 border-b-2 border-l-2" />
      <Corner className="bottom-6 right-6 border-b-2 border-r-2" />
      {children}
    </div>
  );
}
