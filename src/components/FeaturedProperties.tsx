import PropertyCard from "./PropertyCard";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import apiService, { PropertyListing } from "@/services/api";

const imageMap: Record<string, string> = {
  "property-1": property1,
  "property-2": property2,
  "property-3": property3,
};

const FeaturedProperties = () => {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const response = await apiService.getListings({ 
        limit: 3, 
        featured: true,
        sort: '-createdAt' 
      });
      
      if (response.success && response.data?.listings) {
        setProperties(response.data.listings);
      }
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <p>{t('featured.loading')}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('featured.title')} <span className="text-primary">{t('featured.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('featured.subtitle')}
          </p>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property, idx) => (
            <PropertyCard 
              key={property._id} 
              id={property._id}
              title={property.title || `${property.propertyType} - ${property.location.district || property.location.taluka || 'Property'}`}
              location={property.location.district || property.location.taluka || property.location.area || 'Location'}
              area={property.area}
              price={property.pricing?.amount || 0}
              type={property.propertyType}
              status={property.status}
              image={imageMap[`property-${idx + 1}`] || property1}
            />
          ))}
        </div>

        {properties.length === 0 && (
          <div className="text-center text-muted-foreground">
            {t('featured.noProperties')}
          </div>
        )}

        {/* View All Button */}
        {properties.length > 0 && (
          <div className="text-center mt-12">
            <a 
              href="/properties" 
              className="inline-flex items-center gap-2 text-primary hover:text-primary-glow font-semibold transition-smooth"
            >
              {t('featured.viewAll')}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProperties;
