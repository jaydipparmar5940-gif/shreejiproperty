import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  Phone, 
  User, 
  Building2, 
  ArrowRight,
  CheckCircle2,
  Shield,
  Zap,
  Users,
  Briefcase,
  Loader2,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/shreeji-logo.png";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Log API URL in development for debugging
if (import.meta.env.DEV) {
  console.log('🔗 SignIn API URL:', API_URL);
}

const SignIn = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('type') || 'user';
  const redirectUrl = searchParams.get('redirect');
  
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPhoneOtp, setShowPhoneOtp] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validation
      if (!isLogin && formData.password !== formData.confirmPassword) {
        toast({
          title: "Error",
          description: "Passwords don't match",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      const endpoint = isLogin 
        ? `${API_URL}/auth/${activeTab}/login`
        : `${API_URL}/auth/${activeTab}/register`;

      const body = isLogin 
        ? { 
            identifier: formData.email || formData.phone, 
            password: formData.password 
          }
        : activeTab === 'agent'
          ? {
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
              businessName: formData.businessName,
            }
          : {
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
            };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      // Check if response is ok before parsing JSON
      if (!response.ok) {
        // Try to parse error response
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          // If JSON parsing fails, use status-based messages
          if (response.status === 401) {
            throw new Error('Invalid email or password. Please check your credentials.');
          } else if (response.status === 400) {
            throw new Error('Invalid request. Please check your input.');
          } else if (response.status === 404) {
            throw new Error('Service not found. Please contact support.');
          } else if (response.status >= 500) {
            throw new Error('Server error. Please try again later.');
          } else {
            throw new Error('Request failed. Please try again.');
          }
        }
        
        // Use error message from server if available
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        // Show error message from server
        const errorMessage = data.message || "Something went wrong. Please try again.";
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Success - Store tokens and user data
      localStorage.setItem('token', data.token);
      localStorage.setItem('authToken', data.token); // For backward compatibility
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }
      localStorage.setItem('userType', activeTab);
      localStorage.setItem('user', JSON.stringify(data.user || data.agent));

      toast({
        title: "Success!",
        description: isLogin ? "Welcome back!" : "Account created successfully!",
      });

      // Redirect to original page or based on user type
      if (redirectUrl) {
        navigate(redirectUrl);
      } else if (activeTab === 'agent') {
        navigate('/agent/dashboard');
      } else {
        navigate('/');
      }
    } catch (error: any) {
      // Only log in development, not production
      if (import.meta.env.DEV) {
        console.error('Auth Error:', error);
      }
      
      // Provide user-friendly error messages
      let errorMessage = "Something went wrong. Please try again.";
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = "Unable to reach the server. Please check your internet connection.";
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.name === 'NetworkError' || error.name === 'TypeError') {
        errorMessage = "Network error. Please check your connection and try again.";
      }
      
      // Only show toast if we have a meaningful error message
      if (errorMessage) {
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      businessName: '',
    });
  };

  // Google Login Handler
  const handleGoogleLogin = async () => {
    try {
      // In production, you'd use Google OAuth
      // For now, open Google OAuth popup
      const width = 500;
      const height = 600;
      const left = (window.innerWidth - width) / 2;
      const top = (window.innerHeight - height) / 2;
      
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-client-id'}` +
        `&redirect_uri=${encodeURIComponent(window.location.origin + '/auth/google/callback')}` +
        `&response_type=code` +
        `&scope=email%20profile` +
        `&prompt=select_account`;

      const popup = window.open(
        googleAuthUrl,
        'Google Sign In',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      if (!popup) {
        toast({
          title: "Popup Blocked",
          description: "Please allow popups for Google Sign In",
          variant: "destructive",
        });
        return;
      }

      // For demo purposes
      toast({
        title: "Google Sign In",
        description: "Google OAuth integration requires API setup. Please use email login for now.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initiate Google Sign In",
        variant: "destructive",
      });
    }
  };

  // Phone OTP Handlers
  const handleSendPhoneOtp = async () => {
    if (formData.phone.length !== 10) {
      toast({
        title: "Error",
        description: "Please enter a valid 10-digit phone number",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formData.phone }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          throw new Error('Failed to send OTP. Please try again.');
        }
        throw new Error(errorData.message || 'Failed to send OTP');
      }

      const data = await response.json();
      
      if (data.success) {
        setOtpSent(true);
        toast({
          title: "OTP Sent!",
          description: "Check your phone for the verification code",
        });
      } else {
        throw new Error(data.message || 'Failed to send OTP');
      }
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('Send OTP Error:', error);
      }
      
      // Check if it's a network error - show demo mode fallback
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setOtpSent(true);
        toast({
          title: "Demo Mode",
          description: "Unable to connect to server. Use 123456 for demo.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || 'Failed to send OTP. Please try again.',
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...phoneOtp];
    newOtp[index] = value;
    setPhoneOtp(newOtp);
    
    if (value && index < 5) {
      const nextInput = document.getElementById(`phone-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyPhoneOtp = async () => {
    const otpString = phoneOtp.join('');
    if (otpString.length !== 6) {
      toast({
        title: "Error",
        description: "Please enter the complete 6-digit OTP",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/verify-phone-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phone: formData.phone, 
          otp: otpString,
          userType: activeTab 
        }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          throw new Error('Failed to verify OTP. Please try again.');
        }
        throw new Error(errorData.message || 'Invalid OTP');
      }

      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('userType', activeTab);
        localStorage.setItem('user', JSON.stringify(data.user || data.agent));

        toast({
          title: "Success!",
          description: "Phone verified successfully!",
        });

        if (redirectUrl) {
          navigate(redirectUrl);
        } else {
          navigate('/');
        }
      } else {
        throw new Error(data.message || 'Invalid OTP');
      }
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('Verify OTP Error:', error);
      }
      
      // Check if it's a network error - show demo mode fallback
      if (error instanceof TypeError && error.message.includes('fetch')) {
        if (otpString === '123456') {
          localStorage.setItem('token', 'demo-token');
          localStorage.setItem('authToken', 'demo-token');
          localStorage.setItem('userType', activeTab);
          
          toast({
            title: "Success!",
            description: "Logged in with Phone OTP (Demo Mode)!",
          });

          if (redirectUrl) {
            navigate(redirectUrl);
          } else {
            navigate('/');
          }
        } else {
          toast({
            title: "Connection Error",
            description: "Unable to connect to server. Use 123456 for demo.",
            variant: "destructive",
          });
        }
      } else {
        // Show specific error message
        const errorMessage = error.message || 'Invalid OTP. Please try again.';
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Phone OTP Modal */}
      {showPhoneOtp && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md border-0 shadow-2xl">
            <CardContent className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Sign In with Phone</h3>
                <button
                  onClick={() => { setShowPhoneOtp(false); setOtpSent(false); setPhoneOtp(['', '', '', '', '', '']); }}
                  className="text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              {!otpSent ? (
                <>
                  <p className="text-muted-foreground mb-6">
                    Enter your phone number to receive a verification code
                  </p>
                  <div className="space-y-4">
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">+91</span>
                      <Input
                        type="tel"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                        className="h-12 pl-14 rounded-xl"
                        maxLength={10}
                      />
                    </div>
                    <Button
                      onClick={handleSendPhoneOtp}
                      className="w-full h-12 rounded-xl"
                      disabled={isLoading || formData.phone.length !== 10}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        'Send OTP'
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-muted-foreground mb-2">
                    Enter the 6-digit code sent to
                  </p>
                  <p className="text-primary font-semibold mb-6">+91 {formData.phone}</p>
                  
                  <div className="flex justify-center gap-2 mb-6">
                    {phoneOtp.map((digit, index) => (
                      <Input
                        key={index}
                        id={`phone-otp-${index}`}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handlePhoneOtpChange(index, e.target.value)}
                        className="w-11 h-12 text-center text-lg font-bold rounded-xl"
                      />
                    ))}
                  </div>

                  <p className="text-center text-sm text-muted-foreground mb-4">
                    Didn't receive?{' '}
                    <button onClick={handleSendPhoneOtp} className="text-primary font-semibold hover:underline">
                      Resend
                    </button>
                  </p>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => { setOtpSent(false); setPhoneOtp(['', '', '', '', '', '']); }}
                      className="flex-1 h-12 rounded-xl"
                    >
                      Back
                    </Button>
                    <Button
                      onClick={handleVerifyPhoneOtp}
                      className="flex-1 h-12 rounded-xl"
                      disabled={isLoading || phoneOtp.join('').length !== 6}
                    >
                      {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Verify'}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary via-secondary to-secondary/90 relative overflow-hidden">
        {/* Pattern Overlay */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-12">
            <img src={logo} alt="Shreeji Property" className="h-14 w-auto" />
            <div>
              <h1 className="text-2xl font-bold">Shreeji Property</h1>
              <p className="text-white/60 text-sm">Premium Property Dealer</p>
            </div>
          </Link>

          <h2 className="text-4xl font-bold mb-6">
            {activeTab === 'agent' 
              ? 'Join as a Property Agent'
              : 'Find Your Dream Property'
            }
          </h2>
          <p className="text-xl text-white/70 mb-12 max-w-lg">
            {activeTab === 'agent'
              ? 'List properties, connect with buyers, and grow your business with our premium platform.'
              : 'Connect with verified agents and discover premium land opportunities in Gujarat.'
            }
          </p>

          {/* Features */}
          <div className="space-y-6">
            {activeTab === 'agent' ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Unlimited Listings</p>
                    <p className="text-white/60 text-sm">List as many properties as you want</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <Users className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Verified Buyers</p>
                    <p className="text-white/60 text-sm">Connect with genuine property seekers</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Zap className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Premium Tools</p>
                    <p className="text-white/60 text-sm">Analytics, CRM, and more</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Verified Properties</p>
                    <p className="text-white/60 text-sm">All listings are document verified</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <Briefcase className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Trusted Agents</p>
                    <p className="text-white/60 text-sm">Connect with verified property experts</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="font-semibold">Complete Support</p>
                    <p className="text-white/60 text-sm">Documentation & legal assistance</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-gradient-to-b from-muted/30 to-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <img src={logo} alt="Shreeji Property" className="h-12 w-auto" />
            <div>
              <h1 className="text-xl font-bold text-secondary">Shreeji Property</h1>
              <p className="text-xs text-muted-foreground">Premium Property Dealer</p>
            </div>
          </div>

          {/* Tab Switcher */}
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); resetForm(); }} className="mb-8">
            <TabsList className="grid w-full grid-cols-2 h-14 p-1 bg-muted rounded-2xl">
              <TabsTrigger 
                value="user" 
                className="rounded-xl h-12 data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
              >
                <User className="h-4 w-4 mr-2" />
                Property Seeker
              </TabsTrigger>
              <TabsTrigger 
                value="agent"
                className="rounded-xl h-12 data-[state=active]:bg-white data-[state=active]:shadow-md transition-all"
              >
                <Briefcase className="h-4 w-4 mr-2" />
                Agent / Dealer
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Form Card */}
          <Card className="border-0 shadow-2xl shadow-secondary/5">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold mb-2">
                  {isLogin ? 'Welcome Back!' : 'Create Account'}
                </h2>
                <p className="text-muted-foreground">
                  {isLogin 
                    ? `Sign in to your ${activeTab === 'agent' ? 'agent' : ''} account`
                    : `Register as a ${activeTab === 'agent' ? 'property agent' : 'property seeker'}`
                  }
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name Fields (Registration only) */}
                {!isLogin && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">First Name</label>
                      <Input
                        name="firstName"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        className="h-12 rounded-xl"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Last Name</label>
                      <Input
                        name="lastName"
                        placeholder="Doe"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        className="h-12 rounded-xl"
                        required={activeTab === 'agent'}
                      />
                    </div>
                  </div>
                )}

                {/* Business Name (Agent Registration only) */}
                {!isLogin && activeTab === 'agent' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Business Name (Optional)</label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        name="businessName"
                        placeholder="Your Property Business"
                        value={formData.businessName}
                        onChange={handleInputChange}
                        className="h-12 pl-12 rounded-xl"
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="h-12 pl-12 rounded-xl"
                      required
                    />
                  </div>
                </div>

                {/* Phone (Registration only) */}
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        name="phone"
                        type="tel"
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setFormData(prev => ({ ...prev, phone: value }));
                        }}
                        className="h-12 pl-12 rounded-xl"
                        maxLength={10}
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="h-12 pl-12 pr-12 rounded-xl"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password (Registration only) */}
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        name="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        className="h-12 pl-12 rounded-xl"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Forgot Password (Login only) */}
                {isLogin && (
                  <div className="flex justify-end">
                    <Link 
                      to="/forgot-password" 
                      className="text-sm text-primary hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-amber-500 hover:opacity-90 text-base font-semibold"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      {isLogin ? 'Signing in...' : 'Creating account...'}
                    </>
                  ) : (
                    <>
                      {isLogin ? 'Sign In' : 'Create Account'}
                      <ArrowRight className="h-5 w-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>

              {/* Toggle Login/Register */}
              <div className="mt-6 text-center">
                <p className="text-muted-foreground">
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                  <button
                    type="button"
                    onClick={() => { setIsLogin(!isLogin); resetForm(); setShowPhoneOtp(false); }}
                    className="text-primary font-semibold ml-2 hover:underline"
                  >
                    {isLogin ? 'Sign Up' : 'Sign In'}
                  </button>
                </p>
              </div>

              {/* Divider */}
              {isLogin && (
                <>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="bg-white px-4 text-muted-foreground">Or continue with</span>
                    </div>
                  </div>

                  {/* Social Login Options */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="outline" 
                      className="h-11 rounded-xl hover:bg-red-50 hover:border-red-200"
                      onClick={handleGoogleLogin}
                      type="button"
                    >
                      <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Google
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-11 rounded-xl hover:bg-emerald-50 hover:border-emerald-200"
                      onClick={() => setShowPhoneOtp(true)}
                      type="button"
                    >
                      <Phone className="h-5 w-5 mr-2 text-emerald-600" />
                      Phone OTP
                    </Button>
                  </div>
                </>
              )}

              </CardContent>
          </Card>

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;

