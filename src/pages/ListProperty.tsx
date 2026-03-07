import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Phone, 
  Mail, 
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
  ArrowLeft,
  Shield,
  Zap,
  Users,
  Eye,
  EyeOff,
  Lock,
  FileCheck,
  Image,
  File,
  Trash2,
  AlertCircle,
  BadgeCheck,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Verified,
  MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LocationPicker from "@/components/LocationPicker";

const propertyTypes = [
  { id: 'agricultural', icon: Landmark, label: 'Agricultural', labelKey: 'property.type.Agricultural', color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-50' },
  { id: 'commercial', icon: Building2, label: 'Commercial', labelKey: 'property.type.Commercial', color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50' },
  { id: 'industrial', icon: Factory, label: 'Industrial', labelKey: 'property.type.Industrial', color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-50' },
  { id: 'residential', icon: Home, label: 'Residential', labelKey: 'property.type.Residential', color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50' },
];

const locations = [
  'Tarapur', 'Anand', 'Valndapura', 'Karamsad', 'Vidyanagar', 'Bakrol', 'Borsad', 'Petlad', 'Khambhat', 'Other'
];

const features = [
  { id: 'road_access', label: 'Road Access', icon: '🛣️' },
  { id: 'water_supply', label: 'Water Supply', icon: '💧' },
  { id: 'electricity', label: 'Electricity', icon: '⚡' },
  { id: 'boundary_wall', label: 'Boundary Wall', icon: '🧱' },
  { id: 'clear_title', label: 'Clear Title', icon: '📜' },
  { id: 'na_approved', label: 'NA Approved', icon: '✅' },
  { id: 'irrigation', label: 'Irrigation', icon: '🌊' },
  { id: 'fencing', label: 'Fencing', icon: '🚧' },
];

const documentTypes = [
  { id: '7_12', label: '7/12 Extract', required: true, icon: FileText },
  { id: '8a', label: '8A Certificate', required: false, icon: FileCheck },
  { id: 'property_card', label: 'Property Card', required: false, icon: FileText },
  { id: 'map', label: 'Property Map/Layout', required: false, icon: Image },
  { id: 'photos', label: 'Property Photos', required: false, icon: Image, multiple: true },
  { id: 'other', label: 'Other Documents', required: false, icon: File, multiple: true },
];

const ListProperty = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Check if user is authenticated
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to list your property securely",
      });
      navigate('/signin?redirect=/list-property');
    }
  }, [navigate, toast]);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    propertyType: '',
    location: '',
    customLocation: '',
    village: '',
    taluka: '',
    district: 'Anand',
    surveyNumber: '',
    area: '',
    areaUnit: 'vigha',
    price: '',
    priceUnit: 'lakh',
    priceNegotiable: false,
    name: '',
    phone: '',
    email: '',
    description: '',
    features: [] as string[],
    ownershipType: 'single',
    availableFrom: 'immediate',
    termsAccepted: false,
    privacyAccepted: false,
    gpsLocation: null as { lat: number; lng: number; address?: string } | null,
  });

  const [documents, setDocuments] = useState<Record<string, File[]>>({});
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);

  const totalSteps = 4;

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

  const handleFileUpload = (docType: string, files: FileList | null) => {
    if (!files) return;
    
    const docConfig = documentTypes.find(d => d.id === docType);
    const newFiles = Array.from(files);
    
    // Validate file size (max 10MB each)
    const validFiles = newFiles.filter(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds 10MB limit`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setDocuments(prev => ({
      ...prev,
      [docType]: docConfig?.multiple 
        ? [...(prev[docType] || []), ...validFiles]
        : validFiles
    }));

    toast({
      title: "Document uploaded",
      description: `${validFiles.length} file(s) added successfully`,
    });
  };

  const removeDocument = (docType: string, index: number) => {
    setDocuments(prev => ({
      ...prev,
      [docType]: prev[docType]?.filter((_, i) => i !== index) || []
    }));
  };

  const sendOtp = async () => {
    if (!formData.phone || formData.phone.length < 10) {
      toast({
        title: "Invalid phone number",
        description: "Please enter a valid 10-digit phone number",
        variant: "destructive",
      });
      return;
    }
    
    // Simulate OTP send
    setShowOtpInput(true);
    toast({
      title: "OTP Sent",
      description: `Verification code sent to ${formData.phone}`,
    });
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the 6-digit OTP",
        variant: "destructive",
      });
      return;
    }
    
    // Simulate OTP verification (accept any 6-digit code for demo)
    setOtpVerified(true);
    toast({
      title: "Phone Verified",
      description: "Your phone number has been verified successfully",
    });
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.propertyType) {
          toast({ title: "Required", description: "Please select property type", variant: "destructive" });
          return false;
        }
        return true;
      case 2:
        if (!formData.location || !formData.area) {
          toast({ title: "Required", description: "Please fill location and area", variant: "destructive" });
          return false;
        }
        return true;
      case 3:
        // Documents are optional but encouraged
        return true;
      case 4:
        if (!formData.name || !formData.phone) {
          toast({ title: "Required", description: "Please fill name and phone number", variant: "destructive" });
          return false;
        }
        if (!formData.termsAccepted || !formData.privacyAccepted) {
          toast({ title: "Required", description: "Please accept terms and privacy policy", variant: "destructive" });
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsSubmitting(false);
    setIsSubmitted(true);
    
    toast({
      title: "Success!",
      description: "Your property has been submitted for review",
    });
  };

  if (isSubmitted) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white pt-8 pb-20">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center py-20">
              <div className="w-28 h-28 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle2 className="h-14 w-14 text-emerald-600" />
              </div>
              <Badge className="bg-emerald-100 text-emerald-700 mb-4">
                <Verified className="h-3 w-3 mr-1" />
                Submission Successful
              </Badge>
              <h1 className="text-4xl font-bold mb-4 text-emerald-700">
                Thank You!
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                Your property listing request has been received successfully.
              </p>
              <div className="bg-white rounded-2xl p-6 shadow-lg mb-8 text-left">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  What happens next?
                </h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">1</span>
                    </div>
                    <span>Our team will review your documents within 24-48 hours</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">2</span>
                    </div>
                    <span>We'll contact you to schedule a site visit if needed</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-primary">3</span>
                    </div>
                    <span>Your property will be listed and shown to verified buyers</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link to="/properties">
                    View Properties
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="tel:+918849293094">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Us: 8849293094
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-muted/50 to-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-secondary via-secondary to-secondary/90 pt-8 pb-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }} />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center">
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">
                <Sparkles className="h-3 w-3 mr-1" />
                Free Property Listing
              </Badge>
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
                List Your Property
              </h1>
              <p className="text-lg text-white/80 mb-8">
                Get the best value for your property with our verified buyer network and expert support
              </p>
              
              {/* Trust Badges */}
              <div className="flex flex-wrap justify-center gap-4 md:gap-8">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <span className="text-white text-sm">Verified Buyers</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Lock className="h-5 w-5 text-blue-400" />
                  <span className="text-white text-sm">Secure & Private</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Zap className="h-5 w-5 text-amber-400" />
                  <span className="text-white text-sm">Quick Response</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Steps - Clean */}
        <div className="container mx-auto px-4 -mt-8 relative z-20">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between relative">
                {/* Background track */}
                <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-muted hidden sm:block" />
                <div 
                  className="absolute top-5 left-[10%] h-0.5 bg-primary transition-all duration-500 hidden sm:block" 
                  style={{ width: `${((currentStep - 1) / 3) * 80}%` }}
                />
                
                {[
                  { num: 1, label: 'Type' },
                  { num: 2, label: 'Details' },
                  { num: 3, label: 'Documents' },
                  { num: 4, label: 'Verify' }
                ].map(({ num, label }) => (
                  <div key={num} className="flex flex-col items-center relative z-10">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all border-2 ${
                      currentStep > num 
                        ? 'bg-primary border-primary text-white' 
                        : currentStep === num
                          ? 'bg-white border-primary text-primary shadow-md'
                          : 'bg-white border-muted text-muted-foreground'
                    }`}>
                      {currentStep > num ? <CheckCircle2 className="h-4 w-4" /> : num}
                    </div>
                    <span className={`text-xs mt-2 font-medium ${
                      currentStep >= num ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Step 1: Property Type */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">Select Property Type</h2>
                  <p className="text-muted-foreground">Choose the category that best describes your property</p>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                  {propertyTypes.map((type) => {
                    const Icon = type.icon;
                    const isSelected = formData.propertyType === type.id;
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => handleTypeSelect(type.id)}
                        className={`relative p-6 md:p-8 rounded-2xl border-2 transition-all duration-300 group ${
                          isSelected 
                            ? 'border-primary bg-primary/5 shadow-xl shadow-primary/20' 
                            : 'border-border hover:border-primary/50 hover:shadow-lg'
                        }`}
                      >
                        <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-all ${
                          isSelected 
                            ? `bg-gradient-to-br ${type.color} text-white shadow-lg` 
                            : `${type.bgColor} group-hover:scale-110`
                        }`}>
                          <Icon className={`h-8 w-8 md:h-10 md:w-10 ${isSelected ? 'text-white' : 'text-muted-foreground'}`} />
                        </div>
                        <p className={`font-semibold text-center text-lg ${isSelected ? 'text-primary' : ''}`}>
                          {t(type.labelKey)}
                        </p>
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2 className="h-6 w-6 text-primary" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Property Details */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">Property Details</h2>
                  <p className="text-muted-foreground">Provide detailed information about your property</p>
                </div>

                <Card className="border-0 shadow-xl">
                  <CardContent className="p-6 md:p-8 space-y-6">
                    {/* Location Section */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <MapPinned className="h-5 w-5 text-primary" />
                        Location Details
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Area/Village *</label>
                          <select
                            value={formData.location}
                            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                            className="w-full h-12 px-4 rounded-xl border border-input bg-background focus:border-primary focus:ring-2 focus:ring-primary/20"
                            required
                          >
                            <option value="">Select Area</option>
                            {locations.map(loc => (
                              <option key={loc} value={loc}>{loc}</option>
                            ))}
                          </select>
                        </div>
                        {formData.location === 'Other' && (
                          <div>
                            <label className="text-sm font-medium mb-2 block">Specify Location *</label>
                            <Input
                              placeholder="Enter village/area name"
                              value={formData.customLocation}
                              onChange={(e) => setFormData(prev => ({ ...prev, customLocation: e.target.value }))}
                              className="h-12 rounded-xl"
                            />
                          </div>
                        )}
                        <div>
                          <label className="text-sm font-medium mb-2 block">Survey Number</label>
                          <Input
                            placeholder="e.g., 123/A"
                            value={formData.surveyNumber}
                            onChange={(e) => setFormData(prev => ({ ...prev, surveyNumber: e.target.value }))}
                            className="h-12 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Taluka</label>
                          <Input
                            placeholder="e.g., Anand"
                            value={formData.taluka}
                            onChange={(e) => setFormData(prev => ({ ...prev, taluka: e.target.value }))}
                            className="h-12 rounded-xl"
                          />
                        </div>
                      </div>
                    </div>

                    {/* GPS Location Picker */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        Pin Property Location on Map
                        {formData.gpsLocation && (
                          <Badge className="ml-2 bg-emerald-100 text-emerald-700">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Location Pinned
                          </Badge>
                        )}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Help buyers find your property easily by pinning the exact location on the map
                      </p>
                      <LocationPicker
                        onLocationSelect={(location) => {
                          setFormData(prev => ({ ...prev, gpsLocation: location }));
                        }}
                        initialLocation={formData.gpsLocation || undefined}
                      />
                    </div>

                    {/* Area & Price */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Maximize2 className="h-5 w-5 text-primary" />
                        Area & Price
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Property Area *</label>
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
                              <option value="vigha">Vigha</option>
                              <option value="bigha">Bigha</option>
                              <option value="acre">Acre</option>
                              <option value="sqft">Sq.ft</option>
                              <option value="sqm">Sq.m</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Expected Price</label>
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
                              <option value="lakh">Lakh</option>
                              <option value="crore">Crore</option>
                            </select>
                          </div>
                          <label className="flex items-center gap-2 mt-2 text-sm">
                            <Checkbox 
                              checked={formData.priceNegotiable}
                              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, priceNegotiable: !!checked }))}
                            />
                            Price is negotiable
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Property Description</label>
                      <Textarea
                        placeholder="Describe your property - nearby landmarks, road connectivity, special features, etc."
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        className="min-h-[120px] rounded-xl resize-none"
                      />
                    </div>

                    {/* Features */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Property Features</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {features.map((feature) => (
                          <button
                            key={feature.id}
                            type="button"
                            onClick={() => handleFeatureToggle(feature.id)}
                            className={`p-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
                              formData.features.includes(feature.id)
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-muted text-muted-foreground hover:bg-primary/10'
                            }`}
                          >
                            <span>{feature.icon}</span>
                            {t(`listProperty.feature.${feature.id}`)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Additional Options */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Ownership Type</label>
                        <select
                          value={formData.ownershipType}
                          onChange={(e) => setFormData(prev => ({ ...prev, ownershipType: e.target.value }))}
                          className="w-full h-12 px-4 rounded-xl border border-input bg-background"
                        >
                          <option value="single">Single Owner</option>
                          <option value="joint">Joint Ownership</option>
                          <option value="inherited">Inherited Property</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">Available From</label>
                        <select
                          value={formData.availableFrom}
                          onChange={(e) => setFormData(prev => ({ ...prev, availableFrom: e.target.value }))}
                          className="w-full h-12 px-4 rounded-xl border border-input bg-background"
                        >
                          <option value="immediate">Immediately</option>
                          <option value="1month">Within 1 Month</option>
                          <option value="3months">Within 3 Months</option>
                          <option value="6months">Within 6 Months</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Step 3: Documents */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-2">Upload Documents</h2>
                  <p className="text-muted-foreground">Upload property documents for faster verification</p>
                </div>

                {/* Security Notice */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-emerald-800 mb-1">Your Documents Are Safe</h3>
                    <p className="text-sm text-emerald-700">
                      All uploaded documents are encrypted and stored securely. They will only be shared with verified buyers with your permission.
                    </p>
                  </div>
                </div>

                <Card className="border-0 shadow-xl">
                  <CardContent className="p-6 md:p-8">
                    <div className="grid md:grid-cols-2 gap-6">
                      {documentTypes.map((docType) => {
                        const Icon = docType.icon;
                        const uploadedFiles = documents[docType.id] || [];
                        
                        return (
                          <div key={docType.id} className="border rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                  <Icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium">{docType.label}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {docType.required ? 'Required' : 'Optional'} • Max 10MB
                                  </p>
                                </div>
                              </div>
                              {docType.required && (
                                <Badge variant="outline" className="text-xs">Required</Badge>
                              )}
                            </div>

                            {/* Uploaded Files */}
                            {uploadedFiles.length > 0 && (
                              <div className="space-y-2 mb-3">
                                {uploadedFiles.map((file, index) => (
                                  <div key={index} className="flex items-center justify-between bg-muted/50 rounded-lg p-2 text-sm">
                                    <span className="truncate flex-1">{file.name}</span>
                                    <button
                                      type="button"
                                      onClick={() => removeDocument(docType.id, index)}
                                      className="p-1 hover:bg-destructive/10 rounded text-destructive"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Upload Button */}
                            <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                              <Upload className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {uploadedFiles.length > 0 ? 'Add more' : 'Upload file'}
                              </span>
                              <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                multiple={docType.multiple}
                                onChange={(e) => handleFileUpload(docType.id, e.target.files)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-sm text-muted-foreground mt-6 text-center">
                      Supported formats: PDF, JPG, PNG, DOC • Maximum file size: 10MB per file
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Step 4: Contact & Verification */}
            {currentStep === 4 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold mb-3">Contact Information</h2>
                  <p className="text-muted-foreground text-lg">How can we reach you about your property?</p>
                </div>

                <Card className="border-0 shadow-xl">
                  <CardContent className="p-8 md:p-10 space-y-8">
                    {/* Name & Email Row */}
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-base font-semibold block text-foreground">
                          Your Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          placeholder="Enter your full name"
                          value={formData.name}
                          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                          className="h-14 rounded-xl text-base px-5"
                          required
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-base font-semibold block text-foreground">
                          Email Address <span className="text-muted-foreground text-sm">(Optional)</span>
                        </label>
                        <Input
                          type="email"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                          className="h-14 rounded-xl text-base px-5"
                        />
                      </div>
                    </div>

                    {/* Phone Verification Section */}
                    <div className="space-y-4 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <label className="text-base font-semibold block text-foreground">
                          Phone Number <span className="text-destructive">*</span>
                        </label>
                        {otpVerified && (
                          <Badge className="bg-emerald-100 text-emerald-700 text-sm px-3 py-1">
                            <BadgeCheck className="h-4 w-4 mr-1.5" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-3">
                        <div className="relative flex-1">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1 text-muted-foreground border-r pr-3">
                            <span className="text-base font-medium">+91</span>
                          </div>
                          <Input
                            type="tel"
                            placeholder="9876543210"
                            value={formData.phone}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                              setFormData(prev => ({ ...prev, phone: value }));
                              setOtpVerified(false);
                              setShowOtpInput(false);
                            }}
                            className="h-14 pl-20 rounded-xl text-lg font-medium tracking-wide"
                            maxLength={10}
                            required
                          />
                        </div>
                        {!otpVerified && (
                          <Button 
                            type="button" 
                            variant={showOtpInput ? "outline" : "default"}
                            onClick={sendOtp}
                            disabled={formData.phone.length < 10}
                            className="h-14 px-6 text-base font-semibold"
                          >
                            {showOtpInput ? 'Resend OTP' : 'Send OTP'}
                          </Button>
                        )}
                      </div>

                      {/* OTP Input Section */}
                      {showOtpInput && !otpVerified && (
                        <div className="mt-6 p-6 bg-gradient-to-br from-primary/5 to-amber-50 rounded-2xl border border-primary/20">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Phone className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">Verify Your Phone</p>
                              <p className="text-sm text-muted-foreground">OTP sent to +91 {formData.phone}</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <Input
                              type="text"
                              placeholder="• • • • • •"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              className="h-14 text-center text-2xl tracking-[0.5em] font-mono bg-white"
                              maxLength={6}
                            />
                            <Button 
                              onClick={verifyOtp} 
                              className="h-14 px-8 text-base font-semibold"
                              disabled={otp.length !== 6}
                            >
                              Verify
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-3 text-center">
                            Didn't receive? Wait 30 seconds before requesting again
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Terms & Privacy Section */}
                    <div className="space-y-5 pt-6 border-t">
                      <h4 className="font-semibold text-base">Terms & Agreements</h4>
                      <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl hover:bg-muted/50 transition-colors">
                        <Checkbox 
                          checked={formData.termsAccepted}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, termsAccepted: !!checked }))}
                          className="mt-0.5 h-5 w-5"
                        />
                        <span className="text-sm leading-relaxed">
                          I agree to the <a href="#" className="text-primary font-medium hover:underline">Terms of Service</a> and confirm that the information provided is accurate to the best of my knowledge.
                        </span>
                      </label>
                      <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl hover:bg-muted/50 transition-colors">
                        <Checkbox 
                          checked={formData.privacyAccepted}
                          onCheckedChange={(checked) => setFormData(prev => ({ ...prev, privacyAccepted: !!checked }))}
                          className="mt-0.5 h-5 w-5"
                        />
                        <span className="text-sm leading-relaxed">
                          I consent to Shreeji Property's <a href="#" className="text-primary font-medium hover:underline">Privacy Policy</a> and agree to be contacted regarding my property listing.
                        </span>
                      </label>
                    </div>
                  </CardContent>
                </Card>

                {/* Trust & Security Info */}
                <div className="grid md:grid-cols-3 gap-5">
                  <div className="bg-white rounded-2xl p-5 shadow-lg border border-emerald-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-xl flex items-center justify-center">
                      <Lock className="h-6 w-6 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-base">256-bit SSL</p>
                      <p className="text-sm text-muted-foreground">Bank-level encryption</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-5 shadow-lg border border-blue-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center">
                      <Eye className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-base">Privacy First</p>
                      <p className="text-sm text-muted-foreground">GDPR compliant</p>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl p-5 shadow-lg border border-amber-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-50 rounded-xl flex items-center justify-center">
                      <HeartHandshake className="h-6 w-6 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-base">500+ Trusted</p>
                      <p className="text-sm text-muted-foreground">Property owners</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-12 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="h-12 px-6"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="h-12 px-8 bg-primary"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="h-12 px-8 bg-gradient-to-r from-primary to-amber-500"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Property
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ListProperty;

