import { z } from "zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { adminStore } from "@/lib/adminStore";
import { PropertyListing } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

type PropertyType = "agricultural" | "commercial" | "industrial" | "residential";
type PropertyStatus = "active" | "pending_review" | "sold" | "rejected";

const schema = z.object({
  title: z.string().min(3, "Title is required").optional(),
  propertyType: z.enum(["agricultural", "commercial", "industrial", "residential"]),
  district: z.string().min(2, "District is required"),
  taluka: z.string().optional(),
  village: z.string().optional(),
  areaValue: z.string().min(1, "Area value is required"),
  areaUnit: z.enum(["sqft", "sqm", "acre", "hectare", "guntha"]),
  priceAmount: z.string().min(1, "Price is required"),
  priceUnit: z.enum(["lakh", "crore", "per_sqft", "per_sqm", "per_acre"]),
  status: z.enum(["active", "pending_review", "sold", "rejected"]),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const PropertyForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      propertyType: "agricultural",
      district: "",
      taluka: "",
      village: "",
      areaValue: "",
      areaUnit: "sqft",
      priceAmount: "",
      priceUnit: "lakh",
      status: "active",
      description: "",
    },
  });

  useEffect(() => {
    if (id) {
      loadProperty(id);
    }
  }, [id]);

  const loadProperty = async (propertyId: string) => {
    try {
      const existing = await adminStore.get(propertyId);
      if (existing) {
        form.reset({
          title: existing.title || "",
          propertyType: existing.propertyType as PropertyType,
          district: existing.location?.district || "",
          taluka: existing.location?.taluka || "",
          village: existing.location?.village || "",
          areaValue: existing.area?.value?.toString() || "",
          areaUnit: existing.area?.unit as "sqft" | "sqm" | "acre" | "hectare" | "guntha" || "sqft",
          priceAmount: existing.pricing?.amount?.toString() || "",
          priceUnit: existing.pricing?.unit as "lakh" | "crore" | "per_sqft" | "per_sqm" | "per_acre" || "lakh",
          status: existing.status as PropertyStatus,
          description: existing.description || "",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to load property",
        variant: "destructive",
      });
    }
  };

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const listingData = {
        propertyType: values.propertyType,
        location: {
          district: values.district,
          taluka: values.taluka,
          village: values.village,
        },
        area: {
          value: parseFloat(values.areaValue),
          unit: values.areaUnit,
        },
        pricing: {
          amount: parseFloat(values.priceAmount),
          unit: values.priceUnit,
        },
        status: values.status,
        description: values.description,
        ...(values.title && { title: values.title }),
      };

      if (id) {
        await adminStore.update(id, listingData);
        toast({
          title: "Success",
          description: "Property updated successfully",
        });
      } else {
        await adminStore.create({
          ...listingData,
          contact: {
            name: "Admin",
            phone: "0000000000",
            email: "admin@shreejiproperty.com",
          },
        });
        toast({
          title: "Success",
          description: "Property created successfully",
        });
      }
      navigate("/admin/properties");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save property",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            name="district"
            render={({ field }) => (
              <FormItem>
                <FormLabel>District *</FormLabel>
                <FormControl>
                  <Input placeholder="Anand" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="taluka"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Taluka</FormLabel>
                  <FormControl>
                    <Input placeholder="Anand" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="village"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Village</FormLabel>
                  <FormControl>
                    <Input placeholder="Village name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="areaValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Area Value *</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="5" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="areaUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Area Unit *</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sqft">Square Feet</SelectItem>
                        <SelectItem value="sqm">Square Meter</SelectItem>
                        <SelectItem value="acre">Acre</SelectItem>
                        <SelectItem value="hectare">Hectare</SelectItem>
                        <SelectItem value="guntha">Guntha</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="priceAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price Amount *</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="75" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="priceUnit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price Unit *</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lakh">Lakh</SelectItem>
                        <SelectItem value="crore">Crore</SelectItem>
                        <SelectItem value="per_sqft">Per Sqft</SelectItem>
                        <SelectItem value="per_sqm">Per Sqm</SelectItem>
                        <SelectItem value="per_acre">Per Acre</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="propertyType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Property Type *</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="agricultural">Agricultural</SelectItem>
                        <SelectItem value="commercial">Commercial</SelectItem>
                        <SelectItem value="industrial">Industrial</SelectItem>
                        <SelectItem value="residential">Residential</SelectItem>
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
                  <FormLabel>Status *</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="pending_review">Pending Review</SelectItem>
                        <SelectItem value="sold">Sold</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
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
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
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
