"use client";
import Image from "next/image";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenuButton,
  SidebarRail,
} from "@/components/ui/sidebar";

import { useUser } from "@/hooks/useUser";
import { hasPermission } from "@/lib/permissions";
import { useMemo } from "react";
import { NavMenu, NavMenuSkeleton } from "./nav-menu";
import { NavUser } from "./nav-user";
import { ApplicationName, isVipMode } from "@/constant/config";
import { is } from "date-fns/locale";

type TNavMainItem = {
  title: string;
  url: string;
  icon_name?: string;
  isActive?: boolean;
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, isLoading } = useUser();

  const generalMenuItems: TNavMainItem[] = useMemo(() => [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon_name: "home",
    },
  ], []);

  const qrMenuItems: TNavMainItem[] = useMemo(() => [
    {
      title: isVipMode ? "VIP QR Management" : "QR Management",
      url: "/dashboard/qr",
      icon_name: "qr-code",
    },
  ], []);

  const adminMenuItems: TNavMainItem[] = useMemo(() => [
    {
      title: "Users",
      url: "/dashboard/users",
      icon_name: "user",
    },
  ], []);

  const memoUser = useMemo(() => user, [user]);
  const canViewUser = useMemo(
    () => hasPermission(memoUser, "USER", "VIEW"),
    [memoUser],
  );
  const canViewQr = useMemo(() => hasPermission(memoUser, "QR", "VIEW"), [memoUser]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <Link href="/" className="flex items-center justify-center gap-2">
            <div className="flex aspect-square size-6 items-center justify-center ">
              {!isVipMode && (
              <Image
                src="/logo.png"
                width={852}
                height={403}
                alt="Moksha Logo"
                className="shadow-lg object-center transition-shadow duration-300 transform hover:scale-105"
              />
              )}
              { isVipMode && (
              <Image
                src="/vip-logo.png"
                width={852}
                height={403}
                alt="Moksha VIP Logo"
                className="shadow-lg object-center transition-shadow duration-300 transform hover:scale-105"
              />
              )}
            </div>
            <div className="flex-1 text-left text-sm leading-tight flex items-center gap-2">
              <span className="truncate font-semibold text-[16px]">{ApplicationName}</span>
            </div>
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>

      <SidebarContent>
        {isLoading ? (
          <NavMenuSkeleton itemCount={3} hiddenIcon />
        ) : (
          <>
            <NavMenu title="General" items={generalMenuItems} />
            {canViewQr && <NavMenu title="QR Management" items={qrMenuItems} />}
            {canViewUser && <NavMenu title="Admin" items={adminMenuItems} />}
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} isLoading={isLoading} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
