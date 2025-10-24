import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

const Contact = () => {
  const { t } = useTranslation();
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="contact" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('contact.title')} <span className="text-primary">{t('contact.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('contact.subtitle')}
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Phone */}
          <div className="bg-background p-6 rounded-lg shadow-card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-4">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">{t('contact.phone')}</h3>
            <a href="tel:+918849293094" className="text-muted-foreground hover:text-primary transition-smooth">
              +91 8849293094
            </a>
            <p className="text-sm text-muted-foreground mt-1">Mayur Parmar</p>
          </div>

          {/* Email */}
          <div className="bg-background p-6 rounded-lg shadow-card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">{t('contact.email')}</h3>
            <a href="mailto:Shreejiproperty515@gmail.com" className="text-muted-foreground hover:text-primary transition-smooth break-all">
              Shreejiproperty515@gmail.com
            </a>
          </div>

          {/* Address */}
          <div className="bg-background p-6 rounded-lg shadow-card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-4">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">{t('contact.office')}</h3>
            <p className="text-muted-foreground">
              Tarapur, Anand<br />
              Gujarat 388180
            </p>
          </div>

          {/* Working Hours */}
          <div className="bg-background p-6 rounded-lg shadow-card text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-4">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-2">{t('contact.workingHours')}</h3>
            <p className="text-muted-foreground whitespace-pre-line">
              {t('contact.hours')}
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button onClick={scrollToTop} size="lg" className="shadow-elegant">
            {t('contact.cta')}
          </Button>
          <p className="text-sm text-muted-foreground mt-4">
            {t('contact.callDirect')} <a href="tel:+918849293094" className="text-primary hover:underline">+91 8849293094</a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Contact;
