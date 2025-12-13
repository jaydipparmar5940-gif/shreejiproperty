import { Button } from "@/components/ui/button";
import { Phone, Search, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-land.jpg";

const Hero = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedType) params.set('type', selectedType);
    navigate(`/properties?${params.toString()}`);
  };
  
  return (
    <section className="relative min-h-[85vh] sm:min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={heroImage} 
          alt="Premium agricultural land" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20 sm:py-32 text-center">
        <div className="max-w-4xl mx-auto">
          {/* Heading - Mobile optimized */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
            {t('hero.title')}
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-white/90 mb-3 sm:mb-4 font-medium px-2">
            {t('hero.subtitle')}
          </p>

          <p className="text-sm sm:text-base text-white/70 mb-8 sm:mb-10 max-w-2xl mx-auto px-4">
            {t('hero.description')}
          </p>

          {/* Search Box - Mobile friendly */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-4 max-w-3xl mx-auto shadow-2xl mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('hero.searchPlaceholder') || 'Search by location, property type, etc.'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 sm:h-12 pl-10 sm:pl-12 pr-4 rounded-xl border-0 bg-muted/50 focus:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm sm:text-base"
                />
              </div>
              
              {/* Type Select */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="h-11 sm:h-12 px-3 sm:px-4 rounded-xl border-0 bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm sm:text-base min-w-[120px] sm:min-w-[140px]"
              >
                <option value="">{t('properties.allTypes') || 'All Types'}</option>
                <option value="agricultural">Agricultural</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="residential">Residential</option>
              </select>
              
              {/* Search Button */}
              <Button 
                className="h-11 sm:h-12 px-6 sm:px-8 rounded-xl"
                onClick={handleSearch}
              >
                <Search className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Filters</span>
              </Button>
            </div>
          </div>

          {/* Quick Location Tags */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {['Tarapur', 'Anand', 'Valndapura', 'Karamsad', 'Vidyanagar'].map((location) => (
              <button
                key={location}
                onClick={() => { setSearchQuery(location); handleSearch(); }}
                className="flex items-center gap-1 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white text-xs sm:text-sm transition-colors"
              >
                <MapPin className="h-3 w-3" />
                {location}
              </button>
            ))}
          </div>

          {/* CTA Buttons - Mobile optimized */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Button 
              size="lg" 
              className="w-full sm:w-auto text-sm sm:text-base px-6 sm:px-8 h-11 sm:h-12 shadow-lg"
              onClick={() => navigate('/properties')}
            >
              {t('hero.cta')}
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full sm:w-auto text-sm sm:text-base px-6 sm:px-8 h-11 sm:h-12 bg-white/10 border-white/30 text-white hover:bg-white/20"
              onClick={() => window.location.href = 'tel:+918849293094'}
            >
              <Phone className="h-4 w-4 mr-2" />
              {t('hero.callUs')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
