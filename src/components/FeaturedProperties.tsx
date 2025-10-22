import PropertyCard from "./PropertyCard";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const properties = [
  {
    id: "SP-2510-0001",
    title: "Premium Agricultural Land with Irrigation",
    location: "Sonipat, Haryana",
    area: "5 Acres",
    price: "₹75 Lakhs",
    type: "Agricultural",
    image: property1,
    status: "New"
  },
  {
    id: "SP-2510-0002",
    title: "Commercial Plot Near Highway",
    location: "Greater Noida, UP",
    area: "2.5 Acres",
    price: "₹2.5 Crores",
    type: "Commercial",
    image: property2,
    status: "Available"
  },
  {
    id: "SP-2510-0003",
    title: "Industrial Land Development Ready",
    location: "Manesar, Haryana",
    area: "10 Acres",
    price: "₹8 Crores",
    type: "Industrial",
    image: property3,
    status: "Available"
  }
];

const FeaturedProperties = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Featured <span className="text-primary">Properties</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Handpicked premium land opportunities with verified documentation and clear titles
          </p>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property) => (
            <PropertyCard key={property.id} {...property} />
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <a 
            href="/properties" 
            className="inline-flex items-center gap-2 text-primary hover:text-primary-glow font-semibold transition-smooth"
          >
            View All Properties
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProperties;
