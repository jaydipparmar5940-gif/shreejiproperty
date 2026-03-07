import { useMemo, useState, useEffect } from "react";
import { adminStore } from "@/lib/adminStore";
import { PropertyListing } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

type Property = PropertyListing;

const PropertiesList = () => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const data = await adminStore.list();
      setRows(data);
    } catch (error: any) {
      toast({
        title: t('auth.error'),
        description: t('admin.loadError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((p) =>
      [
        p._id,
        p.listingId,
        p.title,
        p.location?.district,
        p.location?.taluka,
        p.location?.village,
        p.propertyType,
        p.status,
      ].some((v) => v?.toString().toLowerCase().includes(q)),
    );
  }, [query, rows]);

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin.deleteConfirm'))) return;
    try {
      await adminStore.remove(id);
      toast({
        title: t('auth.success'),
        description: t('admin.deleteSuccess'),
      });
      loadProperties();
    } catch (error: any) {
      toast({
        title: t('auth.error'),
        description: t('admin.deleteError'),
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">{t('property.loading')}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input placeholder={t('admin.searchProperties')} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button onClick={() => navigate("/admin/properties/new")}>{t('admin.addProperty')}</Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.title')}</TableHead>
              <TableHead>{t('property.location')}</TableHead>
              <TableHead>{t('admin.type')}</TableHead>
              <TableHead>{t('admin.status')}</TableHead>
              <TableHead>{t('property.price')}</TableHead>
              <TableHead>{t('admin.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p._id}>
                <TableCell>{p.title || `${p.propertyType} - ${p.location?.district || p.location?.taluka || 'Property'}`}</TableCell>
                <TableCell>{p.location?.district || p.location?.taluka || p.location?.village || 'N/A'}</TableCell>
                <TableCell>{p.propertyType}</TableCell>
                <TableCell>{p.status}</TableCell>
                <TableCell>
                  {p.pricing?.amount 
                    ? `₹${p.pricing.amount} ${p.pricing.unit === 'lakh' ? 'Lakh' : p.pricing.unit === 'crore' ? 'Crore' : p.pricing.unit}`
                    : 'N/A'}
                </TableCell>
                <TableCell className="space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/admin/properties/${p._id}/edit`}>{t('admin.edit')}</Link>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(p._id)}>
                    {t('admin.delete')}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  {loading ? t('common.loading') : t('property.noPropertiesFound')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default PropertiesList;
