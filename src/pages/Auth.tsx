import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiService from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
});

const Auth = () => {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      navigate("/admin");
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const validation = loginSchema.safeParse({ email, password });
        if (!validation.success) {
          toast({
            title: t('auth.validationError'),
            description: validation.error.errors[0].message,
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const response = await apiService.adminLogin(email, password);
        if (!response.success) {
          const errorMsg = response.message || 'Login failed';
          throw new Error(errorMsg);
        }
        
        // Store token and admin data
        if (response.data?.token) {
          localStorage.setItem('adminToken', response.data.token);
          if (response.data.refreshToken) {
            localStorage.setItem('adminRefreshToken', response.data.refreshToken);
          }
          if (response.data.admin) {
            localStorage.setItem('adminUser', JSON.stringify(response.data.admin));
          }
        }
        
        toast({
          title: t('auth.success'),
          description: t('auth.loggedInSuccess'),
        });
        navigate("/admin");
      } else {
        // Registration
        const validation = registerSchema.safeParse({ name, email, password, phone });
        if (!validation.success) {
          toast({
            title: t('auth.validationError'),
            description: validation.error.errors[0].message,
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        const response = await apiService.adminRegister(name, email, password, phone || undefined);
        if (!response.success) {
          const errorMsg = response.message || 'Registration failed';
          throw new Error(errorMsg);
        }
        
        toast({
          title: t('auth.success'),
          description: 'Account created successfully! Please login.',
        });
        setIsLogin(true);
        setName("");
        setPhone("");
      }
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('Admin Auth Error:', error);
      }
      
      let errorMessage = isLogin 
        ? 'Login failed. Please check your credentials.'
        : 'Registration failed. Please try again.';
      
      if (error.message) {
        errorMessage = error.message;
      } else if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Unable to reach the server. Please check your internet connection.';
      } else if (error.name === 'NetworkError' || error.name === 'TypeError') {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      
      toast({
        title: t('auth.error'),
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{isLogin ? t('admin.login') : t('admin.createAccount')}</CardTitle>
          <CardDescription>
            {isLogin ? t('admin.signInDesc') : t('admin.signUpDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">{t('auth.name') || 'Name'}</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="phone">{t('auth.phone') || 'Phone (Optional)'}</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('auth.loading') : isLogin ? t('auth.signInButton') : t('auth.signUpButton')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => {
                setIsLogin(!isLogin);
                setName("");
                setEmail("");
                setPassword("");
                setPhone("");
              }}
            >
              {isLogin ? t('auth.needAccount') : t('auth.alreadyHaveAccount')}
            </Button>
            {isLogin && (
              <div className="text-center text-sm text-muted-foreground mt-4 p-3 bg-muted/50 rounded-lg">
                <p className="font-medium mb-1">Pre-configured Admin Credentials:</p>
                <p className="text-xs">Super Admin: admin@shreeji.com</p>
                <p className="text-xs">Admin: admin@shreejiproperty.com</p>
                <p className="text-xs mt-1">Password: Admin@123</p>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
