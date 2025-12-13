import { useEffect, useState, useRef } from "react";
import { 
  Users, 
  Award, 
  TrendingUp, 
  Shield, 
  Target, 
  Eye, 
  Heart,
  CheckCircle2,
  Building2,
  Handshake,
  Clock,
  MapPin,
  Phone,
  Star,
  Quote,
  ArrowRight,
  Sparkles,
  FileCheck,
  Scale,
  HeartHandshake,
  Landmark
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Animated counter hook
const useCountUp = (end: number, duration: number = 2000, startOnView: boolean = true) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOnView) {
      animateCount();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
          animateCount();
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [end, duration, hasStarted, startOnView]);

  const animateCount = () => {
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  return { count, ref };
};

const About = () => {
  const { t } = useTranslation();
  
  // Animated counters
  const clients = useCountUp(500, 2000);
  const experience = useCountUp(10, 1500);
  const properties = useCountUp(1000, 2500);
  const satisfaction = useCountUp(100, 2000);

  const whyChooseUs = [
    {
      icon: <FileCheck className="h-8 w-8" />,
      title: t('about.whyChoose.verified'),
      description: t('about.whyChoose.verifiedDesc'),
      color: "from-emerald-500 to-emerald-600"
    },
    {
      icon: <Scale className="h-8 w-8" />,
      title: t('about.whyChoose.legal'),
      description: t('about.whyChoose.legalDesc'),
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: <HeartHandshake className="h-8 w-8" />,
      title: t('about.whyChoose.trusted'),
      description: t('about.whyChoose.trustedDesc'),
      color: "from-primary to-amber-600"
    },
    {
      icon: <Landmark className="h-8 w-8" />,
      title: t('about.whyChoose.local'),
      description: t('about.whyChoose.localDesc'),
      color: "from-purple-500 to-purple-600"
    }
  ];

  const timeline = [
    { year: "2014", event: t('about.timeline.founded') },
    { year: "2016", event: t('about.timeline.expansion') },
    { year: "2019", event: t('about.timeline.milestone') },
    { year: "2022", event: t('about.timeline.digital') },
    { year: "2024", event: t('about.timeline.present') }
  ];

  const testimonials = [
    {
      name: t('about.testimonials.client1.name'),
      location: t('about.testimonials.client1.location'),
      text: t('about.testimonials.client1.text'),
      rating: 5
    },
    {
      name: t('about.testimonials.client2.name'),
      location: t('about.testimonials.client2.location'),
      text: t('about.testimonials.client2.text'),
      rating: 5
    },
    {
      name: t('about.testimonials.client3.name'),
      location: t('about.testimonials.client3.location'),
      text: t('about.testimonials.client3.text'),
      rating: 5
    }
  ];

  const services = [
    { icon: <Building2 className="h-5 w-5" />, text: t('about.services.buying') },
    { icon: <TrendingUp className="h-5 w-5" />, text: t('about.services.selling') },
    { icon: <FileCheck className="h-5 w-5" />, text: t('about.services.documentation') },
    { icon: <Scale className="h-5 w-5" />, text: t('about.services.legal') },
    { icon: <Handshake className="h-5 w-5" />, text: t('about.services.consultation') },
    { icon: <MapPin className="h-5 w-5" />, text: t('about.services.siteVisit') }
  ];

  return (
    <section id="about" className="relative overflow-hidden">
      {/* Hero Section with Gradient Background */}
      <div className="relative bg-gradient-to-br from-secondary via-secondary/95 to-secondary py-24">
        {/* Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-6">
              <Sparkles className="h-3 w-3 mr-1" />
              {t('about.badge')}
            </Badge>
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
              {t('about.title')} <span className="text-primary">{t('about.titleHighlight')}</span>
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
              {t('about.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Section - Overlapping Cards */}
      <div className="container mx-auto px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div ref={clients.ref} className="group">
            <Card className="border-0 shadow-2xl bg-white hover:shadow-primary/20 transition-all duration-500 hover:-translate-y-2">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-4xl md:text-5xl font-bold text-secondary mb-2">{clients.count}+</h4>
                <p className="text-muted-foreground font-medium">{t('about.stats.clients')}</p>
              </CardContent>
            </Card>
          </div>
          
          <div ref={experience.ref} className="group">
            <Card className="border-0 shadow-2xl bg-white hover:shadow-primary/20 transition-all duration-500 hover:-translate-y-2">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Award className="h-8 w-8 text-amber-500" />
                </div>
                <h4 className="text-4xl md:text-5xl font-bold text-secondary mb-2">{experience.count}+</h4>
                <p className="text-muted-foreground font-medium">{t('about.stats.experience')}</p>
              </CardContent>
            </Card>
          </div>
          
          <div ref={properties.ref} className="group">
            <Card className="border-0 shadow-2xl bg-white hover:shadow-primary/20 transition-all duration-500 hover:-translate-y-2">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="h-8 w-8 text-emerald-500" />
                </div>
                <h4 className="text-4xl md:text-5xl font-bold text-secondary mb-2">{properties.count}+</h4>
                <p className="text-muted-foreground font-medium">{t('about.stats.sold')}</p>
              </CardContent>
            </Card>
          </div>
          
          <div ref={satisfaction.ref} className="group">
            <Card className="border-0 shadow-2xl bg-white hover:shadow-primary/20 transition-all duration-500 hover:-translate-y-2">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="h-8 w-8 text-blue-500" />
                </div>
                <h4 className="text-4xl md:text-5xl font-bold text-secondary mb-2">{satisfaction.count}%</h4>
                <p className="text-muted-foreground font-medium">{t('about.stats.verified')}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Who We Are Section */}
      <div className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div>
              <Badge variant="outline" className="mb-4 border-primary text-primary">
                {t('about.whoWeAre')}
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-6 leading-tight">
                {t('about.missionTitle')}
              </h3>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>{t('about.description1')}</p>
                <p>{t('about.description2')}</p>
                <p>{t('about.description3')}</p>
              </div>

              {/* Services List */}
              <div className="mt-8 grid grid-cols-2 gap-3">
                {services.map((service, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-primary/10 transition-colors group">
                    <div className="text-primary group-hover:scale-110 transition-transform">
                      {service.icon}
                    </div>
                    <span className="text-sm font-medium">{service.text}</span>
                  </div>
                ))}
              </div>

              <Button size="lg" className="mt-8 gap-2" onClick={() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}>
                {t('about.contactCTA')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Right - Image/Visual */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <div className="aspect-[4/3] bg-gradient-to-br from-secondary to-secondary/80 flex items-center justify-center">
                  <div className="text-center text-white p-8">
                    <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Handshake className="h-12 w-12 text-primary" />
                    </div>
                    <h4 className="text-2xl font-bold mb-2">{t('about.founder')}</h4>
                    <p className="text-white/80">Mayur Parmar</p>
                    <p className="text-primary font-medium mt-1">{t('about.founderTitle')}</p>
                  </div>
                </div>
              </div>
              
              {/* Floating Badge */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">10+</p>
                    <p className="text-sm text-muted-foreground">{t('about.yearsInBusiness')}</p>
                  </div>
                </div>
              </div>

              {/* Floating Badge Right */}
              <div className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-xl p-4 border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-emerald-600">100%</p>
                    <p className="text-sm text-muted-foreground">{t('about.satisfaction')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="py-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-primary text-primary">
              {t('about.whyChooseUs')}
            </Badge>
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              {t('about.whyChooseTitle')}
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('about.whyChooseSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChooseUs.map((item, idx) => (
              <Card key={idx} className="group border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                <CardContent className="p-6 relative">
                  {/* Gradient Background on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-white/20 transition-colors">
                      <div className="text-primary group-hover:text-white transition-colors">
                        {item.icon}
                      </div>
                    </div>
                    <h4 className="text-xl font-bold mb-2 group-hover:text-white transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-muted-foreground group-hover:text-white/80 transition-colors">
                      {item.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="py-24 bg-secondary text-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
              {t('about.ourJourney')}
            </Badge>
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              {t('about.timelineTitle')}
            </h3>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-primary/30 hidden md:block" />
            
            <div className="space-y-8 md:space-y-0">
              {timeline.map((item, idx) => (
                <div key={idx} className={`relative md:flex items-center ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  {/* Content */}
                  <div className={`md:w-1/2 ${idx % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                    <div className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors ${idx % 2 === 0 ? 'md:ml-auto' : ''} max-w-md`}>
                      <span className="text-primary font-bold text-2xl">{item.year}</span>
                      <p className="text-white/80 mt-2">{item.event}</p>
                    </div>
                  </div>
                  
                  {/* Dot */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-primary rounded-full hidden md:block shadow-lg shadow-primary/50" />
                  
                  {/* Empty space for opposite side */}
                  <div className="md:w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-primary text-primary">
              {t('about.testimonials.title')}
            </Badge>
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              {t('about.testimonials.heading')}
            </h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t('about.testimonials.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <Card key={idx} className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-8">
                  {/* Quote Icon */}
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <Quote className="h-6 w-6 text-primary" />
                  </div>
                  
                  {/* Stars */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                    ))}
                  </div>
                  
                  {/* Testimonial Text */}
                  <p className="text-muted-foreground mb-6 leading-relaxed italic">
                    "{testimonial.text}"
                  </p>
                  
                  {/* Author */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-amber-500 rounded-full flex items-center justify-center text-white font-bold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {testimonial.location}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Mission & Vision Section */}
      <div className="py-24 bg-gradient-to-br from-primary/5 via-background to-primary/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <Card className="border-0 shadow-xl overflow-hidden group hover:shadow-2xl transition-all duration-300">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-primary to-amber-600 p-8 text-white">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                    <Target className="h-8 w-8" />
                  </div>
                  <h4 className="text-2xl font-bold mb-2">{t('about.mission.title')}</h4>
                </div>
                <div className="p-8">
                  <p className="text-muted-foreground leading-relaxed">
                    {t('about.mission.description')}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Vision */}
            <Card className="border-0 shadow-xl overflow-hidden group hover:shadow-2xl transition-all duration-300">
              <CardContent className="p-0">
                <div className="bg-gradient-to-br from-secondary to-secondary/80 p-8 text-white">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                    <Eye className="h-8 w-8" />
                  </div>
                  <h4 className="text-2xl font-bold mb-2">{t('about.vision.title')}</h4>
                </div>
                <div className="p-8">
                  <p className="text-muted-foreground leading-relaxed">
                    {t('about.vision.description')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-gradient-to-r from-primary via-amber-500 to-primary relative overflow-hidden">
        {/* Decorative */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-white text-center md:text-left">
              <h3 className="text-3xl md:text-4xl font-bold mb-2">
                {t('about.ctaTitle')}
              </h3>
              <p className="text-white/90 text-lg">
                {t('about.ctaSubtitle')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" variant="secondary" className="gap-2 text-lg px-8" asChild>
                <a href="tel:+918849293094">
                  <Phone className="h-5 w-5" />
                  +91 8849293094
                </a>
              </Button>
              <Button size="lg" variant="outline" className="gap-2 text-lg px-8 bg-white/10 border-white text-white hover:bg-white hover:text-primary" onClick={() => window.location.href = '/properties'}>
                {t('about.viewProperties')}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
