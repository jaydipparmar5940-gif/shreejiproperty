import { NavLink, Outlet } from "react-router-dom";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Building2, LayoutDashboard, PlusCircle } from "lucide-react";

const AdminLayout = () => {
  return (
    <SidebarProvider>
      <Sidebar className="bg-card">
        <SidebarHeader>
          <div className="px-2 py-1.5 text-sm font-semibold">Admin Panel</div>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Manage</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <NavLink to="/admin" end className={({ isActive }) => "block"}>
                    {({ isActive }) => (
                      <SidebarMenuButton isActive={isActive}>
                        <LayoutDashboard />
                        <span>Dashboard</span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <NavLink to="/admin/properties" className={({ isActive }) => "block"}>
                    {({ isActive }) => (
                      <SidebarMenuButton isActive={isActive}>
                        <Building2 />
                        <span>Properties</span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <NavLink to="/admin/properties/new" className={({ isActive }) => "block"}>
                    {({ isActive }) => (
                      <SidebarMenuButton isActive={isActive}>
                        <PlusCircle />
                        <span>Add Property</span>
                      </SidebarMenuButton>
                    )}
                  </NavLink>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="text-xs text-muted-foreground px-2 py-1">© {new Date().getFullYear()} Shreeji</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <div className="flex items-center gap-2 border-b px-4 h-12">
          <SidebarTrigger />
          <div className="text-sm text-muted-foreground">Admin</div>
          <div className="ml-auto">
            <Button size="sm" asChild>
              <a href="/">View Site</a>
            </Button>
          </div>
        </div>
        <div className="p-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AdminLayout;
