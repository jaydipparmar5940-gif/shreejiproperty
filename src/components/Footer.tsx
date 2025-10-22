import { Building2, Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground pt-16 pb-8">
      <div className="container mx-auto px-4">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-gradient-hero p-2 rounded-lg shadow-gold">
                <Building2 className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Shreeji Properties</h3>
                <p className="text-sm text-secondary-foreground/80">Premium Land Brokerage</p>
              </div>
            </div>
            <p className="text-secondary-foreground/80 mb-6 max-w-md">
              Your trusted partner for premium land investments across India. We specialize in agricultural, 
              commercial, and industrial land transactions with complete documentation support.
            </p>
            {/* Social Links */}
            <div className="flex gap-4">
              <a href="#" className="bg-secondary-foreground/10 hover:bg-primary p-2 rounded-lg transition-smooth">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="bg-secondary-foreground/10 hover:bg-primary p-2 rounded-lg transition-smooth">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="bg-secondary-foreground/10 hover:bg-primary p-2 rounded-lg transition-smooth">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="bg-secondary-foreground/10 hover:bg-primary p-2 rounded-lg transition-smooth">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <a href="/" className="text-secondary-foreground/80 hover:text-primary transition-smooth">
                  Home
                </a>
              </li>
              <li>
                <a href="/properties" className="text-secondary-foreground/80 hover:text-primary transition-smooth">
                  Properties
                </a>
              </li>
              <li>
                <a href="#about" className="text-secondary-foreground/80 hover:text-primary transition-smooth">
                  About Us
                </a>
              </li>
              <li>
                <a href="#contact" className="text-secondary-foreground/80 hover:text-primary transition-smooth">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="text-secondary-foreground/80">+91 98765 43210</p>
                  <p className="text-secondary-foreground/80">+91 98765 43211</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="text-secondary-foreground/80">info@shreejiproperties.com</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="text-secondary-foreground/80">
                    Sector 18, Gurgaon,<br />
                    Haryana 122001, India
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-secondary-foreground/20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-secondary-foreground/60 text-sm">
            © 2025 Shreeji Properties. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-secondary-foreground/60 hover:text-primary transition-smooth">
              Privacy Policy
            </a>
            <a href="#" className="text-secondary-foreground/60 hover:text-primary transition-smooth">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
