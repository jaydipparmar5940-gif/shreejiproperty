import { useState } from "react";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Building2, 
  Landmark, 
  Factory, 
  Home,
  Upload,
  X,
  User,
  MessageSquare,
  IndianRupee,
  Maximize2,
  MapPinned,
  FileText,
  Sparkles,
  ArrowRight,
  Shield,
  Zap,
  Users,
  BadgeCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";

const propertyTypes = [
  { id: 'agricultural', icon: Landmark, label: 'Agricultural', labelKey: 'property.type.Agricultural', color: 'from-emerald-500 to-emerald-600' },
  { id: 'commercial', icon: Building2, label: 'Commercial', labelKey: 'property.type.Commercial', color: 'from-blue-500 to-blue-600' },
  { id: 'industrial', icon: Factory, label: 'Industrial', labelKey: 'property.type.Industrial', color: 'from-orange-500 to-orange-600' },
  { id: 'residential', icon: Home, label: 'Residential', labelKey: 'property.type.Residential', color: 'from-purple-500 to-purple-600' },
];

const locations = [
  'Tarapur', 'Anand', 'Valndapura', 'Karamsad', 'Vidyanagar', 'Bakrol', 'Borsad', 'Petlad', 'Khambhat', 'Other'
];

const features = [
  { id: 'road_access', label: 'Road Access' },
  { id: 'water_supply', label: 'Water Supply' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'boundary_wall', label: 'Boundary Wall' },
  { id: 'clear_title', label: 'Clear Title' },
  { id: 'na_approved', label: 'NA Approved' },
];

