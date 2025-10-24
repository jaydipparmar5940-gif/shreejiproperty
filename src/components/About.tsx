import { Users, Award, TrendingUp, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";

const About = () => {
  const { t } = useTranslation();
  
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('about.title')} <span className="text-primary">{t('about.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('about.subtitle')}
          </p>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="text-2xl font-bold mb-4">{t('about.whoWeAre')}</h3>
            <p className="text-muted-foreground mb-4">
              {t('about.description1')}
            </p>
            <p className="text-muted-foreground mb-4">
              {t('about.description2')}
            </p>
            <p className="text-muted-foreground">
              {t('about.description3')}
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">500+</h4>
              <p className="text-sm text-muted-foreground">{t('about.stats.clients')}</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Award className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">10+</h4>
              <p className="text-sm text-muted-foreground">{t('about.stats.experience')}</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">1000+</h4>
              <p className="text-sm text-muted-foreground">{t('about.stats.sold')}</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">100%</h4>
              <p className="text-sm text-muted-foreground">{t('about.stats.verified')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
