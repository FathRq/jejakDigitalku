import { cn } from "../../lib/utils";

const SIZES = {
  phone: "md:max-w-lg lg:max-w-md lg:h-[min(880px,calc(100svh-3rem))]",
  focus: "md:max-w-2xl lg:max-w-3xl lg:h-[min(920px,calc(100svh-3rem))]",
  stage: "md:max-w-2xl lg:max-w-4xl lg:h-[min(960px,calc(100svh-3rem))]",
  wide: "md:max-w-2xl lg:max-w-6xl lg:h-[calc(100svh-3rem)]",
};

export function PhoneFrame({ children, size = "phone", className = "" }) {
  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top,#ede9fe_0%,#f7f5fb_45%,#f7f5fb_100%)] md:grid md:place-items-center md:p-4 lg:p-6">
      <div
        className={cn(
          "relative mx-auto flex h-svh w-full max-w-md flex-col overflow-hidden bg-canvas",
          "md:h-[calc(100svh-2rem)] md:rounded-[2rem] md:border md:border-white/70 md:shadow-float",
          SIZES[size] ?? SIZES.phone,
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
