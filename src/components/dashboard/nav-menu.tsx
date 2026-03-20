"use client";

import {
  AppWindow,
  CalendarDays,
  File,
  Home,
  ImagePlay,
  Mail,
  MessageCircle,
  User,
} from "lucide-react";

import { useCallback } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { cn } from "@/lib/utils";

interface NavMenuItem {
  title: string;
  url: string;
  icon_name?: string;
  isActive?: boolean;
  items?: NavMenuItem[];
}

export interface NavMenuProps {
  title?: string;
  items: NavMenuItem[];
  hiddenIcon?: boolean;
}

export function NavMenu({ title, items, hiddenIcon }: NavMenuProps) {
  const pathname = usePathname();

  const getIcon = useCallback((iconName?: string) => {
    switch (iconName) {
      case "home":
        return <Home className="size-4" />;
      case "user":
        return <User className="size-4" />;
      case "calendar":
        return <CalendarDays className="size-4" />;
      case "image":
        return <ImagePlay className="size-4" />;
      case "file-text":
        return <File className="size-4" />;
      case "mail":
        return <Mail className="size-4" />;
      case "message-square":
        return <MessageCircle className="size-4" />;
      case "certificate":
        return <AppWindow className="size-4" />;
      default:
        return null;
    }
  }, []);

  return (
    <SidebarGroup
      className={cn({ "group-data-[collapsible=icon]:hidden": hiddenIcon })}
    >
      <SidebarGroupLabel>{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton tooltip={item.title} asChild>
              <Link
                href={item.url}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-md transition-colors",
                  pathname === item.url && "bg-gray-200"
                )}
              >
                {getIcon(item.icon_name)}
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

type NavMenuSkeletonProps = {
  title?: string;
  itemCount?: number;
  hiddenIcon?: boolean;
};

export function NavMenuSkeleton({
  title,
  itemCount = 5,
  hiddenIcon = false,
}: NavMenuSkeletonProps) {
  return (
    <SidebarGroup
      className={cn({ "group-data-[collapsible=icon]:hidden": hiddenIcon })}
      role="status"
      aria-label={title ? `${title} loading` : "navigation loading"}
    >
      {title ? (
        <SidebarGroupLabel>
          <div className="h-4 w-28 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
        </SidebarGroupLabel>
      ) : null}

      <SidebarMenu>
        {Array.from({ length: itemCount }).map((_, i) => (
          <SidebarMenuItem key={i}>
            <SidebarMenuButton asChild>
              <div className="flex items-center gap-2 px-3 py-2 rounded-md">
                {!hiddenIcon && (
                  <span className="inline-block h-5 w-5 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
                )}
                <span className="inline-block h-4 w-36 rounded-md bg-gray-200 dark:bg-gray-700 animate-pulse" />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

export default NavMenu;
