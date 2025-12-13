import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserCheck,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  ChevronRight,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  MapPin,
  IndianRupee,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  MoreVertical,
  Edit,
  Ban,
  Star,
  Mail,
  Phone,
  FileText,
  Image,
  Loader2,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Briefcase,
  Home,
  Landmark,
  Factory,
  MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/shreeji-logo.png";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Demo data
const demoStats = {
  totalListings: 156,
  activeListings: 124,
  pendingVerification: 12,
  totalUsers: 478,
  totalAgents: 34,
  totalInquiries: 892,
  monthlyViews: 15420,
  revenue: 245000,
};

const demoListings = [
  { id: '1', title: 'Premium Agricultural Land - Tarapur', type: 'Agricultural', location: 'Tarapur', price: 2500000, status: 'active', views: 234, agent: 'Mayur Parmar', createdAt: '2024-12-01', verification: 'verified' },
  { id: '2', title: 'Commercial Plot - Anand', type: 'Commercial', location: 'Anand', price: 5000000, status: 'pending', views: 189, agent: 'Raj Patel', createdAt: '2024-12-05', verification: 'pending' },
  { id: '3', title: 'Industrial Land - Vidyanagar', type: 'Industrial', location: 'Vidyanagar', price: 8000000, status: 'active', views: 156, agent: 'Amit Shah', createdAt: '2024-12-08', verification: 'verified' },
  { id: '4', title: 'Residential Plot - Karamsad', type: 'Residential', location: 'Karamsad', price: 1500000, status: 'sold', views: 89, agent: 'Priya Sharma', createdAt: '2024-11-15', verification: 'verified' },
  { id: '5', title: 'Farm Land - Bakrol', type: 'Agricultural', location: 'Bakrol', price: 3500000, status: 'pending', views: 67, agent: 'Kiran Desai', createdAt: '2024-12-10', verification: 'rejected' },
];

const demoUsers = [
  { id: '1', name: 'Rohit Singh', email: 'rohit@email.com', phone: '9876543210', type: 'user', status: 'active', joinedAt: '2024-11-01', inquiries: 5 },
  { id: '2', name: 'Priya Patel', email: 'priya@email.com', phone: '9876543211', type: 'user', status: 'active', joinedAt: '2024-11-15', inquiries: 3 },
  { id: '3', name: 'Amit Kumar', email: 'amit@email.com', phone: '9876543212', type: 'user', status: 'inactive', joinedAt: '2024-10-20', inquiries: 1 },
];

const demoAgents = [
  { id: '1', name: 'Mayur Parmar', email: 'mayur@shreeji.com', phone: '8849293094', businessName: 'Shreeji Property', listings: 45, status: 'verified', joinedAt: '2024-01-01' },
  { id: '2', name: 'Raj Patel', email: 'raj@property.com', phone: '9876543213', businessName: 'Raj Realty', listings: 23, status: 'verified', joinedAt: '2024-06-15' },
  { id: '3', name: 'Kiran Desai', email: 'kiran@land.com', phone: '9876543214', businessName: 'Desai Land Deals', listings: 12, status: 'pending', joinedAt: '2024-11-01' },
];

