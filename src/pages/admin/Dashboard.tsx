import { Card, CardContent } from "@/components/ui/card";
import { adminStore } from "@/lib/adminStore";
import { useEffect, useState } from "react";
import { Database } from "@/integrations/supabase/types";
import { useTranslation } from "react-i18next";

type Property = Database["public"]["Tables"]["properties"]["Row"];

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    sold: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const all = await adminStore.list();
      setStats({
        total: all.length,
        available: all.filter((p) => p.status === "Available").length,
        sold: all.filter((p) => p.status === "Sold").length,
      });
    } catch (error) {
      console.error("Failed to load stats:", error);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">{t('admin.totalProperties')}</div>
          <div className="text-3xl font-bold">{stats.total}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">{t('admin.available')}</div>
          <div className="text-3xl font-bold">{stats.available}</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="text-sm text-muted-foreground">{t('admin.sold')}</div>
          <div className="text-3xl font-bold">{stats.sold}</div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
