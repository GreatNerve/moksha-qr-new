import { ApplicationName, isVipMode } from "@/constant/config";
import Image from "next/image";

export default function DashboardWelcomePage() {
  return (
    <main className="h-full flex items-center justify-center bg-background text-foreground px-4 relative">
      {/* Foreground content */}
      <div className="z-10 flex flex-col items-center text-center space-y-4">
        {/* Centered logo */}
        { isVipMode && (
        <Image
          alt="Moksha Logo"
          src="/vip-logo.png"
          width={852}
          height={403}
          className="transition-transform duration-300 hover:scale-105 max-w-[200px]"
        />
        )}
         { !isVipMode && (
        <Image
          alt="Moksha Logo"
          src="/logo.png"
          width={852}
          height={403}
          className="transition-transform duration-300 hover:scale-105 max-w-[200px]"
        />
        )}

        {/* Welcome text */}
        <div>
          <h2 className="text-5xl font-bold tracking-tight">
            Welcome to {ApplicationName} Dashboard
          </h2>
          <p className="text-muted-foreground text-lg mt-2">
            Send out QR entry passes, manage users, and oversee event operations with ease.
          </p>
        </div>
      </div>
    </main>
  );
}
