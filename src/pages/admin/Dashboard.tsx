import { Card, CardContent } from "@/components/ui/card";
import { adminStore } from "@/lib/adminStore";
import { useEffect } from "react";
import { Property } from "@/types/property";

const AdminDashboard = () => {
  useEffect(() => {
    const seed: Omit<Property, "createdAt" | "updatedAt">[] = [
      {
        id: "SP-2510-0001",
        title: "Premium Agricultural Land with Irrigation",
        location: "Sonipat, Haryana",
        area: "5 Acres",
        price: "₹75 Lakhs",
        type: "Agricultural",
        status: "New",
        description: "Seeded from demo data",
      },
      {
        id: "SP-2510-0002",
        title: "Commercial Plot Near Highway",
        location: "Greater Noida, UP",
        area: "2.5 Acres",
        price: "₹2.5 Crores",
        type: "Commercial",
        status: "Available",
        description: "Seeded from demo data",
      },
      {
        id: "SP-2510-0003",
        title: "Industrial Land Development Ready",
        location: "Manesar, Haryana",
        area: "10 Acres",
        price: "₹8 Crores",
        type: "Industrial",
        status: "Available",
        description: "Seeded from demo data",
      },
    ];
    adminStore.seedIfEmpty(seed as unknown as Property[]);
  }, []);

  const all = adminStore.list();
  const stats = {
    total: all.length,
    available: all.filter((p) => p.status === "Available").length,
    sold: all.filter((p) => p.status === "Sold").length,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">Total Properties</div>
          <div className="text-3xl font-bold">{stats.total}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">Available</div>
          <div className="text-3xl font-bold">{stats.available}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">Sold</div>
          <div className="text-3xl font-bold">{stats.sold}</div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
