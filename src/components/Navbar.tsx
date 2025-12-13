import { Button } from "@/components/ui/button";
import { 
  Phone, 
  Menu, 
  X, 
  Mail, 
  MapPin, 
  ChevronRight,
  MessageCircle,
  User,
  LogIn,
  LogOut,
  Settings,
  LayoutDashboard,
  ChevronDown
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import logo from "@/assets/shreeji-logo.png";
import LanguageSwitcher from "./LanguageSwitcher";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userType, setUserType] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  // Check authentication status
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      const type = localStorage.getItem('userType');
      
      if (token && userData) {
        setIsLoggedIn(true);
        setUser(JSON.parse(userData));
        setUserType(type);
      } else {
        setIsLoggedIn(false);
        setUser(null);
        setUserType(null);
      }
    };
    
    checkAuth();
    // Listen for storage changes (login/logout in other tabs)
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setUserType(null);
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: t('nav.home'), isRoute: true },
    { to: '/properties', label: t('nav.properties'), isRoute: true },
    { to: '#about', label: t('nav.about'), isRoute: false },
  ];

  const handleNavClick = (link: typeof navLinks[0]) => {
    if (!link.isRoute) {
      const sectionId = link.to.replace('#', '');
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else if (location.pathname !== '/') {
        window.location.href = `/${link.to}`;
      }
    }
  };

  const isActive = (link: typeof navLinks[0]) => {
    if (link.isRoute) {
      return location.pathname === link.to;
    }
    return false;
  };

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'shadow-lg' 
          : ''
      }`}>
        {/* Top Bar - Clean & Minimal */}
        <div className={`bg-secondary transition-all duration-300 ${scrolled ? 'h-0 overflow-hidden opacity-0' : 'h-auto opacity-100'}`}>
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between py-1.5 text-xs text-white/80">
              <div className="hidden md:flex items-center gap-4">
                <a href="tel:+918849293094" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                  <Phone className="h-3 w-3 text-primary" />
                  <span>+91 8849293094</span>
                </a>
                <a href="mailto:Shreejiproperty515@gmail.com" className="flex items-center gap-1.5 hover:text-primary transition-colors">
                  <Mail className="h-3 w-3 text-primary" />
                  <span>Shreejiproperty515@gmail.com</span>
                </a>
              </div>
              <div className="hidden md:flex items-center gap-3">
                <span className="text-white/60">Tarapur, Anand</span>
                <a 
                  href="https://wa.me/918849293094" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-emerald-500/90 hover:bg-emerald-500 px-2 py-0.5 rounded text-[10px] font-medium transition-colors"
                >
                  <MessageCircle className="h-2.5 w-2.5" />
                  WhatsApp
                </a>
              </div>
              {/* Mobile top bar */}
              <div className="flex md:hidden items-center justify-between w-full text-[11px]">
                <a href="tel:+918849293094" className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 text-primary" />
                  <span>+91 8849293094</span>
                </a>
                <a 
                  href="https://wa.me/918849293094" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-emerald-500 px-2 py-0.5 rounded text-[10px] font-medium"
                >
                  <MessageCircle className="h-2.5 w-2.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Main Navbar */}
        <nav className={`bg-white border-b transition-all duration-300 ${
          scrolled ? 'border-border/50' : 'border-transparent'
        }`}>
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16 md:h-[72px]">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-2.5 group">
                <img 
                  src={logo} 
                  alt="Shreeji Property" 
                  className="h-10 md:h-12 w-auto" 
                />
                <div className="hidden sm:block">
                  <h1 className="text-lg md:text-xl font-bold text-secondary leading-tight">
                    Shreeji <span className="text-primary">Property</span>
                  </h1>
                  <p className="text-[10px] md:text-xs text-muted-foreground -mt-0.5">
                    Premium Property Dealer
                  </p>
                </div>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-1">
                {navLinks.map((link) => (
                  link.isRoute ? (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        isActive(link)
                          ? 'text-primary bg-primary/10' 
                          : 'text-foreground hover:text-primary hover:bg-primary/5'
                      }`}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <button
                      key={link.to}
                      onClick={() => handleNavClick(link)}
                      className="px-4 py-2 rounded-lg font-medium text-sm text-foreground hover:text-primary hover:bg-primary/5 transition-all"
                    >
                      {link.label}
                    </button>
                  )
                ))}
              </div>

              {/* Desktop Right Section */}
              <div className="hidden lg:flex items-center gap-3">
                <a 
                  href="tel:+918849293094"
                  className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-left hidden xl:block">
                    <p className="text-[10px] text-muted-foreground leading-none">{t('nav.callUs')}</p>
                    <p className="font-semibold text-secondary">8849293094</p>
                  </div>
                </a>
                
                <div className="h-8 w-px bg-border mx-1" />
                
                <LanguageSwitcher />
                
                {isLoggedIn && user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="border-secondary/30 gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <span className="max-w-[100px] truncate">{user.firstName || 'User'}</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <div className="px-3 py-2 border-b">
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-muted-foreground">{user.email || user.phone}</p>
                      </div>
                      <DropdownMenuItem asChild>
                        <Link to={userType === 'agent' ? '/agent/dashboard' : '/profile'} className="cursor-pointer">
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          {userType === 'agent' ? 'Dashboard' : 'My Profile'}
                        </Link>
                      </DropdownMenuItem>
                      {userType === 'agent' && (
                        <DropdownMenuItem asChild>
                          <Link to="/agent/dashboard" className="cursor-pointer">
                            <Settings className="h-4 w-4 mr-2" />
                            Settings
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                        <LogOut className="h-4 w-4 mr-2" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button 
                    variant="outline"
                    className="border-secondary/30 hover:bg-secondary/5"
                    asChild
                  >
                    <Link to="/signin">
                      <LogIn className="h-4 w-4 mr-2" />
                      Sign In
                    </Link>
                  </Button>
                )}
                
                <Button 
                  className="bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
                  asChild
                >
                  <Link to="/list-property">
                    {t('nav.listProperty')}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </div>

              {/* Mobile Right Section */}
              <div className="flex lg:hidden items-center gap-2">
                <LanguageSwitcher />
                <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                    mobileMenuOpen 
                      ? 'bg-secondary text-white' 
                      : 'bg-muted text-foreground'
                  }`}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className={`lg:hidden bg-white border-t overflow-y-auto transition-all duration-300 ${
            mobileMenuOpen ? 'max-h-[80vh] pb-4' : 'max-h-0'
          }`}>
            <div className="container mx-auto px-4 pt-2">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  link.isRoute ? (
                    <Link 
                      key={link.to}
                      to={link.to}
                      className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                        isActive(link) 
                          ? 'bg-primary/10 text-primary' 
                          : 'hover:bg-muted'
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <span className="font-medium">{link.label}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  ) : (
                    <button
                      key={link.to}
                      onClick={() => {
                        handleNavClick(link);
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <span className="font-medium">{link.label}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  )
                ))}
              </div>

              <div className="mt-4 pt-4 border-t space-y-3">
                {isLoggedIn && user ? (
                  <>
                    <div className="flex items-center gap-3 px-3 py-2 bg-muted rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-muted-foreground">{user.email || user.phone}</p>
                      </div>
                    </div>
                    <Button 
                      variant="outline"
                      className="w-full"
                      asChild
                    >
                      <Link to={userType === 'agent' ? '/agent/dashboard' : '/profile'} onClick={() => setMobileMenuOpen(false)}>
                        <LayoutDashboard className="h-4 w-4 mr-2" />
                        {userType === 'agent' ? 'Dashboard' : 'My Profile'}
                      </Link>
                    </Button>
                    <Button 
                      variant="ghost"
                      className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <Button 
                    variant="outline"
                    className="w-full border-secondary/30"
                    asChild
                  >
                    <Link to="/signin" onClick={() => setMobileMenuOpen(false)}>
                      <LogIn className="h-4 w-4 mr-2" />
                      Sign In
                    </Link>
                  </Button>
                )}
                <Button 
                  className="w-full bg-primary hover:bg-primary/90"
                  asChild
                >
                  <Link to="/list-property" onClick={() => setMobileMenuOpen(false)}>
                    {t('nav.listProperty')}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Spacer */}
      <div className={`transition-all duration-300 ${scrolled ? 'h-16 md:h-[72px]' : 'h-[88px] md:h-[96px]'}`} />
    </>
  );
};

export default Navbar;
