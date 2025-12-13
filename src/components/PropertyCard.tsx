import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Maximize2, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  area: string;
  price: string;
  type: string;
  image: string;
  status?: string;
}

const PropertyCard = ({ id, title, location, area, price, type, image, status = "Available" }: PropertyCardProps) => {
  const { t } = useTranslation();
  
  return (
    <Link to={`/property/${id}`}>
      <Card className="group overflow-hidden hover:shadow-elegant transition-smooth cursor-pointer border-border">
        {/* Image */}
        <div className="relative h-64 overflow-hidden">
          <img 
            src={image} 
            alt={title}
            className="w-full h-full object-cover group-hover:scale-110 transition-smooth"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex gap-2">
            <Badge className="bg-primary text-primary-foreground shadow-gold">
              {t(`property.type.${type}`)}
            </Badge>
            {status === "New" && (
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                {t('property.newListing')}
              </Badge>
            )}
          </div>

          {/* Property ID */}
          <div className="absolute top-4 right-4">
            <div className="bg-card/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-mono">
              {id}
            </div>
          </div>
        </div>

        <CardContent className="p-6">
          {/* Title */}
          <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-smooth">
            {title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{location}</span>
          </div>

          {/* Details */}
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Maximize2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{area}</span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">{t('property.startingFrom')}</p>
              <p className="text-2xl font-bold text-primary">{price}</p>
            </div>
            <div className="flex items-center gap-1 text-green-600 text-sm">
              <TrendingUp className="h-4 w-4" />
              <span>{t('property.highROI')}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default PropertyCard;
