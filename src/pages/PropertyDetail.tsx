import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  ArrowLeft, MapPin, Maximize2, Calendar, FileText, 
  Phone, Mail, Share2, Heart, TrendingUp 
} from "lucide-react";
import property1 from "@/assets/property-1.jpg";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadProperty(id);
    }
  }, [id]);

  const loadProperty = async (propertyId: string) => {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", propertyId)
        .maybeSingle();

      if (error) throw error;
      setProperty(data);
    } catch (error) {
      console.error("Failed to load property:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading property...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Property Not Found</h1>
            <Link to="/">
              <Button variant="hero">Go Back Home</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-6 transition-smooth">
            <ArrowLeft className="h-4 w-4" />
            Back to Properties
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Image Gallery */}
              <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden mb-6 shadow-elegant">
                <img 
                  src={property1} 
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge className="bg-primary text-primary-foreground shadow-gold">
                    {property.type}
                  </Badge>
                  <Badge className="bg-secondary text-secondary-foreground">
                    {property.status}
                  </Badge>
                </div>
                <div className="absolute top-4 right-4 flex gap-2">
                  <Button size="icon" variant="secondary" className="rounded-full">
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="secondary" className="rounded-full">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Property Details */}
              <Card className="mb-6 shadow-card">
                <CardContent className="p-8">
                  <div className="mb-6">
                    <div className="flex items-start justify-between mb-2">
                      <h1 className="text-3xl md:text-4xl font-bold">{property.title}</h1>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground mb-1">Price</div>
                        <div className="text-3xl font-bold text-primary">{property.price}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{property.location}</span>
                      <span className="mx-2">•</span>
                      <span className="font-mono text-sm">{property.id}</span>
                    </div>
                  </div>

                  {/* Key Features */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8 pb-8 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="bg-muted p-3 rounded-lg">
                        <Maximize2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Total Area</div>
                        <div className="font-semibold">{property.area}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="bg-muted p-3 rounded-lg">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Listed</div>
                        <div className="font-semibold">
                          {new Date(property.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {property.description && (
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold mb-4">Description</h2>
                      <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Contact Form */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24 shadow-elegant">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-6">Interested in this property?</h3>
                  
                  <div className="space-y-4 mb-6">
                    <input 
                      type="text" 
                      placeholder="Your Name" 
                      className="w-full px-4 py-3 rounded-lg border border-input bg-background"
                    />
                    <input 
                      type="email" 
                      placeholder="Email Address" 
                      className="w-full px-4 py-3 rounded-lg border border-input bg-background"
                    />
                    <input 
                      type="tel" 
                      placeholder="Phone Number" 
                      className="w-full px-4 py-3 rounded-lg border border-input bg-background"
                    />
                    <textarea 
                      placeholder="Message (Optional)" 
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg border border-input bg-background resize-none"
                    />
                  </div>

                  <Button variant="hero" className="w-full mb-4" size="lg">
                    Request Information
                  </Button>

                  <div className="space-y-3">
                    <Button variant="outline" className="w-full" size="lg">
                      <Phone className="h-4 w-4" />
                      Call Now
                    </Button>
                    <Button variant="outline" className="w-full" size="lg">
                      <Mail className="h-4 w-4" />
                      Email Inquiry
                    </Button>
                  </div>

                  <div className="mt-6 pt-6 border-t border-border">
                    <div className="flex items-center gap-3 mb-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="font-medium">Documentation Support</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Complete legal and documentation assistance provided
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default PropertyDetail;
