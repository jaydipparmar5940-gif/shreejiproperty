import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  ArrowLeft, MapPin, Maximize2, Calendar, FileText, 
  Phone, Mail, Share2, Heart, IndianRupee, CheckCircle2, Loader2
} from "lucide-react";
import property1 from "@/assets/property-1.jpg";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Property {
  id: string;
  listingId: string;
  title: string;
  description: string | null;
  price: number;
  priceDisplay: string;
  location: string;
  area: number;
  areaUnit: string;
  type: string;
  status: string;
  image_url: string | null;
  created_at: string;
  features?: string[];
}

const PropertyDetail = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadProperty(id);
    }
  }, [id]);

  const formatPrice = (amount: number, unit: string) => {
    if (unit === 'crore') return `₹${amount} Crore`;
    if (unit === 'lakh') return `₹${amount} Lakh`;
    return `₹${amount.toLocaleString()}`;
  };

  const loadProperty = async (propertyId: string) => {
    try {
      const response = await fetch(`${API_URL}/listings/${propertyId}`);
      const data = await response.json();
      
      if (data.success && data.listing) {
        const listing = data.listing;
        
        // Build location string
        let locationStr = '';
        if (listing.location) {
          const loc = listing.location;
          const parts = [loc.village, loc.area, loc.taluka, loc.district].filter(Boolean);
          locationStr = parts.join(', ') || loc.address || 'Gujarat';
        }
        
        // Build price display
        const priceAmount = listing.pricing?.amount || 0;
        const priceUnit = listing.pricing?.unit || 'lakh';
        const priceDisplay = formatPrice(priceAmount, priceUnit);
        
        setProperty({
          id: listing._id,
          listingId: listing.listingId || listing._id?.slice(-8) || '',
          title: listing.title,
          description: listing.description,
          price: priceAmount,
          priceDisplay: priceDisplay,
          location: locationStr,
          area: listing.area?.value || 0,
          areaUnit: listing.area?.unit || 'vigha',
          type: listing.propertyType || 'agricultural',
          status: listing.status || 'active',
          image_url: listing.media?.images?.[0]?.url || null,
          created_at: listing.createdAt || new Date().toISOString(),
          features: listing.features || [],
        });
      }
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
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </>
    );
  }

  if (!property) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold mb-4">{t('property.notFound')}</h1>
            <Link to="/properties">
              <Button>{t('property.goBackHome')}</Button>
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
      <div className="min-h-screen pb-12">
        {/* Image Section - Full width on mobile */}
        <div className="relative h-56 sm:h-72 md:h-96 lg:h-[450px] w-full">
          <img 
            src={property.image_url || property1} 
            alt={property.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Back Button - Mobile friendly */}
          <Link 
            to="/properties" 
            className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          
          {/* Action buttons */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
              <Heart className="h-5 w-5" />
            </button>
            <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
              <Share2 className="h-5 w-5" />
            </button>
          </div>

          {/* Badges */}
          <div className="absolute bottom-4 left-4 flex gap-2">
            <Badge className="bg-primary text-white capitalize">
              {property.type}
            </Badge>
            <Badge className="bg-white text-secondary capitalize">
              {property.status}
            </Badge>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Property Header - Mobile optimized */}
          <Card className="-mt-8 relative z-10 shadow-xl border-0">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 leading-tight">
                    {property.title}
                  </h1>
                  <p className="text-muted-foreground flex items-center gap-1.5 text-sm sm:text-base">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{property.location}</span>
                  </p>
                </div>
                <div className="flex items-center sm:items-end justify-between sm:flex-col sm:text-right">
                  <span className="text-xs text-muted-foreground sm:mb-1">Price</span>
                  <span className="text-2xl sm:text-3xl font-bold text-primary">
                    {property.priceDisplay}
                  </span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-3 mt-6 pt-6 border-t">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Maximize2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Area</p>
                    <p className="font-semibold">{property.area} {property.areaUnit}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Listed</p>
                    <p className="font-semibold">
                      {new Date(property.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-3 gap-6 mt-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              {property.description && (
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold mb-3">Description</h2>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                      {property.description}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <Card>
                  <CardContent className="p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-bold mb-4">Features</h2>
                    <div className="grid grid-cols-2 gap-3">
                      {property.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                          <span className="capitalize">{feature.replace(/_/g, ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Property ID */}
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Property ID</span>
                    <span className="font-mono text-sm bg-muted px-3 py-1 rounded">
                      {property.listingId}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Contact */}
            <div className="lg:col-span-1">
              <Card className="lg:sticky lg:top-24 shadow-xl border-0">
                <CardContent className="p-4 sm:p-6">
                  <h3 className="text-lg font-bold mb-4">Interested in this property?</h3>
                  
                  <div className="space-y-3 mb-4">
                    <input 
                      type="text" 
                      placeholder="Your Name"
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm"
                    />
                    <input 
                      type="tel" 
                      placeholder="Phone Number"
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background text-sm"
                    />
                    <textarea 
                      placeholder="Message (optional)"
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background resize-none text-sm"
                    />
                  </div>

                  <Button className="w-full h-12 rounded-xl mb-3">
                    Send Inquiry
                  </Button>

                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-11 rounded-xl" asChild>
                      <a href="tel:+918849293094">
                        <Phone className="h-4 w-4 mr-2" />
                        Call
                      </a>
                    </Button>
                    <Button variant="outline" className="h-11 rounded-xl bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100" asChild>
                      <a href="https://wa.me/918849293094" target="_blank" rel="noopener noreferrer">
                        <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                        WhatsApp
                      </a>
                    </Button>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Documentation Support</p>
                        <p className="text-xs text-muted-foreground">Complete legal assistance</p>
                      </div>
                    </div>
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
