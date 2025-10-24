import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import logo from "@/assets/shreeji-logo.png";
import LanguageSwitcher from "./LanguageSwitcher";

const Navbar = () => {
  const { t } = useTranslation();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border shadow-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img src={logo} alt="Shreeji Property" className="h-12 w-auto" />
            <div>
              <h1 className="text-xl font-bold text-secondary">Shreeji Property</h1>
              <p className="text-xs text-muted-foreground">Property Dealer</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-foreground hover:text-primary transition-smooth font-medium">
              {t('nav.home')}
            </Link>
            <Link to="/properties" className="text-foreground hover:text-primary transition-smooth font-medium">
              {t('nav.properties')}
            </Link>
            <a href="#about" className="text-foreground hover:text-primary transition-smooth font-medium">
              {t('nav.about')}
            </a>
            <a href="#contact" className="text-foreground hover:text-primary transition-smooth font-medium">
              {t('nav.contact')}
            </a>
          </div>

          {/* Contact Info & CTA */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-4 text-sm">
              <a href="tel:+918849293094" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-smooth">
                <Phone className="h-4 w-4" />
                <span>+91 8849293094</span>
              </a>
            </div>
            <LanguageSwitcher />
            <Button 
              variant="hero" 
              size="sm"
              onClick={() => {
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                  contactSection.scrollIntoView({ behavior: 'smooth' });
                } else {
                  window.location.href = '/#contact';
                }
              }}
            >
              {t('nav.listProperty')}
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
