import Image from "next/image";

export default function DashboardWelcomePage() {
  return (
    <main className="h-full flex items-center justify-center bg-background text-foreground px-4 relative">
      {/* Foreground content */}
      <div className="z-10 flex flex-col items-center text-center space-y-4">
        {/* Centered logo */}
        <Image
          alt="Moksha Logo"
          src="/logo.png"
          width={852}
          height={403}
          className="transition-transform duration-300 hover:scale-105 max-w-[200px]"
        />

        {/* Welcome text */}
        <div>
          <h2 className="text-5xl font-bold tracking-tight">
            Welcome to Moksha Dashboard
          </h2>
          <p className="text-muted-foreground text-lg mt-2">
            Explore the features and manage your account.
          </p>
        </div>
      </div>
    </main>
  );
}
