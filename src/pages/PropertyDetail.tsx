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
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

// Mock data - would come from API/database in production
const propertyData: Record<string, any> = {
  "SP-2510-0001": {
    id: "SP-2510-0001",
    title: "Premium Agricultural Land with Irrigation",
    location: "Sonipat, Haryana",
    area: "5 Acres",
    price: "₹75 Lakhs",
    type: "Agricultural",
    image: property1,
    description: "Excellent agricultural land with full irrigation facility, fertile soil, and electricity connection. Perfect for farming or investment purposes.",
    coordinates: { lat: 28.9845, lng: 77.0152 },
    features: ["Irrigation System", "Electricity", "Road Access", "Clear Title", "Fertile Soil"],
    details: {
      area: "5 Acres (20,234 sq meters)",
      pricePerAcre: "₹15 Lakhs",
      facing: "North",
      ownership: "Freehold",
      listingDate: "January 2025"
    }
  },
  "SP-2510-0002": {
    id: "SP-2510-0002",
    title: "Commercial Plot Near Highway",
    location: "Greater Noida, UP",
    area: "2.5 Acres",
    price: "₹2.5 Crores",
    type: "Commercial",
    image: property2,
    description: "Prime commercial land located near major highway with excellent connectivity. Ideal for commercial development, warehouses, or retail outlets.",
    coordinates: { lat: 28.4744, lng: 77.5040 },
    features: ["Highway Frontage", "High Visibility", "Water Connection", "Electricity", "Commercial Zone"],
    details: {
      area: "2.5 Acres (10,117 sq meters)",
      pricePerAcre: "₹1 Crore",
      facing: "East",
      ownership: "Freehold",
      listingDate: "January 2025"
    }
  },
  "SP-2510-0003": {
    id: "SP-2510-0003",
    title: "Industrial Land Development Ready",
    location: "Manesar, Haryana",
    area: "10 Acres",
    price: "₹8 Crores",
    type: "Industrial",
    image: property3,
    description: "Large industrial land plot with all necessary approvals and infrastructure. Perfect for manufacturing units, warehouses, or logistics centers.",
    coordinates: { lat: 28.3626, lng: 76.9385 },
    features: ["Industrial Zone", "All Approvals", "Three Phase Power", "Wide Roads", "Security"],
    details: {
      area: "10 Acres (40,469 sq meters)",
      pricePerAcre: "₹80 Lakhs",
      facing: "South",
      ownership: "Freehold",
      listingDate: "January 2025"
    }
  }
};

const PropertyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const property = id ? propertyData[id] : null;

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
                  src={property.image} 
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <Badge className="bg-primary text-primary-foreground shadow-gold">
                    {property.type}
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
                        <div className="text-sm text-muted-foreground mb-1">Starting From</div>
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
                        <div className="font-semibold">{property.details.area}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="bg-muted p-3 rounded-lg">
                        <TrendingUp className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Per Acre</div>
                        <div className="font-semibold">{property.details.pricePerAcre}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="bg-muted p-3 rounded-lg">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Listed</div>
                        <div className="font-semibold">{property.details.listingDate}</div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-4">Description</h2>
                    <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                  </div>

                  {/* Features */}
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold mb-4">Features & Amenities</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {property.features.map((feature: string) => (
                        <div key={feature} className="flex items-center gap-2 bg-muted p-3 rounded-lg">
                          <div className="h-2 w-2 bg-primary rounded-full" />
                          <span className="text-sm font-medium">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional Details */}
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Property Details</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between py-3 border-b border-border">
                        <span className="text-muted-foreground">Facing</span>
                        <span className="font-medium">{property.details.facing}</span>
                      </div>
                      <div className="flex justify-between py-3 border-b border-border">
                        <span className="text-muted-foreground">Ownership</span>
                        <span className="font-medium">{property.details.ownership}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Map */}
              <Card className="shadow-card">
                <CardContent className="p-8">
                  <h2 className="text-2xl font-bold mb-4">Location</h2>
                  <div className="bg-muted rounded-lg h-96 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        Interactive map will be integrated here
                      </p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Coordinates: {property.coordinates.lat}, {property.coordinates.lng}
                      </p>
                    </div>
                  </div>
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
