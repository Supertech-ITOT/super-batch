import ModuleHeader from "@/common/components/module-header";
import Navigation from "@/common/components/navigation/navigation";

export default function ModuleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex h-full flex-col sm:flex-row">
      <Navigation />

      <ModuleHeader />

      <section className="relative flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden pt-18 pb-14 sm:pb-0  scrollbar-gutter-stable">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(600px circle at 50% 0%, color-mix(in oklch, var(--primary) 16%, transparent), transparent 70%), radial-gradient(500px circle at 0% 50%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%), radial-gradient(560px circle at 100% 100%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)",
            }}
          />
        </div>

        {children}
      </section>
    </div>
  );
}
