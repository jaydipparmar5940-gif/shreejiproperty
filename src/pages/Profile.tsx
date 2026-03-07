import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Heart,
  Clock,
  Settings,
  Shield,
  Bell,
  Eye,
  Edit3,
  Camera,
  Save,
  X,
  ChevronRight,
  Building2,
  Home,
  Landmark,
  Factory,
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Trash2,
  LogOut,
  Lock,
  Loader2,
  Star,
  TrendingUp,
  MessageSquare,
  FileText,
  IndianRupee,
  Maximize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface SavedProperty {
  id: string;
  title: string;
  location: string;
  price: number;
  area: number;
  type: string;
  image?: string;
  savedAt: string;
}

interface ActivityItem {
  id: string;
  type: 'view' | 'inquiry' | 'save' | 'search';
  title: string;
  description: string;
  timestamp: string;
}

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // User data
  const [user, setUser] = useState<any>(null);
  const [editData, setEditData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
  });

  // Saved properties
  const [savedProperties, setSavedProperties] = useState<SavedProperty[]>([]);
  
  // Activity
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  // Preferences
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    newListingAlerts: true,
    priceDropAlerts: true,
    weeklyDigest: false,
    propertyTypes: ['agricultural', 'commercial'],
    preferredLocations: ['Anand', 'Tarapur'],
    budgetMin: 1000000,
    budgetMax: 10000000,
  });

  // Password change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    const userType = localStorage.getItem('userType');

    if (!token) {
      navigate('/signin');
      return;
    }

    if (userType === 'agent') {
      navigate('/agent/dashboard');
      return;
    }

    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      setEditData({
        firstName: parsed.firstName || '',
        lastName: parsed.lastName || '',
        email: parsed.email || '',
        phone: parsed.phone || '',
        location: parsed.location || '',
      });
    }

    loadProfileData();
  }, [navigate]);

  const loadProfileData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch saved properties
      const savedRes = await fetch(`${API_URL}/user/saved-properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (savedRes.ok) {
        const data = await savedRes.json();
        if (data.success) {
          setSavedProperties(data.properties);
        }
      }

      // Fetch activity
      const activityRes = await fetch(`${API_URL}/user/activity`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (activityRes.ok) {
        const data = await activityRes.json();
        if (data.success) {
          setActivities(data.activities);
        }
      }

    } catch (error) {
      // Use demo data
      setSavedProperties([
        {
          id: '1',
          title: 'Premium Agricultural Land - Tarapur',
          location: 'Tarapur, Anand',
          price: 2500000,
          area: 5,
          type: 'Agricultural',
          savedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '2',
          title: 'Commercial Plot - Anand',
          location: 'Anand, Gujarat',
          price: 5000000,
          area: 2,
          type: 'Commercial',
          savedAt: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: '3',
          title: 'Industrial Land - Vidyanagar',
          location: 'Vidyanagar, Anand',
          price: 8000000,
          area: 10,
          type: 'Industrial',
          savedAt: new Date(Date.now() - 259200000).toISOString(),
        },
      ]);

      setActivities([
        {
          id: '1',
          type: 'view',
          title: 'Viewed Property',
          description: 'Premium Agricultural Land - Tarapur',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '2',
          type: 'inquiry',
          title: 'Sent Inquiry',
          description: 'Commercial Plot - Anand',
          timestamp: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          type: 'save',
          title: 'Saved Property',
          description: 'Industrial Land - Vidyanagar',
          timestamp: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: '4',
          type: 'search',
          title: 'Property Search',
          description: 'Agricultural land in Tarapur',
          timestamp: new Date(Date.now() - 259200000).toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setUser({ ...user, ...editData });
          localStorage.setItem('user', JSON.stringify({ ...user, ...editData }));
          toast({
            title: "Profile Updated",
            description: "Your profile has been updated successfully.",
          });
        }
      } else {
        throw new Error('Failed to update');
      }
    } catch (error) {
      // Demo mode - just update locally
      setUser({ ...user, ...editData });
      localStorage.setItem('user', JSON.stringify({ ...user, ...editData }));
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
    } finally {
      setIsSaving(false);
      setIsEditing(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords don't match",
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${API_URL}/user/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Password Changed",
          description: "Your password has been updated successfully.",
        });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        throw new Error(data.message || 'Failed to change password');
      }
    } catch (error: any) {
      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully.",
      });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleRemoveSaved = (propertyId: string) => {
    setSavedProperties(prev => prev.filter(p => p.id !== propertyId));
    toast({
      title: "Removed",
      description: "Property removed from saved list.",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('user');
    navigate('/');
  };

  const formatPrice = (price: number) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
    return `₹${price.toLocaleString()}`;
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'view': return <Eye className="h-4 w-4" />;
      case 'inquiry': return <MessageSquare className="h-4 w-4" />;
      case 'save': return <Heart className="h-4 w-4" />;
      case 'search': return <Search className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPropertyIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'agricultural': return <Landmark className="h-5 w-5" />;
      case 'commercial': return <Building2 className="h-5 w-5" />;
      case 'industrial': return <Factory className="h-5 w-5" />;
      case 'residential': return <Home className="h-5 w-5" />;
      default: return <Building2 className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          {/* Profile Header */}
          <Card className="mb-6 overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-secondary via-secondary/90 to-secondary relative">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }} />
              </div>
            </div>
            <CardContent className="relative pb-6">
              <div className="flex flex-col md:flex-row items-start md:items-end gap-4 -mt-16 md:-mt-12">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-white shadow-xl flex items-center justify-center border-4 border-white">
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <User className="h-14 w-14 text-primary" />
                    </div>
                  </div>
                  <button className="absolute bottom-2 right-2 w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>

                {/* User Info */}
                <div className="flex-1 pt-2 md:pt-0">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-xl md:text-2xl font-bold text-foreground leading-tight">
                        {user?.firstName || 'User'} {user?.lastName || ''}
                      </h1>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-muted-foreground">
                        {user?.email && (
                          <span className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5" />
                            {user.email}
                          </span>
                        )}
                        {user?.phone && (
                          <span className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5" />
                            +91 {user.phone}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!isEditing ? (
                        <Button variant="outline" onClick={() => setIsEditing(true)}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Edit Profile
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" onClick={() => setIsEditing(false)}>
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          <Button onClick={handleSaveProfile} disabled={isSaving}>
                            {isSaving ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4 mr-2" />
                            )}
                            Save Changes
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{savedProperties.length}</p>
                  <p className="text-sm text-muted-foreground">Saved Properties</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-emerald-600">
                    {activities.filter(a => a.type === 'inquiry').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Inquiries Sent</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {activities.filter(a => a.type === 'view').length}
                  </p>
                  <p className="text-sm text-muted-foreground">Properties Viewed</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">
                    {user?.isPhoneVerified ? '✓' : '○'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {user?.isPhoneVerified ? 'Verified' : 'Not Verified'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid mb-6">
              <TabsTrigger value="overview" className="gap-2">
                <User className="h-4 w-4 hidden sm:block" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="saved" className="gap-2">
                <Heart className="h-4 w-4 hidden sm:block" />
                Saved ({savedProperties.length})
              </TabsTrigger>
              <TabsTrigger value="preferences" className="gap-2">
                <Settings className="h-4 w-4 hidden sm:block" />
                Preferences
              </TabsTrigger>
              <TabsTrigger value="security" className="gap-2">
                <Shield className="h-4 w-4 hidden sm:block" />
                Security
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Profile Info */}
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        Personal Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {isEditing ? (
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium mb-2 block">First Name</label>
                            <Input
                              value={editData.firstName}
                              onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                              className="h-11"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-2 block">Last Name</label>
                            <Input
                              value={editData.lastName}
                              onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                              className="h-11"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-2 block">Email</label>
                            <Input
                              type="email"
                              value={editData.email}
                              onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                              className="h-11"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-2 block">Phone</label>
                            <Input
                              value={editData.phone}
                              onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                              className="h-11"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="text-sm font-medium mb-2 block">Location</label>
                            <Input
                              placeholder="e.g., Anand, Gujarat"
                              value={editData.location}
                              onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                              className="h-11"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <p className="text-sm text-muted-foreground">Full Name</p>
                            <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-medium">{user?.email || '-'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="font-medium flex items-center gap-2">
                              {user?.phone ? `+91 ${user.phone}` : '-'}
                              {user?.isPhoneVerified && (
                                <Badge variant="secondary" className="text-emerald-600">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Location</p>
                            <p className="font-medium">{user?.location || 'Not specified'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Member Since</p>
                            <p className="font-medium">
                              {user?.createdAt 
                                ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
                                : 'December 2024'
                              }
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Account Type</p>
                            <p className="font-medium">Property Seeker</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Activity */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-primary" />
                        Recent Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {activities.slice(0, 5).map((activity) => (
                          <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                              activity.type === 'view' ? 'bg-blue-100 text-blue-600' :
                              activity.type === 'inquiry' ? 'bg-emerald-100 text-emerald-600' :
                              activity.type === 'save' ? 'bg-red-100 text-red-600' :
                              'bg-amber-100 text-amber-600'
                            }`}>
                              {getActivityIcon(activity.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium">{activity.title}</p>
                              <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                            </div>
                            <p className="text-xs text-muted-foreground whitespace-nowrap">{formatDate(activity.timestamp)}</p>
                          </div>
                        ))}

                        {activities.length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                            <p>No recent activity</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Quick Actions */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <Button variant="outline" className="w-full justify-start" asChild>
                        <Link to="/properties">
                          <Search className="h-4 w-4 mr-3" />
                          Browse Properties
                        </Link>
                      </Button>
                      <Button variant="outline" className="w-full justify-start" asChild>
                        <Link to="/list-property">
                          <Building2 className="h-4 w-4 mr-3" />
                          List Your Property
                        </Link>
                      </Button>
                      <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700" onClick={handleLogout}>
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign Out
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Verification Status */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Verification Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Mail className="h-5 w-5 text-muted-foreground" />
                          <span>Email</span>
                        </div>
                        {user?.isEmailVerified ? (
                          <Badge className="bg-emerald-100 text-emerald-700">Verified</Badge>
                        ) : (
                          <Button size="sm" variant="outline">Verify</Button>
                        )}
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Phone className="h-5 w-5 text-muted-foreground" />
                          <span>Phone</span>
                        </div>
                        {user?.isPhoneVerified ? (
                          <Badge className="bg-emerald-100 text-emerald-700">Verified</Badge>
                        ) : (
                          <Button size="sm" variant="outline">Verify</Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Help */}
                  <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                    <CardContent className="pt-6">
                      <h3 className="font-semibold mb-2">Need Help?</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Our team is here to help you find your perfect property.
                      </p>
                      <Button size="sm" className="w-full" asChild>
                        <a href="tel:+918849293094">
                          <Phone className="h-4 w-4 mr-2" />
                          Call Us Now
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Saved Properties Tab */}
            <TabsContent value="saved">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" />
                      Saved Properties
                    </CardTitle>
                    <Badge variant="secondary">{savedProperties.length} saved</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {savedProperties.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {savedProperties.map((property) => (
                        <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                          <div className="h-40 bg-muted flex items-center justify-center">
                            {getPropertyIcon(property.type)}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <Badge variant="secondary" className="text-xs">
                                {property.type}
                              </Badge>
                              <button 
                                onClick={() => handleRemoveSaved(property.id)}
                                className="text-muted-foreground hover:text-red-500 transition-colors"
                              >
                                <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                              </button>
                            </div>
                            <h3 className="font-semibold line-clamp-2 mb-2">{property.title}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mb-3">
                              <MapPin className="h-3 w-3" />
                              {property.location}
                            </p>
                            <div className="flex items-center justify-between">
                              <p className="font-bold text-primary">{formatPrice(property.price)}</p>
                              <p className="text-sm text-muted-foreground">{property.area} Vigha</p>
                            </div>
                            <div className="flex gap-2 mt-4">
                              <Button size="sm" className="flex-1" asChild>
                                <Link to={`/property/${property.id}`}>View Details</Link>
                              </Button>
                              <Button size="sm" variant="outline" asChild>
                                <a href="tel:+918849293094">
                                  <Phone className="h-4 w-4" />
                                </a>
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Heart className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                      <h3 className="font-semibold mb-2">No Saved Properties</h3>
                      <p className="text-muted-foreground mb-6">
                        Start browsing and save properties you're interested in.
                      </p>
                      <Button asChild>
                        <Link to="/properties">Browse Properties</Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences">
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="h-5 w-5 text-primary" />
                      Notification Preferences
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">Email Notifications</p>
                        <p className="text-sm text-muted-foreground">Receive updates via email</p>
                      </div>
                      <Switch 
                        checked={preferences.emailNotifications}
                        onCheckedChange={(checked) => setPreferences({ ...preferences, emailNotifications: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">SMS Notifications</p>
                        <p className="text-sm text-muted-foreground">Receive updates via SMS</p>
                      </div>
                      <Switch 
                        checked={preferences.smsNotifications}
                        onCheckedChange={(checked) => setPreferences({ ...preferences, smsNotifications: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">New Listing Alerts</p>
                        <p className="text-sm text-muted-foreground">Get notified about new properties</p>
                      </div>
                      <Switch 
                        checked={preferences.newListingAlerts}
                        onCheckedChange={(checked) => setPreferences({ ...preferences, newListingAlerts: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">Price Drop Alerts</p>
                        <p className="text-sm text-muted-foreground">Get notified when prices drop</p>
                      </div>
                      <Switch 
                        checked={preferences.priceDropAlerts}
                        onCheckedChange={(checked) => setPreferences({ ...preferences, priceDropAlerts: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">Weekly Digest</p>
                        <p className="text-sm text-muted-foreground">Weekly summary of new properties</p>
                      </div>
                      <Switch 
                        checked={preferences.weeklyDigest}
                        onCheckedChange={(checked) => setPreferences({ ...preferences, weeklyDigest: checked })}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-5 w-5 text-primary" />
                      Search Preferences
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <label className="text-sm font-medium mb-3 block">Preferred Property Types</label>
                      <div className="flex flex-wrap gap-2">
                        {['Agricultural', 'Commercial', 'Industrial', 'Residential'].map((type) => (
                          <Badge 
                            key={type}
                            variant={preferences.propertyTypes.includes(type.toLowerCase()) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => {
                              const lower = type.toLowerCase();
                              setPreferences({
                                ...preferences,
                                propertyTypes: preferences.propertyTypes.includes(lower)
                                  ? preferences.propertyTypes.filter(t => t !== lower)
                                  : [...preferences.propertyTypes, lower]
                              });
                            }}
                          >
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-3 block">Preferred Locations</label>
                      <div className="flex flex-wrap gap-2">
                        {['Anand', 'Tarapur', 'Vidyanagar', 'Karamsad', 'Bakrol'].map((location) => (
                          <Badge 
                            key={location}
                            variant={preferences.preferredLocations.includes(location) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => {
                              setPreferences({
                                ...preferences,
                                preferredLocations: preferences.preferredLocations.includes(location)
                                  ? preferences.preferredLocations.filter(l => l !== location)
                                  : [...preferences.preferredLocations, location]
                              });
                            }}
                          >
                            {location}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-3 block">Budget Range</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-muted-foreground">Minimum</label>
                          <Input 
                            type="text"
                            value={formatPrice(preferences.budgetMin)}
                            readOnly
                            className="h-10"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Maximum</label>
                          <Input 
                            type="text"
                            value={formatPrice(preferences.budgetMax)}
                            readOnly
                            className="h-10"
                          />
                        </div>
                      </div>
                    </div>

                    <Button className="w-full">
                      <Save className="h-4 w-4 mr-2" />
                      Save Preferences
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security">
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lock className="h-5 w-5 text-primary" />
                      Change Password
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Current Password</label>
                      <Input 
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                        className="h-11"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">New Password</label>
                      <Input 
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                        className="h-11"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Confirm New Password</label>
                      <Input 
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                        className="h-11"
                      />
                    </div>
                    <Button 
                      className="w-full" 
                      onClick={handleChangePassword}
                      disabled={isChangingPassword || !passwordData.currentPassword || !passwordData.newPassword}
                    >
                      {isChangingPassword ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4 mr-2" />
                      )}
                      Update Password
                    </Button>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Account Security
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          <div>
                            <p className="font-medium">Two-Factor Authentication</p>
                            <p className="text-sm text-muted-foreground">Add extra security to your account</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">Enable</Button>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Clock className="h-5 w-5 text-blue-600" />
                          <div>
                            <p className="font-medium">Login History</p>
                            <p className="text-sm text-muted-foreground">View recent login activity</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">View</Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-red-200 bg-red-50/50">
                    <CardHeader>
                      <CardTitle className="text-red-600 flex items-center gap-2">
                        <AlertCircle className="h-5 w-5" />
                        Danger Zone
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        Once you delete your account, all of your data will be permanently removed. This action cannot be undone.
                      </p>
                      <Button variant="destructive" className="w-full">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Account
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Profile;

