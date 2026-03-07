import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Eye,
  Phone,
  MessageSquare,
  TrendingUp,
  Users,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  Home,
  IndianRupee,
  BarChart3,
  PieChart,
  Activity,
  FileText,
  Mail,
  User,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/shreeji-logo.png";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface Inquiry {
  id: string;
  propertyTitle: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  message: string;
  status: 'new' | 'contacted' | 'followup' | 'closed';
  createdAt: string;
}

interface PropertyStat {
  id: string;
  title: string;
  location: string;
  views: number;
  inquiries: number;
  status: 'active' | 'sold' | 'pending';
  price: number;
  type: string;
}

const AgentDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  
  // Agent data
  const [agent, setAgent] = useState<any>(null);
  
  // Stats
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    totalViews: 0,
    totalInquiries: 0,
    newInquiries: 0,
    conversionRate: 0,
    thisMonthViews: 0,
    lastMonthViews: 0,
  });

  // Inquiries
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inquiryFilter, setInquiryFilter] = useState('all');

  // Properties
  const [properties, setProperties] = useState<PropertyStat[]>([]);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    const userData = localStorage.getItem('user');

    if (!token || userType !== 'agent') {
      navigate('/signin?type=agent');
      return;
    }

    if (userData) {
      setAgent(JSON.parse(userData));
    }

    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch agent stats
      const statsRes = await fetch(`${API_URL}/agent/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.stats);
        }
      }

      // Fetch inquiries
      const inquiriesRes = await fetch(`${API_URL}/agent/inquiries`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (inquiriesRes.ok) {
        const inquiriesData = await inquiriesRes.json();
        if (inquiriesData.success) {
          setInquiries(inquiriesData.inquiries);
        }
      }

      // Fetch properties
      const propertiesRes = await fetch(`${API_URL}/agent/properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (propertiesRes.ok) {
        const propertiesData = await propertiesRes.json();
        if (propertiesData.success) {
          setProperties(propertiesData.properties);
        }
      }

    } catch (error) {
      console.error('Dashboard fetch error:', error);
      // Use demo data
      setStats({
        totalListings: 12,
        activeListings: 8,
        totalViews: 1547,
        totalInquiries: 34,
        newInquiries: 5,
        conversionRate: 12.5,
        thisMonthViews: 423,
        lastMonthViews: 389,
      });

      setInquiries([
        {
          id: '1',
          propertyTitle: 'Premium Agricultural Land - Tarapur',
          clientName: 'Rajesh Patel',
          clientPhone: '9876543210',
          clientEmail: 'rajesh@email.com',
          message: 'Interested in visiting the property this weekend.',
          status: 'new',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          propertyTitle: 'Commercial Plot - Anand',
          clientName: 'Amit Shah',
          clientPhone: '9876543211',
          clientEmail: 'amit@email.com',
          message: 'Need more details about documentation.',
          status: 'contacted',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          propertyTitle: 'Industrial Land - Vidyanagar',
          clientName: 'Priya Sharma',
          clientPhone: '9876543212',
          clientEmail: 'priya@email.com',
          message: 'What is the final negotiable price?',
          status: 'followup',
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ]);

      setProperties([
        {
          id: '1',
          title: 'Premium Agricultural Land',
          location: 'Tarapur',
          views: 234,
          inquiries: 8,
          status: 'active',
          price: 2500000,
          type: 'Agricultural',
        },
        {
          id: '2',
          title: 'Commercial Plot',
          location: 'Anand',
          views: 189,
          inquiries: 5,
          status: 'active',
          price: 5000000,
          type: 'Commercial',
        },
        {
          id: '3',
          title: 'Industrial Land',
          location: 'Vidyanagar',
          views: 156,
          inquiries: 3,
          status: 'pending',
          price: 8000000,
          type: 'Industrial',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('user');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    navigate('/');
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    setInquiries(prev => 
      prev.map(inq => inq.id === id ? { ...inq, status: status as any } : inq)
    );
    toast({
      title: "Status Updated",
      description: `Inquiry marked as ${status}`,
    });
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
    const days = Math.floor(diff / 86400000);
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const filteredInquiries = inquiryFilter === 'all' 
    ? inquiries 
    : inquiries.filter(inq => inq.status === inquiryFilter);

  const viewsChange = stats.lastMonthViews > 0 
    ? ((stats.thisMonthViews - stats.lastMonthViews) / stats.lastMonthViews * 100).toFixed(1)
    : 0;

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'properties', label: 'My Properties', icon: Building2 },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: stats.newInquiries },
    { id: 'analytics', label: 'Analytics', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-secondary text-white z-50 transform transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-8">
            <img src={logo} alt="Shreeji Property" className="h-10 w-auto" />
            <div>
              <h1 className="font-bold text-lg">Shreeji</h1>
              <p className="text-xs text-white/60">Agent Portal</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="space-y-1">
            {sidebarItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                    activeTab === item.id
                      ? 'bg-primary text-white'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && item.badge > 0 && (
                    <Badge className="bg-red-500 text-white text-xs">{item.badge}</Badge>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <Button
            variant="ghost"
            className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 bg-white border-b z-30">
          <div className="flex items-center justify-between px-4 md:px-6 h-16">
            <div className="flex items-center gap-4">
              <button
                className="lg:hidden p-2 rounded-lg hover:bg-muted"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold">
                  {activeTab === 'overview' && 'Dashboard'}
                  {activeTab === 'properties' && 'My Properties'}
                  {activeTab === 'inquiries' && 'Inquiries'}
                  {activeTab === 'analytics' && 'Analytics'}
                  {activeTab === 'settings' && 'Settings'}
                </h1>
                <p className="text-sm text-muted-foreground hidden sm:block">
                  Welcome back, {agent?.firstName || 'Agent'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Notifications */}
              <button className="relative p-2 rounded-lg hover:bg-muted">
                <Bell className="h-5 w-5" />
                {stats.newInquiries > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Profile */}
              <div className="flex items-center gap-3 pl-3 border-l">
                <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium">{agent?.firstName} {agent?.lastName}</p>
                  <p className="text-xs text-muted-foreground">{agent?.email}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Listings</p>
                        <p className="text-3xl font-bold mt-1">{stats.totalListings}</p>
                        <p className="text-xs text-emerald-600 mt-1">
                          {stats.activeListings} active
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Views</p>
                        <p className="text-3xl font-bold mt-1">{stats.totalViews.toLocaleString()}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {Number(viewsChange) >= 0 ? (
                            <ArrowUpRight className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3 text-red-600" />
                          )}
                          <span className={`text-xs ${Number(viewsChange) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {viewsChange}% vs last month
                          </span>
                        </div>
                      </div>
                      <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Eye className="h-6 w-6 text-emerald-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Inquiries</p>
                        <p className="text-3xl font-bold mt-1">{stats.totalInquiries}</p>
                        <p className="text-xs text-primary mt-1">
                          {stats.newInquiries} new
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <MessageSquare className="h-6 w-6 text-amber-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Conversion</p>
                        <p className="text-3xl font-bold mt-1">{stats.conversionRate}%</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          inquiry to visit
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-3 gap-4">
                <Button 
                  className="h-auto py-4 bg-primary hover:bg-primary/90"
                  onClick={() => navigate('/list-property')}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Property
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4"
                  onClick={() => setActiveTab('inquiries')}
                >
                  <MessageSquare className="h-5 w-5 mr-2" />
                  View All Inquiries
                  {stats.newInquiries > 0 && (
                    <Badge className="ml-2 bg-red-500">{stats.newInquiries}</Badge>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4"
                  onClick={() => setActiveTab('analytics')}
                >
                  <BarChart3 className="h-5 w-5 mr-2" />
                  View Analytics
                </Button>
              </div>

              {/* Recent Activity */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Inquiries */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg">Recent Inquiries</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('inquiries')}>
                      View All <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {inquiries.slice(0, 3).map(inquiry => (
                        <div key={inquiry.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-medium truncate">{inquiry.clientName}</p>
                              <Badge variant={
                                inquiry.status === 'new' ? 'default' :
                                inquiry.status === 'contacted' ? 'secondary' :
                                inquiry.status === 'followup' ? 'outline' : 'secondary'
                              } className="text-xs">
                                {inquiry.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{inquiry.propertyTitle}</p>
                            <p className="text-xs text-muted-foreground mt-1">{formatDate(inquiry.createdAt)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Top Properties */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg">Top Performing Properties</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('properties')}>
                      View All <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {properties.slice(0, 3).map((property, index) => (
                        <div key={property.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center text-white font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{property.title}</p>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {property.location}
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" /> {property.views}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-primary">{formatPrice(property.price)}</p>
                            <p className="text-xs text-muted-foreground">{property.inquiries} inquiries</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Properties Tab */}
          {activeTab === 'properties' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search properties..." className="pl-10" />
                </div>
                <Button onClick={() => navigate('/list-property')}>
                  <Plus className="h-4 w-4 mr-2" /> Add Property
                </Button>
              </div>

              <div className="grid gap-4">
                {properties.map(property => (
                  <Card key={property.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        <div className="w-full md:w-48 h-32 md:h-auto bg-muted flex items-center justify-center">
                          <Building2 className="h-12 w-12 text-muted-foreground" />
                        </div>
                        <div className="flex-1 p-4 md:p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-lg">{property.title}</h3>
                                <Badge variant={
                                  property.status === 'active' ? 'default' :
                                  property.status === 'sold' ? 'secondary' : 'outline'
                                }>
                                  {property.status}
                                </Badge>
                              </div>
                              <p className="text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-4 w-4" /> {property.location}
                              </p>
                            </div>
                            <p className="text-xl font-bold text-primary">{formatPrice(property.price)}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                            <Badge variant="secondary">{property.type}</Badge>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Eye className="h-4 w-4" /> {property.views} views
                            </span>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <MessageSquare className="h-4 w-4" /> {property.inquiries} inquiries
                            </span>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button size="sm" variant="outline">Edit</Button>
                            <Button size="sm" variant="outline">View</Button>
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">Delete</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Inquiries Tab */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="flex gap-2">
                  {['all', 'new', 'contacted', 'followup', 'closed'].map(filter => (
                    <Button
                      key={filter}
                      variant={inquiryFilter === filter ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setInquiryFilter(filter)}
                      className="capitalize"
                    >
                      {filter}
                      {filter === 'new' && stats.newInquiries > 0 && (
                        <Badge className="ml-2 bg-red-500 text-white">{stats.newInquiries}</Badge>
                      )}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4">
                {filteredInquiries.map(inquiry => (
                  <Card key={inquiry.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold">{inquiry.clientName}</h3>
                              <Badge variant={
                                inquiry.status === 'new' ? 'default' :
                                inquiry.status === 'contacted' ? 'secondary' :
                                inquiry.status === 'followup' ? 'outline' : 'secondary'
                              }>
                                {inquiry.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-primary font-medium mb-2">{inquiry.propertyTitle}</p>
                            <p className="text-sm text-muted-foreground mb-3">{inquiry.message}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <a href={`tel:${inquiry.clientPhone}`} className="flex items-center gap-1 hover:text-primary">
                                <Phone className="h-4 w-4" /> {inquiry.clientPhone}
                              </a>
                              <a href={`mailto:${inquiry.clientEmail}`} className="flex items-center gap-1 hover:text-primary">
                                <Mail className="h-4 w-4" /> {inquiry.clientEmail}
                              </a>
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" /> {formatDate(inquiry.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 md:flex-col">
                          <Button size="sm" className="flex-1 md:w-full" asChild>
                            <a href={`tel:${inquiry.clientPhone}`}>
                              <Phone className="h-4 w-4 mr-2" /> Call
                            </a>
                          </Button>
                          {inquiry.status === 'new' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-1 md:w-full"
                              onClick={() => updateInquiryStatus(inquiry.id, 'contacted')}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" /> Mark Contacted
                            </Button>
                          )}
                          {inquiry.status === 'contacted' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="flex-1 md:w-full"
                              onClick={() => updateInquiryStatus(inquiry.id, 'followup')}
                            >
                              <AlertCircle className="h-4 w-4 mr-2" /> Follow Up
                            </Button>
                          )}
                          {inquiry.status !== 'closed' && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              className="flex-1 md:w-full text-muted-foreground"
                              onClick={() => updateInquiryStatus(inquiry.id, 'closed')}
                            >
                              <XCircle className="h-4 w-4 mr-2" /> Close
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredInquiries.length === 0 && (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold mb-2">No Inquiries Found</h3>
                      <p className="text-muted-foreground">
                        {inquiryFilter === 'all' 
                          ? "You haven't received any inquiries yet."
                          : `No ${inquiryFilter} inquiries found.`}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Views Over Time</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                      <p>Analytics charts coming soon</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Inquiry Sources</CardTitle>
                  </CardHeader>
                  <CardContent className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <PieChart className="h-12 w-12 mx-auto mb-4" />
                      <p>Analytics charts coming soon</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-primary">{stats.totalViews}</p>
                      <p className="text-sm text-muted-foreground">Total Views</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-emerald-600">{stats.totalInquiries}</p>
                      <p className="text-sm text-muted-foreground">Total Inquiries</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-amber-600">{stats.conversionRate}%</p>
                      <p className="text-sm text-muted-foreground">Conversion Rate</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-blue-600">{stats.activeListings}</p>
                      <p className="text-sm text-muted-foreground">Active Listings</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-10 w-10 text-primary" />
                    </div>
                    <Button variant="outline">Change Photo</Button>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">First Name</label>
                      <Input defaultValue={agent?.firstName} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Last Name</label>
                      <Input defaultValue={agent?.lastName} />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Email</label>
                      <Input defaultValue={agent?.email} type="email" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Phone</label>
                      <Input defaultValue={agent?.phone} />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-2 block">Business Name</label>
                      <Input defaultValue={agent?.businessName} />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t">
                    <Button>Save Changes</Button>
                    <Button variant="outline">Cancel</Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-red-600">Danger Zone</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Once you delete your account, there is no going back. Please be certain.
                  </p>
                  <Button variant="destructive">Delete Account</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AgentDashboard;

