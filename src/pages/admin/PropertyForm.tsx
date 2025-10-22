import { z } from "zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { adminStore } from "@/lib/adminStore";
import { Property, PropertyType, PropertyStatus } from "@/types/property";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const schema = z.object({
  id: z.string().min(5, "ID is required"),
  title: z.string().min(3, "Title is required"),
  location: z.string().min(2, "Location is required"),
  area: z.string().min(1, "Area is required"),
  price: z.string().min(1, "Price is required"),
  type: z.enum(["Agricultural", "Commercial", "Industrial", "Residential"] as [PropertyType, ...PropertyType[]]),
  status: z.enum(["Available", "New", "Sold", "Pending"] as [PropertyStatus, ...PropertyStatus[]]),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const PropertyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      id: "",
      title: "",
      location: "",
      area: "",
      price: "",
      type: "Agricultural",
      status: "Available",
      description: "",
    },
  });

  useEffect(() => {
    if (id) {
      const existing = adminStore.get(id);
      if (existing) {
        form.reset({
          id: existing.id,
          title: existing.title,
          location: existing.location,
          area: existing.area,
          price: existing.price,
          type: existing.type,
          status: existing.status,
          description: existing.description ?? "",
        });
      }
    }
  }, [id]);

  const onSubmit = (values: FormValues) => {
    const payload: Omit<Property, "createdAt" | "updatedAt"> = {
      id: values.id,
      title: values.title,
      location: values.location,
      area: values.area,
      price: values.price,
      type: values.type,
      status: values.status,
      description: values.description,
    };

    if (id) {
      adminStore.update(id, payload);
    } else {
      adminStore.create(payload);
    }
    navigate("/admin/properties");
  };

  return (
    <div className="max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property ID</FormLabel>
                <FormControl>
                  <Input placeholder="SP-2510-0004" {...field} disabled={!!id} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input placeholder="Property title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="City, State" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="area"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Area</FormLabel>
                  <FormControl>
                    <Input placeholder="5 Acres" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price</FormLabel>
                  <FormControl>
                    <Input placeholder="₹75 Lakhs" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {(["Agricultural", "Commercial", "Industrial", "Residential"] as PropertyType[]).map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {(["Available", "New", "Sold", "Pending"] as PropertyStatus[]).map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input placeholder="Short description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex gap-2">
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default PropertyForm;