const Contact = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    propertyType: '',
    location: '',
    customLocation: '',
    area: '',
    areaUnit: 'vigha',
    price: '',
    priceUnit: 'lakh',
    name: '',
    phone: '',
    email: '',
    description: '',
    features: [] as string[],
  });

  const handleTypeSelect = (type: string) => {
    setFormData(prev => ({ ...prev, propertyType: type }));
  };

  const handleFeatureToggle = (featureId: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(featureId)
        ? prev.features.filter(f => f !== featureId)
        : [...prev.features, featureId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.propertyType || !formData.name || !formData.phone) {
      toast({
        title: t('listProperty.error'),
        description: t('listProperty.fillRequired'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSubmitting(false);
    setIsSubmitted(true);
    
    toast({
      title: t('listProperty.success'),
      description: t('listProperty.successMessage'),
    });
  };

  if (isSubmitted) {
    return (
      <section id="contact" className="py-20 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-emerald-600">
              {t('listProperty.thankYou')}
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              {t('listProperty.thankYouMessage')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => setIsSubmitted(false)}>
                {t('listProperty.listAnother')}
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="tel:+918849293094">
                  <Phone className="h-4 w-4 mr-2" />
                  {t('listProperty.callNow')}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="relative overflow-hidden">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-secondary via-secondary/95 to-secondary py-16 relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
              <Sparkles className="h-3 w-3 mr-1" />
              {t('listProperty.badge')}
            </Badge>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              {t('listProperty.title')}
            </h2>
            <p className="text-lg text-white/80 mb-8">
              {t('listProperty.subtitle')}
            </p>
            
            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-6 text-white/70 text-sm">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                <span>{t('listProperty.trust.verified')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>{t('listProperty.trust.fast')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <span>{t('listProperty.trust.buyers')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Section */}
      <div className="py-16 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <form onSubmit={handleSubmit}>
              {/* Property Type Selection */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{t('listProperty.step1')}</h3>
                    <p className="text-sm text-muted-foreground">{t('listProperty.step1Desc')}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {propertyTypes.map((type) => {
                    const Icon = type.icon;
                    const isSelected = formData.propertyType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleTypeSelect(type.id)}
                        className={`relative p-6 rounded-2xl border-2 transition-all duration-300 group ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-lg shadow-primary/20' 
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                        }`}
                      >
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-3 transition-all ${
                          isSelected 
                            ? `bg-gradient-to-br ${type.color} text-white` 
                            : 'bg-muted group-hover:bg-primary/10'
                        }`}>
                          <Icon className={`h-7 w-7 ${isSelected ? 'text-white' : 'text-muted-foreground group-hover:text-primary'}`} />
                        </div>
                        <p className={`font-medium text-center ${isSelected ? 'text-primary' : ''}`}>
                          {t(type.labelKey)}
                        </p>
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2 className="h-5 w-5 text-primary" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Property Details */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{t('listProperty.step2')}</h3>
                    <p className="text-sm text-muted-foreground">{t('listProperty.step2Desc')}</p>
                  </div>
                </div>

                <Card className="border-0 shadow-xl">
                  <CardContent className="p-6 md:p-8">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Location */}
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <MapPinned className="h-4 w-4 text-primary" />
                          {t('listProperty.location')} *
                        </label>
                        <select
                          value={formData.location}
                          onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                          className="w-full h-12 px-4 rounded-xl border border-input bg-background focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                          required
                        >
                          <option value="">{t('listProperty.selectLocation')}</option>
                          {locations.map(loc => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </select>
                        {formData.location === 'Other' && (
                          <Input
                            placeholder={t('listProperty.specifyLocation')}
                            value={formData.customLocation}
                            onChange={(e) => setFormData(prev => ({ ...prev, customLocation: e.target.value }))}
                            className="mt-2 h-12 rounded-xl"
                          />
                        )}
                      </div>

                      {/* Area */}
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <Maximize2 className="h-4 w-4 text-primary" />
                          {t('listProperty.area')} *
                        </label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="e.g., 5"
                            value={formData.area}
                            onChange={(e) => setFormData(prev => ({ ...prev, area: e.target.value }))}
                            className="flex-1 h-12 rounded-xl"
                            required
                          />
                          <select
                            value={formData.areaUnit}
                            onChange={(e) => setFormData(prev => ({ ...prev, areaUnit: e.target.value }))}
                            className="w-28 h-12 px-3 rounded-xl border border-input bg-background"
                          >
                            <option value="vigha">{t('listProperty.units.vigha')}</option>
                            <option value="bigha">{t('listProperty.units.bigha')}</option>
                            <option value="acre">{t('listProperty.units.acre')}</option>
                            <option value="sqft">{t('listProperty.units.sqft')}</option>
                            <option value="sqm">{t('listProperty.units.sqm')}</option>
                          </select>
                        </div>
                      </div>

                      {/* Price */}
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <IndianRupee className="h-4 w-4 text-primary" />
                          {t('listProperty.expectedPrice')}
                        </label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                            <Input
                              type="number"
                              placeholder="e.g., 50"
                              value={formData.price}
                              onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                              className="h-12 pl-8 rounded-xl"
                            />
                          </div>
                          <select
                            value={formData.priceUnit}
                            onChange={(e) => setFormData(prev => ({ ...prev, priceUnit: e.target.value }))}
                            className="w-28 h-12 px-3 rounded-xl border border-input bg-background"
                          >
                            <option value="lakh">{t('listProperty.units.lakh')}</option>
                            <option value="crore">{t('listProperty.units.crore')}</option>
                          </select>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="md:col-span-2">
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          {t('listProperty.description')}
                        </label>
                        <Textarea
                          placeholder={t('listProperty.descriptionPlaceholder')}
                          value={formData.description}
                          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                          className="min-h-[100px] rounded-xl resize-none"
                        />
                      </div>
                    </div>

                    {/* Features */}
                    <div className="mt-6 pt-6 border-t">
                      <label className="text-sm font-medium mb-3 block">{t('listProperty.features')}</label>
                      <div className="flex flex-wrap gap-3">
                        {features.map((feature) => (
                          <button
                            key={feature.id}
                            type="button"
                            onClick={() => handleFeatureToggle(feature.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                              formData.features.includes(feature.id)
                                ? 'bg-primary text-white shadow-md shadow-primary/30'
                                : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
                            }`}
                          >
                            {formData.features.includes(feature.id) && (
                              <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5" />
                            )}
                            {t(`listProperty.feature.${feature.id}`)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Contact Information */}
              <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{t('listProperty.step3')}</h3>
                    <p className="text-sm text-muted-foreground">{t('listProperty.step3Desc')}</p>
                  </div>
                </div>

                <Card className="border-0 shadow-xl">
                  <CardContent className="p-6 md:p-8">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <User className="h-4 w-4 text-primary" />
                          {t('listProperty.yourName')} *
                        </label>
                        <Input
                          placeholder={t('listProperty.namePlaceholder')}
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          className="h-12 rounded-xl"
                          required
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <Phone className="h-4 w-4 text-primary" />
                          {t('listProperty.phone')} *
                        </label>
                        <Input
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          className="h-12 rounded-xl"
                          required
                        />
                      </div>
                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                          <Mail className="h-4 w-4 text-primary" />
                          {t('listProperty.email')}
                        </label>
                        <Input
                          type="email"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          className="h-12 rounded-xl"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Submit Section */}
              <div className="text-center">
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isSubmitting}
                  className="h-14 px-12 text-lg bg-gradient-to-r from-primary to-amber-500 hover:from-primary hover:to-primary shadow-xl shadow-primary/30 transition-all duration-300"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      {t('listProperty.submitting')}
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      {t('listProperty.submit')}
                    </>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground mt-4">
                  {t('listProperty.or')} <a href="tel:+918849293094" className="text-primary hover:underline font-medium">+91 8849293094</a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Contact Info Footer */}
      <div className="py-16 bg-secondary text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Phone */}
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Phone className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('contact.phone')}</h3>
              <a href="tel:+918849293094" className="text-white/80 hover:text-primary transition-colors text-lg">
                +91 8849293094
              </a>
              <p className="text-sm text-white/60 mt-1">Mayur Parmar</p>
            </div>

            {/* Email */}
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Mail className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('contact.email')}</h3>
              <a href="mailto:Shreejiproperty515@gmail.com" className="text-white/80 hover:text-primary transition-colors break-all">
                Shreejiproperty515@gmail.com
              </a>
            </div>

            {/* Address */}
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('contact.office')}</h3>
              <p className="text-white/80">
                Tarapur, Anand<br />
                Gujarat 388180
              </p>
            </div>

            {/* Working Hours */}
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{t('contact.workingHours')}</h3>
              <p className="text-white/80 whitespace-pre-line">
                {t('contact.hours')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
