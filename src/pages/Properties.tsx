import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PropertyCard from "@/components/PropertyCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";


type Property = Database["public"]["Tables"]["properties"]["Row"];

type PropertyType = Database["public"]["Enums"]["property_type"];

type PropertyStatus = Database["public"]["Enums"]["property_status"];

const imageMap: Record<string, string> = {
  "property-1": property1,
  "property-2": property2,
  "property-3": property3,
};

const ALL = "All" as const;

const Properties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<typeof ALL | PropertyType>(ALL);
  const [status, setStatus] = useState<typeof ALL | PropertyStatus>(ALL);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setProperties(data || []);
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesQuery = q
        ? [p.id, p.title, p.location, p.type, p.status].some((v) => v?.toLowerCase().includes(q))
        : true;
      const matchesType = type === ALL ? true : p.type === type;
      const matchesStatus = status === ALL ? true : p.status === status;
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [properties, query, type, status]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading properties...</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 pb-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-6">
            <h1 className="text-3xl font-bold">All Properties</h1>
            <div className="flex gap-2">
              <Input
                placeholder="Search by title, location, id..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-64"
              />
              <Select value={type} onValueChange={(v) => setType(v as any)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All Types</SelectItem>
                  {(["Agricultural", "Commercial", "Industrial", "Residential"] as PropertyType[]).map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All Status</SelectItem>
                  {(["Available", "New", "Sold", "Pending"] as PropertyStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((property, idx) => (
              <PropertyCard
                key={property.id}
                id={property.id}
                title={property.title}
                location={property.location}
                area={property.area}
                price={property.price}
                type={property.type}
                status={property.status}
                image={imageMap[`property-${(idx % 3) + 1}`] || property1}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center text-muted-foreground mt-10">No properties found.</div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Properties;
