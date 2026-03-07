import { useEffect, useMemo, useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { 
  Search, 
  SlidersHorizontal, 
  Grid3X3, 
  List, 
  MapPin, 
  Maximize2, 
  TrendingUp,
  ArrowUpDown,
  X,
  Building2,
  Landmark,
  Factory,
  Home,
  Sparkles,
  Filter,
  Heart,
  Eye,
  Phone,
  ChevronDown,
  LayoutGrid
} from "lucide-react";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// MongoDB Property type
interface Property {
  _id: string;
  listingId: string;
  propertyType: string;
  title?: string;
  description?: string;
  location: {
    village?: string;
    area?: string;
    taluka?: string;
    district?: string;
  };
  area: {
    value: number;
    unit: string;
  };
  pricing?: {
    amount: number;
    unit: string;
    isNegotiable?: boolean;
  };
  features?: string[];
  status: string;
  createdAt: string;
  formattedPrice?: string;
}

type PropertyType = "agricultural" | "commercial" | "industrial" | "residential";
type PropertyStatus = "active" | "sold" | "pending";

const imageMap: Record<string, string> = {
  "property-1": property1,
  "property-2": property2,
  "property-3": property3,
};

const ALL = "All" as const;

// Property type icons mapping
const typeIcons: Record<string, React.ReactNode> = {
  Agricultural: <Landmark className="h-4 w-4" />,
  Commercial: <Building2 className="h-4 w-4" />,
  Industrial: <Factory className="h-4 w-4" />,
  Residential: <Home className="h-4 w-4" />,
};

// Status colors
const statusColors: Record<string, string> = {
  Available: "bg-emerald-500",
  New: "bg-blue-500",
  Sold: "bg-rose-500",
  Pending: "bg-amber-500",
};

// Locations for quick filter
const locations = [
  "Tarapur",
  "Anand",
  "Valndapura",
  "Karamsad",
  "Vidyanagar",
  "Bakrol",
  "Borsad",
];

const Properties = () => {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<typeof ALL | PropertyType>(ALL);
  const [status, setStatus] = useState<typeof ALL | PropertyStatus>(ALL);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "price_low" | "price_high">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    loadProperties();
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem("propertyFavorites");
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }
  }, []);

  const loadProperties = async () => {
    try {
      const response = await fetch(`${API_URL}/listings?limit=50`);
      const data = await response.json();
      if (data.success) {
        // Transform MongoDB data to match component expectations
        const transformedData = data.listings.map((listing: any) => ({
          ...listing,
          id: listing._id,
          title: listing.title || `${listing.propertyType} Land in ${listing.location?.village || listing.location?.area || 'Gujarat'}`,
          location: listing.location?.village || listing.location?.area || 'Gujarat',
          type: listing.propertyType?.charAt(0).toUpperCase() + listing.propertyType?.slice(1) || 'Agricultural',
          status: listing.status === 'active' ? 'Available' : listing.status?.charAt(0).toUpperCase() + listing.status?.slice(1) || 'Available',
          area: `${listing.area?.value || 0} ${listing.area?.unit || 'vigha'}`,
          price: listing.pricing?.amount 
            ? `₹${listing.pricing.amount} ${listing.pricing.unit === 'crore' ? 'Cr' : 'L'}`
            : 'Price on Request',
          created_at: listing.createdAt,
        }));
        setProperties(transformedData);
      }
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = useCallback((id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      localStorage.setItem("propertyFavorites", JSON.stringify([...newFavorites]));
      return newFavorites;
    });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = properties.filter((p: any) => {
      const matchesQuery = q
        ? [p.id, p.title, p.location, p.type, p.status, p.description].some((v) => 
            v?.toString().toLowerCase().includes(q)
          )
        : true;
      const matchesType = type === ALL ? true : p.type?.toLowerCase() === type?.toLowerCase();
      const matchesStatus = status === ALL ? true : p.status?.toLowerCase() === status?.toLowerCase();
      const matchesLocation = selectedLocation 
        ? p.location?.toLowerCase().includes(selectedLocation.toLowerCase())
        : true;
      return matchesQuery && matchesType && matchesStatus && matchesLocation;
    });

    // Sort results
    switch (sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case "oldest":
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case "price_low":
        result.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^\d.]/g, '')) || 0;
          const priceB = parseFloat(b.price.replace(/[^\d.]/g, '')) || 0;
          return priceA - priceB;
        });
        break;
      case "price_high":
        result.sort((a, b) => {
          const priceA = parseFloat(a.price.replace(/[^\d.]/g, '')) || 0;
          const priceB = parseFloat(b.price.replace(/[^\d.]/g, '')) || 0;
          return priceB - priceA;
        });
        break;
    }

    return result;
  }, [properties, query, type, status, sortBy, selectedLocation]);

  const clearAllFilters = () => {
    setQuery("");
    setType(ALL);
    setStatus(ALL);
    setSelectedLocation(null);
    setSortBy("newest");
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (query) count++;
    if (type !== ALL) count++;
    if (status !== ALL) count++;
    if (selectedLocation) count++;
    return count;
  }, [query, type, status, selectedLocation]);

  // Stats
  const stats = useMemo(() => ({
    total: properties.length,
    available: properties.filter(p => p.status === "Available").length,
    agricultural: properties.filter(p => p.type === "Agricultural").length,
    commercial: properties.filter(p => p.type === "Commercial").length,
  }), [properties]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 bg-gradient-to-b from-muted/50 to-background">
          <div className="container mx-auto px-4 py-12">
            {/* Loading Skeleton */}
            <div className="animate-pulse space-y-8">
              <div className="h-32 bg-muted rounded-2xl" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 bg-muted rounded-2xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-20 bg-gradient-to-b from-muted/30 via-background to-muted/20">
        {/* Hero Search Section */}
        <div className="relative bg-gradient-to-r from-secondary via-secondary/95 to-secondary overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
          
          <div className="container mx-auto px-4 py-8 sm:py-12 relative z-10">
            <div className="max-w-4xl mx-auto text-center mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4">
                {t('property.findDreamProperty')}
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-white/80 px-4">
                {t('property.searchSubtitle')}
              </p>
            </div>

            {/* Main Search Bar */}
            <div className="max-w-4xl mx-auto">
              <div className="bg-white/10 backdrop-blur-md rounded-xl sm:rounded-2xl p-2 border border-white/20">
                <div className="flex flex-col gap-2">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-white/60" />
                    <Input
                      placeholder={t('property.searchPlaceholder')}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="pl-10 sm:pl-12 h-11 sm:h-14 bg-white/10 border-white/20 text-white placeholder:text-white/50 rounded-lg sm:rounded-xl text-sm sm:text-base focus:bg-white/20"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={type} onValueChange={(v) => setType(v as any)}>
                      <SelectTrigger className="flex-1 sm:w-48 h-11 sm:h-14 bg-white/10 border-white/20 text-white rounded-lg sm:rounded-xl text-sm sm:text-base">
                        <SelectValue placeholder={t('property.allTypes')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ALL}>{t('property.allTypes')}</SelectItem>
                        {(["Agricultural", "Commercial", "Industrial", "Residential"] as PropertyType[]).map((typeValue) => (
                          <SelectItem key={typeValue} value={typeValue}>
                            <div className="flex items-center gap-2">
                              {typeIcons[typeValue]}
                              {t(`property.type.${typeValue}`)}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      className="h-11 sm:h-14 px-4 sm:px-8 rounded-lg sm:rounded-xl text-sm sm:text-base font-semibold"
                      onClick={() => setShowFilters(!showFilters)}
                    >
                      <Filter className="h-4 w-4 sm:h-5 sm:w-5 sm:mr-2" />
                      <span className="hidden sm:inline">{t('property.filters')}</span>
                      {activeFiltersCount > 0 && (
                        <Badge className="ml-1 sm:ml-2 bg-white text-primary text-xs">{activeFiltersCount}</Badge>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick Location Tags */}
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-6 px-2">
                {locations.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => setSelectedLocation(selectedLocation === loc ? null : loc)}
                    className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                      selectedLocation === loc
                        ? "bg-primary text-white shadow-lg shadow-primary/30"
                        : "bg-white/10 text-white/80 hover:bg-white/20 border border-white/20"
                    }`}
                  >
                    <MapPin className="h-2.5 w-2.5 sm:h-3 sm:w-3 inline mr-0.5 sm:mr-1" />
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="max-w-4xl mx-auto mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <div className="text-3xl font-bold text-white">{stats.total}</div>
                <div className="text-white/70 text-sm">{t('property.totalListings')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <div className="text-3xl font-bold text-emerald-400">{stats.available}</div>
                <div className="text-white/70 text-sm">{t('property.status.Available')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <div className="text-3xl font-bold text-amber-400">{stats.agricultural}</div>
                <div className="text-white/70 text-sm">{t('property.type.Agricultural')}</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <div className="text-3xl font-bold text-blue-400">{stats.commercial}</div>
                <div className="text-white/70 text-sm">{t('property.type.Commercial')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-card border-b shadow-lg animate-in slide-in-from-top duration-300">
            <div className="container mx-auto px-4 py-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-4 items-center">
                  {/* Status Filter */}
                  <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder={t('property.allStatus')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ALL}>{t('property.allStatus')}</SelectItem>
                      {(["Available", "New", "Sold", "Pending"] as PropertyStatus[]).map((statusValue) => (
                        <SelectItem key={statusValue} value={statusValue}>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${statusColors[statusValue]}`} />
                            {t(`property.status.${statusValue}`)}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Sort By */}
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                    <SelectTrigger className="w-48">
                      <ArrowUpDown className="h-4 w-4 mr-2" />
                      <SelectValue placeholder={t('property.sortBy')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">{t('property.sortNewest')}</SelectItem>
                      <SelectItem value="oldest">{t('property.sortOldest')}</SelectItem>
                      <SelectItem value="price_low">{t('property.sortPriceLow')}</SelectItem>
                      <SelectItem value="price_high">{t('property.sortPriceHigh')}</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Clear Filters */}
                  {activeFiltersCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearAllFilters}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-4 w-4 mr-1" />
                      {t('property.clearFilters')}
                    </Button>
                  )}
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="h-8"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="h-8"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        <div className="container mx-auto px-4 py-8">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-muted-foreground">
                {t('property.showing')} <span className="font-semibold text-foreground">{filtered.length}</span> {t('property.of')} {properties.length} {t('property.properties')}
              </p>
            </div>
            {!showFilters && (
              <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="h-8"
                >
                  <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="h-8"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Active Filters Tags */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {query && (
                <Badge variant="secondary" className="pl-3 pr-1 py-1 gap-2">
                  {t('property.search')}: "{query}"
                  <button onClick={() => setQuery("")} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {type !== ALL && (
                <Badge variant="secondary" className="pl-3 pr-1 py-1 gap-2">
                  {t(`property.type.${type}`)}
                  <button onClick={() => setType(ALL)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {status !== ALL && (
                <Badge variant="secondary" className="pl-3 pr-1 py-1 gap-2">
                  {t(`property.status.${status}`)}
                  <button onClick={() => setStatus(ALL)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {selectedLocation && (
                <Badge variant="secondary" className="pl-3 pr-1 py-1 gap-2">
                  <MapPin className="h-3 w-3" />
                  {selectedLocation}
                  <button onClick={() => setSelectedLocation(null)} className="ml-1 hover:text-destructive">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}

          {/* Properties Grid/List */}
          {filtered.length > 0 ? (
            <div className={
              viewMode === "grid" 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                : "flex flex-col gap-4"
            }>
              {filtered.map((property, idx) => {
                const image = imageMap[`property-${(idx % 3) + 1}`] || property1;
                const isFavorite = favorites.has(property.id);
                const isHovered = hoveredCard === property.id;

                if (viewMode === "list") {
                  // List View Card
                  return (
                    <Link 
                      key={property.id} 
                      to={`/property/${property.id}`}
                      className="group"
                      onMouseEnter={() => setHoveredCard(property.id)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-border/50 hover:border-primary/30">
                        <div className="flex flex-col md:flex-row">
                          {/* Image */}
                          <div className="relative w-full md:w-80 h-48 md:h-auto overflow-hidden">
                            <img 
                              src={image} 
                              alt={property.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                            
                            {/* Badges */}
                            <div className="absolute top-3 left-3 flex gap-2">
                              <Badge className="bg-primary text-white shadow-lg">
                                {typeIcons[property.type]}
                                <span className="ml-1">{t(`property.type.${property.type}`)}</span>
                              </Badge>
                            </div>

                            {/* Status Badge */}
                            <div className="absolute bottom-3 left-3">
                              <Badge className={`${statusColors[property.status]} text-white`}>
                                {t(`property.status.${property.status}`)}
                              </Badge>
                            </div>

                            {/* Favorite Button */}
                            <button
                              onClick={(e) => toggleFavorite(property.id, e)}
                              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-lg transition-all"
                            >
                              <Heart 
                                className={`h-5 w-5 transition-colors ${
                                  isFavorite ? "fill-rose-500 text-rose-500" : "text-gray-600"
                                }`} 
                              />
                            </button>
                          </div>

                          {/* Content */}
                          <CardContent className="flex-1 p-6">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors">
                                  {property.title}
                                </h3>
                                <div className="flex items-center gap-2 text-muted-foreground mt-1">
                                  <MapPin className="h-4 w-4" />
                                  <span>{property.location}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">{t('property.price')}</div>
                                <div className="text-2xl font-bold text-primary">{property.price}</div>
                              </div>
                            </div>

                            <p className="text-muted-foreground line-clamp-2 mb-4">
                              {property.description || t('property.noDescription')}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t">
                              <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                  <Maximize2 className="h-4 w-4 text-muted-foreground" />
                                  <span className="font-medium">{property.area}</span>
                                </div>
                                <div className="flex items-center gap-2 text-emerald-600">
                                  <TrendingUp className="h-4 w-4" />
                                  <span className="text-sm font-medium">{t('property.highROI')}</span>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="gap-2">
                                  <Eye className="h-4 w-4" />
                                  {t('property.viewDetails')}
                                </Button>
                                <Button size="sm" className="gap-2" asChild>
                                  <a href="tel:+918849293094">
                                    <Phone className="h-4 w-4" />
                                    {t('property.callNow')}
                                  </a>
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    </Link>
                  );
                }

                // Grid View Card (Premium)
                return (
                  <Link 
                    key={property.id} 
                    to={`/property/${property.id}`}
                    className="group"
                    onMouseEnter={() => setHoveredCard(property.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                  >
                    <Card className="overflow-hidden hover:shadow-2xl transition-all duration-500 border-border/50 hover:border-primary/30 hover:-translate-y-1">
                      {/* Image Container */}
                      <div className="relative h-64 overflow-hidden">
                        <img 
                          src={image} 
                          alt={property.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        
                        {/* Top Badges */}
                        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                          <div className="flex flex-col gap-2">
                            <Badge className="bg-primary/90 backdrop-blur-sm text-white shadow-lg hover:bg-primary">
                              {typeIcons[property.type]}
                              <span className="ml-1">{t(`property.type.${property.type}`)}</span>
                            </Badge>
                            {property.status === "New" && (
                              <Badge className="bg-blue-500 text-white animate-pulse">
                                <Sparkles className="h-3 w-3 mr-1" />
                                {t('property.newListing')}
                              </Badge>
                            )}
                          </div>
                          
                          {/* Favorite Button */}
                          <button
                            onClick={(e) => toggleFavorite(property.id, e)}
                            className={`p-2.5 rounded-full transition-all duration-300 ${
                              isFavorite 
                                ? "bg-rose-500 text-white shadow-lg shadow-rose-500/30" 
                                : "bg-white/90 text-gray-600 hover:bg-white shadow-lg"
                            }`}
                          >
                            <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
                          </button>
                        </div>

                        {/* Bottom Info Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <div className="flex items-center justify-between">
                            <Badge className={`${statusColors[property.status]} text-white shadow-lg`}>
                              {t(`property.status.${property.status}`)}
                            </Badge>
                            <div className="bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-mono">
                              ID: {property.id.slice(0, 8)}
                            </div>
                          </div>
                        </div>

                        {/* Hover Actions */}
                        <div className={`absolute inset-0 bg-black/60 flex items-center justify-center gap-3 transition-opacity duration-300 ${
                          isHovered ? "opacity-100" : "opacity-0"
                        }`}>
                          <Button size="sm" variant="secondary" className="gap-2">
                            <Eye className="h-4 w-4" />
                            {t('property.viewDetails')}
                          </Button>
                          <Button size="sm" className="gap-2" asChild>
                            <a href="tel:+918849293094" onClick={(e) => e.stopPropagation()}>
                              <Phone className="h-4 w-4" />
                            </a>
                          </Button>
                        </div>
                      </div>

                      {/* Card Content */}
                      <CardContent className="p-5">
                        <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors line-clamp-1">
                          {property.title}
                        </h3>

                        <div className="flex items-center gap-2 text-muted-foreground mb-4">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span className="text-sm line-clamp-1">{property.location}</span>
                        </div>

                        <div className="flex items-center justify-between py-3 border-y border-border/50 mb-4">
                          <div className="flex items-center gap-2">
                            <Maximize2 className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium">{property.area}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                            <TrendingUp className="h-3.5 w-3.5" />
                            <span className="text-xs font-semibold">{t('property.highROI')}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">{t('property.startingFrom')}</p>
                            <p className="text-xl font-bold text-primary">{property.price}</p>
                          </div>
                          <Button size="sm" variant="outline" className="group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all">
                            {t('property.viewDetails')}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          ) : (
            /* No Results */
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-2">{t('property.noPropertiesFound')}</h3>
              <p className="text-muted-foreground mb-6">{t('property.tryDifferentFilters')}</p>
              <Button onClick={clearAllFilters} variant="outline">
                {t('property.clearFilters')}
              </Button>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">{t('property.cantFindProperty')}</h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              {t('property.contactUsHelp')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gap-2" asChild>
                <a href="tel:+918849293094">
                  <Phone className="h-5 w-5" />
                  +91 8849293094
                </a>
              </Button>
              <Button size="lg" variant="outline" onClick={() => window.location.href = '/#contact'}>
                {t('nav.listProperty')}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Properties;
