import AutoBreadcrumb from "@/components/dashboard/AutoBreadcrumb";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { auth } from "@/auth/auth";
import { hasPermission } from "@/lib/permissions";
import { notFound } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) {
    return notFound();
  }

  const canViewDashboard = hasPermission(session.user, "DASHBOARD", "VIEW");
  if (!canViewDashboard) {
    return notFound();
  }

  return (
    <div className="">
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <AutoBreadcrumb />
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-4">
            {children}</main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}