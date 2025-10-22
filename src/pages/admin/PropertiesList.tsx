import { useMemo, useState } from "react";
import { adminStore } from "@/lib/adminStore";
import { Property } from "@/types/property";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link, useNavigate } from "react-router-dom";

const PropertiesList = () => {
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Property[]>(() => adminStore.list());
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((p) =>
      [p.id, p.title, p.location, p.type, p.status].some((v) => v.toLowerCase().includes(q)),
    );
  }, [query, rows]);

  const handleDelete = (id: string) => {
    if (!confirm("Delete this property?")) return;
    adminStore.remove(id);
    setRows(adminStore.list());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Input placeholder="Search properties..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button onClick={() => navigate("/admin/properties/new")}>Add Property</Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.id}</TableCell>
                <TableCell>{p.title}</TableCell>
                <TableCell>{p.location}</TableCell>
                <TableCell>{p.type}</TableCell>
                <TableCell>{p.status}</TableCell>
                <TableCell>{p.price}</TableCell>
                <TableCell className="space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/admin/properties/${p.id}/edit`}>Edit</Link>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(p.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No properties found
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