const demoInquiries = [
  { id: '1', property: 'Premium Agricultural Land - Tarapur', client: 'Rohit Singh', phone: '9876543210', message: 'Interested in visiting', status: 'new', createdAt: '2024-12-10' },
  { id: '2', property: 'Commercial Plot - Anand', client: 'Priya Patel', phone: '9876543211', message: 'Need documentation details', status: 'contacted', createdAt: '2024-12-09' },
  { id: '3', property: 'Industrial Land - Vidyanagar', client: 'Amit Kumar', phone: '9876543212', message: 'What is the final price?', status: 'closed', createdAt: '2024-12-08' },
];

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [admin, setAdmin] = useState<any>(null);
  
  // Data states
  const [stats, setStats] = useState(demoStats);
  const [listings, setListings] = useState(demoListings);
  const [users, setUsers] = useState(demoUsers);
  const [agents, setAgents] = useState(demoAgents);
  const [inquiries, setInquiries] = useState(demoInquiries);
  const [admins, setAdmins] = useState<any[]>([]);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Dialogs
  const [deleteDialog, setDeleteDialog] = useState<{open: boolean; type: string; id: string; name: string}>({
    open: false, type: '', id: '', name: ''
  });
  const [createAdminDialog, setCreateAdminDialog] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '', phone: '', role: 'admin' });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    const adminData = localStorage.getItem('adminUser');

    if (!token) {
      navigate('/super-admin/login');
      return;
    }

    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }

    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      
      // Fetch stats
      const statsRes = await fetch(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (statsRes.ok) {
        const data = await statsRes.json();
        if (data.success) setStats(data.stats);
      }

      // Fetch listings
      const listingsRes = await fetch(`${API_URL}/admin/listings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (listingsRes.ok) {
        const data = await listingsRes.json();
        if (data.success) setListings(data.listings);
      }

      // Fetch admins
      const adminsRes = await fetch(`${API_URL}/admin/admins`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (adminsRes.ok) {
        const data = await adminsRes.json();
        if (data.success) setAdmins(data.admins);
      }

    } catch (error) {
      console.log('Using demo data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/super-admin/login');
  };

  const handleVerifyListing = (id: string) => {
    setListings(prev => prev.map(l => l.id === id ? { ...l, verification: 'verified', status: 'active' } : l));
    toast({ title: "Listing Verified", description: "Property has been verified and is now active." });
  };

  const handleRejectListing = (id: string) => {
    setListings(prev => prev.map(l => l.id === id ? { ...l, verification: 'rejected' } : l));
    toast({ title: "Listing Rejected", description: "Property listing has been rejected." });
  };

  const handleFeatureListing = (id: string) => {
    toast({ title: "Featured", description: "Property is now featured on homepage." });
  };

  const handleDeleteItem = async () => {
    if (deleteDialog.type === 'admin') {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_URL}/admin/admins/${deleteDialog.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setAdmins(prev => prev.filter(a => a.id !== deleteDialog.id));
          toast({ title: "Deleted", description: `${deleteDialog.name} has been deleted.` });
        } else {
          toast({ title: "Error", description: data.message || "Failed to delete admin", variant: "destructive" });
        }
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete admin", variant: "destructive" });
      }
    } else if (deleteDialog.type === 'listing') {
      setListings(prev => prev.filter(l => l.id !== deleteDialog.id));
      toast({ title: "Deleted", description: `${deleteDialog.name} has been deleted.` });
    } else if (deleteDialog.type === 'user') {
      setUsers(prev => prev.filter(u => u.id !== deleteDialog.id));
      toast({ title: "Deleted", description: `${deleteDialog.name} has been deleted.` });
    } else if (deleteDialog.type === 'agent') {
      setAgents(prev => prev.filter(a => a.id !== deleteDialog.id));
      toast({ title: "Deleted", description: `${deleteDialog.name} has been deleted.` });
    }
    setDeleteDialog({ open: false, type: '', id: '', name: '' });
  };

  const handleVerifyAgent = (id: string) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, status: 'verified' } : a));
    toast({ title: "Agent Verified", description: "Agent has been verified successfully." });
  };

  const handleBanUser = (id: string, type: string) => {
    if (type === 'user') {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'banned' : 'active' } : u));
    } else {
      setAgents(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'verified' ? 'banned' : 'verified' } : a));
    }
    toast({ title: "Status Updated", description: "User status has been updated." });
  };

  const handleCreateAdmin = async () => {
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_URL}/admin/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAdmin),
      });

      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Admin created successfully" });
        setCreateAdminDialog(false);
        setNewAdmin({ name: '', email: '', password: '', phone: '', role: 'admin' });
        fetchData();
      } else {
        toast({ title: "Error", description: data.message || "Failed to create admin", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to create admin", variant: "destructive" });
    }
  };

  const handleToggleAdminStatus = async (adminId: string, currentStatus: boolean) => {
    try {
      const token = localStorage.getItem('adminToken');
      // Note: You'll need to add this endpoint to the backend
      const response = await fetch(`${API_URL}/admin/admins/${adminId}/toggle-status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      const data = await response.json();
      if (data.success) {
        setAdmins(prev => prev.map(a => a.id === adminId ? { ...a, isActive: !currentStatus } : a));
        toast({ title: "Success", description: `Admin ${!currentStatus ? 'activated' : 'deactivated'}` });
      } else {
        toast({ title: "Error", description: data.message || "Failed to update admin", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update admin", variant: "destructive" });
    }
  };

  const formatPrice = (price: number) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)} L`;
    return `₹${price.toLocaleString()}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'verified': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'sold': case 'closed': return 'bg-blue-100 text-blue-700';
      case 'rejected': case 'banned': case 'inactive': return 'bg-red-100 text-red-700';
      case 'new': return 'bg-primary/10 text-primary';
      case 'contacted': return 'bg-purple-100 text-purple-700';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'listings', label: 'Listings', icon: Building2, badge: stats.pendingVerification },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'agents', label: 'Agents', icon: Briefcase },
    { id: 'admins', label: 'Admins', icon: UserCheck },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const filteredListings = listings.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         l.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter || l.verification === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-50 transform transition-transform duration-300 lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 mb-8">
            <img src={logo} alt="Shreeji Property" className="h-10 w-auto" />
            <div>
              <h1 className="font-bold text-lg">Shreeji</h1>
              <p className="text-xs text-white/60">Super Admin</p>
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

        {/* Admin Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">{admin?.name || 'Super Admin'}</p>
              <p className="text-xs text-white/60">{admin?.email || 'admin@shreeji.com'}</p>
            </div>
          </div>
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
        <header className="sticky top-0 bg-white border-b z-30 shadow-sm">
          <div className="flex items-center justify-between px-4 md:px-6 h-16">
            <div className="flex items-center gap-4">
              <button className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold capitalize">{activeTab}</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">
                  Manage your platform
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={fetchData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <button className="relative p-2 rounded-lg hover:bg-muted">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Listings</p>
                        <p className="text-3xl font-bold">{stats.totalListings}</p>
                        <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                          <ArrowUpRight className="h-3 w-3" />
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
                        <p className="text-sm text-muted-foreground">Total Users</p>
                        <p className="text-3xl font-bold">{stats.totalUsers}</p>
                        <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                          <ArrowUpRight className="h-3 w-3" />
                          +12% this month
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <Users className="h-6 w-6 text-emerald-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Agents</p>
                        <p className="text-3xl font-bold">{stats.totalAgents}</p>
                        <p className="text-xs text-amber-600 flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          3 pending
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <Briefcase className="h-6 w-6 text-amber-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Monthly Views</p>
                        <p className="text-3xl font-bold">{(stats.monthlyViews / 1000).toFixed(1)}K</p>
                        <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                          <ArrowUpRight className="h-3 w-3" />
                          +23% vs last month
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                        <Eye className="h-6 w-6 text-purple-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Pending Actions */}
              <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2 text-amber-700">
                    <AlertCircle className="h-5 w-5" />
                    Pending Actions ({stats.pendingVerification})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {listings.filter(l => l.verification === 'pending').slice(0, 3).map(listing => (
                      <div key={listing.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                        <div className="flex items-center gap-3">
                          <Building2 className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{listing.title}</p>
                            <p className="text-sm text-muted-foreground">By {listing.agent}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleVerifyListing(listing.id)}>
                            <CheckCircle2 className="h-4 w-4 mr-1" /> Verify
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleRejectListing(listing.id)}>
                            <XCircle className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                    {listings.filter(l => l.verification === 'pending').length === 0 && (
                      <p className="text-center py-4 text-muted-foreground">No pending verifications</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Listings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {listings.slice(0, 5).map(listing => (
                        <div key={listing.id} className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{listing.title}</p>
                            <p className="text-sm text-muted-foreground">{formatPrice(listing.price)}</p>
                          </div>
                          <Badge className={getStatusColor(listing.verification)}>{listing.verification}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Inquiries</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {inquiries.slice(0, 5).map(inquiry => (
                        <div key={inquiry.id} className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                            <MessageSquare className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{inquiry.client}</p>
                            <p className="text-sm text-muted-foreground truncate">{inquiry.property}</p>
                          </div>
                          <Badge className={getStatusColor(inquiry.status)}>{inquiry.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Listings Tab */}
          {activeTab === 'listings' && (
            <div className="space-y-6">
              {/* Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input 
                        placeholder="Search listings..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="flex gap-2">
                      {['all', 'active', 'pending', 'verified', 'rejected'].map(status => (
                        <Button
                          key={status}
                          size="sm"
                          variant={statusFilter === status ? 'default' : 'outline'}
                          onClick={() => setStatusFilter(status)}
                          className="capitalize"
                        >
                          {status}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Listings Table */}
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Property</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Agent</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Views</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredListings.map(listing => (
                        <TableRow key={listing.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{listing.title}</p>
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {listing.location}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="outline">{listing.type}</Badge></TableCell>
                          <TableCell className="font-medium">{formatPrice(listing.price)}</TableCell>
                          <TableCell>{listing.agent}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <Badge className={getStatusColor(listing.status)}>{listing.status}</Badge>
                              <Badge className={getStatusColor(listing.verification)} variant="outline">{listing.verification}</Badge>
                            </div>
                          </TableCell>
                          <TableCell>{listing.views}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> View</DropdownMenuItem>
                                <DropdownMenuItem><Edit className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>
                                {listing.verification === 'pending' && (
                                  <>
                                    <DropdownMenuItem onClick={() => handleVerifyListing(listing.id)}>
                                      <CheckCircle2 className="h-4 w-4 mr-2" /> Verify
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRejectListing(listing.id)}>
                                      <XCircle className="h-4 w-4 mr-2" /> Reject
                                    </DropdownMenuItem>
                                  </>
                                )}
                                <DropdownMenuItem onClick={() => handleFeatureListing(listing.id)}>
                                  <Star className="h-4 w-4 mr-2" /> Feature
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => setDeleteDialog({ open: true, type: 'listing', id: listing.id, name: listing.title })}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <Card>
              <CardHeader>
                <CardTitle>Registered Users ({users.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Inquiries</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(user => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Users className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>+91 {user.phone}</TableCell>
                        <TableCell>{formatDate(user.joinedAt)}</TableCell>
                        <TableCell>{user.inquiries}</TableCell>
                        <TableCell><Badge className={getStatusColor(user.status)}>{user.status}</Badge></TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> View Details</DropdownMenuItem>
                              <DropdownMenuItem><Mail className="h-4 w-4 mr-2" /> Send Email</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleBanUser(user.id, 'user')}>
                                <Ban className="h-4 w-4 mr-2" /> {user.status === 'banned' ? 'Unban' : 'Ban User'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => setDeleteDialog({ open: true, type: 'user', id: user.id, name: user.name })}
                              >
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Admins Tab */}
          {activeTab === 'admins' && (
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Admin Accounts ({admins.length})</CardTitle>
                  <Button onClick={() => setCreateAdminDialog(true)}>
                    <UserCheck className="h-4 w-4 mr-2" /> Create Admin
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Admin</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Last Login</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {admins.map(adminItem => (
                        <TableRow key={adminItem.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <Shield className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{adminItem.name}</p>
                                <p className="text-sm text-muted-foreground">{adminItem.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={adminItem.role === 'super_admin' ? 'default' : 'outline'}>
                              {adminItem.role}
                            </Badge>
                          </TableCell>
                          <TableCell>{adminItem.phone || '-'}</TableCell>
                          <TableCell>{formatDate(adminItem.createdAt)}</TableCell>
                          <TableCell>{adminItem.lastLogin ? formatDate(adminItem.lastLogin) : 'Never'}</TableCell>
                          <TableCell>
                            <Badge className={adminItem.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                              {adminItem.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> View Details</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleToggleAdminStatus(adminItem.id, adminItem.isActive)}>
                                  <Ban className="h-4 w-4 mr-2" /> {adminItem.isActive ? 'Deactivate' : 'Activate'}
                                </DropdownMenuItem>
                                {adminItem.role !== 'super_admin' && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                      className="text-red-600"
                                      onClick={() => setDeleteDialog({ open: true, type: 'admin', id: adminItem.id, name: adminItem.name })}
                                    >
                                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {admins.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No admins found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Agents Tab */}
          {activeTab === 'agents' && (
            <Card>
              <CardHeader>
                <CardTitle>Registered Agents ({agents.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Listings</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.map(agent => (
                      <TableRow key={agent.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                              <Briefcase className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                              <p className="font-medium">{agent.name}</p>
                              <p className="text-sm text-muted-foreground">{agent.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{agent.businessName}</TableCell>
                        <TableCell>{agent.listings}</TableCell>
                        <TableCell>{formatDate(agent.joinedAt)}</TableCell>
                        <TableCell><Badge className={getStatusColor(agent.status)}>{agent.status}</Badge></TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem><Eye className="h-4 w-4 mr-2" /> View Profile</DropdownMenuItem>
                              {agent.status === 'pending' && (
                                <DropdownMenuItem onClick={() => handleVerifyAgent(agent.id)}>
                                  <CheckCircle2 className="h-4 w-4 mr-2" /> Verify Agent
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleBanUser(agent.id, 'agent')}>
                                <Ban className="h-4 w-4 mr-2" /> {agent.status === 'banned' ? 'Unban' : 'Suspend'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => setDeleteDialog({ open: true, type: 'agent', id: agent.id, name: agent.name })}
                              >
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Inquiries Tab */}
          {activeTab === 'inquiries' && (
            <Card>
              <CardHeader>
                <CardTitle>All Inquiries ({inquiries.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inquiries.map(inquiry => (
                      <TableRow key={inquiry.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{inquiry.client}</p>
                            <p className="text-sm text-muted-foreground">+91 {inquiry.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">{inquiry.property}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{inquiry.message}</TableCell>
                        <TableCell>{formatDate(inquiry.createdAt)}</TableCell>
                        <TableCell><Badge className={getStatusColor(inquiry.status)}>{inquiry.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle>Views Over Time</CardTitle></CardHeader>
                  <CardContent className="h-64 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                      <p>Analytics charts coming soon</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Listings by Type</CardTitle></CardHeader>
                  <CardContent className="h-64 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <PieChart className="h-12 w-12 mx-auto mb-4" />
                      <p>Analytics charts coming soon</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader><CardTitle>Platform Statistics</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-blue-600">{stats.totalListings}</p>
                      <p className="text-sm text-muted-foreground">Total Listings</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-emerald-600">{stats.totalUsers}</p>
                      <p className="text-sm text-muted-foreground">Total Users</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-amber-600">{stats.totalAgents}</p>
                      <p className="text-sm text-muted-foreground">Total Agents</p>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-xl">
                      <p className="text-3xl font-bold text-purple-600">{stats.totalInquiries}</p>
                      <p className="text-sm text-muted-foreground">Total Inquiries</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <Card>
                <CardHeader><CardTitle>Admin Settings</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Admin Name</label>
                    <Input defaultValue={admin?.name || 'Super Admin'} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Email</label>
                    <Input defaultValue={admin?.email || 'admin@shreeji.com'} />
                  </div>
                  <Button>Save Changes</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Change Password</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <Input type="password" placeholder="Current Password" />
                  <Input type="password" placeholder="New Password" />
                  <Input type="password" placeholder="Confirm New Password" />
                  <Button>Update Password</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Create Admin Dialog */}
      <Dialog open={createAdminDialog} onOpenChange={setCreateAdminDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Admin</DialogTitle>
            <DialogDescription>
              Create a new admin account with appropriate permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-name">Name *</Label>
              <Input
                id="admin-name"
                value={newAdmin.name}
                onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                placeholder="Admin name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email *</Label>
              <Input
                id="admin-email"
                type="email"
                value={newAdmin.email}
                onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                placeholder="admin@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password *</Label>
              <Input
                id="admin-password"
                type="password"
                value={newAdmin.password}
                onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                placeholder="Minimum 8 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-phone">Phone</Label>
              <Input
                id="admin-phone"
                type="tel"
                value={newAdmin.phone}
                onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })}
                placeholder="Phone number (optional)"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-role">Role</Label>
              <select
                id="admin-role"
                value={newAdmin.role}
                onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="admin">Admin</option>
                <option value="moderator">Moderator</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setCreateAdminDialog(false);
              setNewAdmin({ name: '', email: '', password: '', phone: '', role: 'admin' });
            }}>
              Cancel
            </Button>
            <Button onClick={handleCreateAdmin}>
              Create Admin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteDialog.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, type: '', id: '', name: '' })}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteItem}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuperAdmin;

