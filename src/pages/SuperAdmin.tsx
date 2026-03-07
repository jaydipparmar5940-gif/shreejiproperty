import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Building2, Users, UserCheck, Shield, Settings, LogOut,
  Menu, Search, Bell, Eye, Trash2, CheckCircle2, XCircle, AlertCircle,
  Clock, BarChart3, PieChart, MapPin, Calendar, RefreshCw, MoreVertical,
  Edit, Ban, Star, Briefcase, MessageSquare, ArrowUpRight, ChevronRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import apiService from "@/services/api";
import logo from "@/assets/shreeji-logo.png";

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [admin, setAdmin] = useState<any>(null);

  // Real data states
  const [stats, setStats] = useState<any>({
    listings: { total: 0, active: 0, pending: 0, sold: 0, today: 0, thisMonth: 0, byType: {} },
    inquiries: { total: 0, today: 0, pending: 0 },
    users: { total: 0 },
    agents: { total: 0 },
    recentListings: [],
    recentInquiries: [],
  });
  const [listings, setListings] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: string; id: string; name: string }>({ open: false, type: "", id: "", name: "" });
  const [createAdminDialog, setCreateAdminDialog] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "", phone: "", role: "admin" });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const adminData = localStorage.getItem("adminUser");
    if (!token) { navigate("/super-admin/login"); return; }
    if (adminData) { try { setAdmin(JSON.parse(adminData)); } catch {} }
    fetchAll();
  }, [navigate]);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [dashRes, listingsRes, adminsRes, usersRes, agentsRes, inquiriesRes] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.adminGetListings({ limit: 100 }),
        apiService.adminGetAdmins(),
        apiService.adminGetUsers({ limit: 100 }),
        apiService.adminGetAgents({ limit: 100 }),
        apiService.adminGetInquiries({ limit: 100 }),
      ]);

      if (dashRes.success && dashRes.data?.stats) setStats(dashRes.data.stats);
      if (listingsRes.success && listingsRes.data?.listings) setListings(listingsRes.data.listings);
      if (adminsRes.success && adminsRes.data?.admins) setAdmins(adminsRes.data.admins);
      if (usersRes.success && usersRes.data?.users) setUsers(usersRes.data.users);
      if (agentsRes.success && agentsRes.data?.agents) setAgents(agentsRes.data.agents);
      if (inquiriesRes.success && inquiriesRes.data?.inquiries) setInquiries(inquiriesRes.data.inquiries);
    } catch (error) {
      toast({ title: "Error", description: "Failed to load data", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/super-admin/login");
  };

  const handleVerifyListing = async (id: string) => {
    setActionLoading(id);
    const res = await apiService.adminVerifyListing(id, "verified");
    if (res.success) {
      setListings(prev => prev.map(l => l._id === id ? { ...l, verification: { status: "verified" }, status: "active" } : l));
      toast({ title: "Listing Verified", description: "Property has been verified and is now active." });
    } else {
      toast({ title: "Error", description: res.message || "Failed to verify listing", variant: "destructive" });
    }
    setActionLoading(null);
  };

  const handleRejectListing = async (id: string) => {
    setActionLoading(id);
    const res = await apiService.adminVerifyListing(id, "rejected");
    if (res.success) {
      setListings(prev => prev.map(l => l._id === id ? { ...l, verification: { status: "rejected" }, status: "rejected" } : l));
      toast({ title: "Listing Rejected", description: "Property listing has been rejected." });
    } else {
      toast({ title: "Error", description: res.message || "Failed to reject listing", variant: "destructive" });
    }
    setActionLoading(null);
  };

  const handleFeatureListing = async (id: string, featured: boolean) => {
    const res = await apiService.adminFeatureListing(id, featured);
    if (res.success) {
      toast({ title: featured ? "Featured" : "Unfeatured", description: featured ? "Property is now featured on homepage." : "Property removed from featured." });
      setListings(prev => prev.map(l => l._id === id ? { ...l, featured: { isFeatured: featured, priority: 0 } } : l));
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
  };

  const handleDeleteListing = async (id: string) => {
    setActionLoading(id);
    const res = await apiService.adminDeleteListing(id);
    if (res.success) {
      setListings(prev => prev.filter(l => l._id !== id));
      toast({ title: "Deleted", description: "Listing deleted successfully." });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
    setActionLoading(null);
    setDeleteDialog({ open: false, type: "", id: "", name: "" });
  };

  const handleVerifyAgent = async (id: string) => {
    setActionLoading(id);
    const res = await apiService.adminVerifyAgent(id, "verified");
    if (res.success) {
      setAgents(prev => prev.map(a => a._id === id ? { ...a, verification: { ...a.verification, status: "verified" } } : a));
      toast({ title: "Agent Verified", description: "Agent has been verified successfully." });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
    setActionLoading(null);
  };

  const handleToggleUserStatus = async (id: string) => {
    const res = await apiService.adminToggleUserStatus(id);
    if (res.success) {
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      toast({ title: "Status Updated", description: "User status has been updated." });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
  };

  const handleToggleAgentStatus = async (id: string) => {
    const res = await apiService.adminToggleAgentStatus(id);
    if (res.success) {
      setAgents(prev => prev.map(a => a._id === id ? { ...a, isActive: !a.isActive } : a));
      toast({ title: "Status Updated", description: "Agent status has been updated." });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: string) => {
    const res = await apiService.adminUpdateInquiry(id, { status });
    if (res.success) {
      setInquiries(prev => prev.map(i => i._id === id ? { ...i, status } : i));
      toast({ title: "Inquiry Updated", description: `Inquiry marked as ${status}` });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
  };

  const handleDeleteItem = async () => {
    const { type, id, name } = deleteDialog;
    setActionLoading(id);
    try {
      let res: any;
      if (type === "listing") res = await apiService.adminDeleteListing(id);
      else if (type === "user") res = await apiService.adminDeleteUser(id);
      else if (type === "admin") res = await apiService.adminDeleteAdmin(id);

      if (res?.success) {
        if (type === "listing") setListings(prev => prev.filter(l => l._id !== id));
        if (type === "user") setUsers(prev => prev.filter(u => u._id !== id));
        if (type === "admin") setAdmins(prev => prev.filter(a => a.id !== id));
        toast({ title: "Deleted", description: `${name} has been deleted.` });
      } else {
        toast({ title: "Error", description: res?.message || "Failed to delete", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
    setActionLoading(null);
    setDeleteDialog({ open: false, type: "", id: "", name: "" });
  };

  const handleToggleAdminStatus = async (id: string, currentStatus: boolean) => {
    const res = await apiService.adminToggleAdminStatus(id, !currentStatus);
    if (res.success) {
      setAdmins(prev => prev.map(a => a.id === id ? { ...a, isActive: !currentStatus } : a));
      toast({ title: "Success", description: `Admin ${!currentStatus ? "activated" : "deactivated"}` });
    } else {
      toast({ title: "Error", description: res.message, variant: "destructive" });
    }
  };

  const handleCreateAdmin = async () => {
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }
    const res = await apiService.adminCreateAdmin(newAdmin);
    if (res.success) {
      toast({ title: "Success", description: "Admin created successfully" });
      setCreateAdminDialog(false);
      setNewAdmin({ name: "", email: "", password: "", phone: "", role: "admin" });
      fetchAll();
    } else {
      toast({ title: "Error", description: res.message || "Failed to create admin", variant: "destructive" });
    }
  };

  const formatPrice = (amount: number, unit: string) => {
    if (!amount) return "N/A";
    if (unit === "crore") return `₹${amount} Cr`;
    if (unit === "lakh") return `₹${amount} L`;
    return `₹${amount.toLocaleString()}`;
  };

  const formatDate = (date: string) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": case "verified": return "bg-emerald-100 text-emerald-700";
      case "pending": case "pending_review": case "under_review": return "bg-amber-100 text-amber-700";
      case "sold": case "closed": case "converted": return "bg-blue-100 text-blue-700";
      case "rejected": case "banned": case "inactive": case "suspended": return "bg-red-100 text-red-700";
      case "new": return "bg-primary/10 text-primary";
      case "contacted": case "in_progress": return "bg-purple-100 text-purple-700";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "listings", label: "Listings", icon: Building2, badge: stats.listings?.pending },
    { id: "users", label: "Users", icon: Users },
    { id: "agents", label: "Agents", icon: Briefcase },
    { id: "admins", label: "Admins", icon: UserCheck },
    { id: "inquiries", label: "Inquiries", icon: MessageSquare, badge: stats.inquiries?.pending },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const filteredListings = listings.filter(l => {
    const loc = [l.location?.village, l.location?.taluka, l.location?.district].filter(Boolean).join(" ");
    const matchesSearch = !searchQuery ||
      loc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.listingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" ||
      l.status === statusFilter ||
      l.verification?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-slate-900 text-white z-50 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-6">
          <Link to="/" className="flex items-center gap-3 mb-8">
            <img src={logo} alt="Shreeji Property" className="h-10 w-auto" />
            <div>
              <h1 className="font-bold text-lg">Shreeji</h1>
              <p className="text-xs text-white/60">Super Admin</p>
            </div>
          </Link>
          <nav className="space-y-1">
            {sidebarItems.map(item => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? "bg-primary text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.badge && item.badge > 0 && <Badge className="bg-red-500 text-white text-xs">{item.badge}</Badge>}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">{admin?.name || "Super Admin"}</p>
              <p className="text-xs text-white/60">{admin?.email || ""}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10" onClick={handleLogout}>
            <LogOut className="h-5 w-5 mr-3" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 bg-white border-b z-30 shadow-sm">
          <div className="flex items-center justify-between px-4 md:px-6 h-16">
            <div className="flex items-center gap-4">
              <button className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold capitalize">{activeTab}</h1>
                <p className="text-sm text-muted-foreground hidden sm:block">Manage your platform</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={fetchAll} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} /> Refresh
              </Button>
              <button className="relative p-2 rounded-lg hover:bg-muted">
                <Bell className="h-5 w-5" />
                {stats.inquiries?.pending > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6">
          {isLoading && activeTab === "dashboard" && (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {/* ── DASHBOARD ── */}
          {!isLoading && activeTab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Listings", value: stats.listings?.total || 0, sub: `${stats.listings?.active || 0} active`, icon: Building2, color: "blue" },
                  { label: "Total Users", value: stats.users?.total || 0, sub: "registered", icon: Users, color: "emerald" },
                  { label: "Agents", value: stats.agents?.total || 0, sub: "registered", icon: Briefcase, color: "amber" },
                  { label: "Inquiries", value: stats.inquiries?.total || 0, sub: `${stats.inquiries?.pending || 0} pending`, icon: MessageSquare, color: "purple" },
                ].map(({ label, value, sub, icon: Icon, color }) => (
                  <Card key={label}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">{label}</p>
                          <p className="text-3xl font-bold">{value}</p>
                          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
                        </div>
                        <div className={`w-12 h-12 bg-${color}-100 rounded-xl flex items-center justify-center`}>
                          <Icon className={`h-6 w-6 text-${color}-600`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pending Verifications */}
              {listings.filter(l => l.verification?.status === "under_review" || l.status === "pending_review").length > 0 && (
                <Card className="border-amber-200 bg-amber-50/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2 text-amber-700">
                      <AlertCircle className="h-5 w-5" />
                      Pending Verifications ({listings.filter(l => l.status === "pending_review").length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {listings.filter(l => l.status === "pending_review").slice(0, 3).map(listing => (
                        <div key={listing._id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <div className="flex items-center gap-3">
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{listing.listingId} — {listing.propertyType}</p>
                              <p className="text-sm text-muted-foreground">
                                {[listing.location?.taluka, listing.location?.district].filter(Boolean).join(", ")}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" disabled={actionLoading === listing._id} onClick={() => handleVerifyListing(listing._id)}>
                              <CheckCircle2 className="h-4 w-4 mr-1" /> Verify
                            </Button>
                            <Button size="sm" variant="outline" disabled={actionLoading === listing._id} onClick={() => handleRejectListing(listing._id)}>
                              <XCircle className="h-4 w-4 mr-1" /> Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Recent Activity */}
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle className="text-lg">Recent Listings</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(stats.recentListings || []).slice(0, 5).map((listing: any) => (
                        <div key={listing._id} className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{listing.listingId} — {listing.propertyType}</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {[listing.location?.taluka, listing.location?.district].filter(Boolean).join(", ") || "N/A"}
                            </p>
                          </div>
                          <Badge className={getStatusColor(listing.status)}>{listing.status}</Badge>
                        </div>
                      ))}
                      {(stats.recentListings || []).length === 0 && <p className="text-center text-muted-foreground py-4">No listings yet</p>}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-lg">Recent Inquiries</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {(stats.recentInquiries || []).slice(0, 5).map((inquiry: any) => (
                        <div key={inquiry._id} className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                            <MessageSquare className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{inquiry.name}</p>
                            <p className="text-sm text-muted-foreground">{inquiry.phone}</p>
                          </div>
                          <Badge className={getStatusColor(inquiry.status)}>{inquiry.status}</Badge>
                        </div>
                      ))}
                      {(stats.recentInquiries || []).length === 0 && <p className="text-center text-muted-foreground py-4">No inquiries yet</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* ── LISTINGS ── */}
          {activeTab === "listings" && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search by ID, location, contact..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {["all", "active", "pending_review", "rejected", "sold"].map(s => (
                        <Button key={s} size="sm" variant={statusFilter === s ? "default" : "outline"} onClick={() => setStatusFilter(s)} className="capitalize">
                          {s.replace("_", " ")}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Listing ID</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Verification</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredListings.map(listing => (
                        <TableRow key={listing._id}>
                          <TableCell className="font-mono text-sm">{listing.listingId}</TableCell>
                          <TableCell><Badge variant="outline">{listing.propertyType}</Badge></TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1 text-sm">
                              <MapPin className="h-3 w-3 text-muted-foreground" />
                              {[listing.location?.taluka, listing.location?.district].filter(Boolean).join(", ") || "N/A"}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium">
                            {listing.pricing ? formatPrice(listing.pricing.amount, listing.pricing.unit) : "N/A"}
                          </TableCell>
                          <TableCell><Badge className={getStatusColor(listing.status)}>{listing.status}</Badge></TableCell>
                          <TableCell><Badge className={getStatusColor(listing.verification?.status || "")} variant="outline">{listing.verification?.status || "N/A"}</Badge></TableCell>
                          <TableCell className="text-sm text-muted-foreground">{formatDate(listing.createdAt)}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {(listing.status === "pending_review" || listing.verification?.status === "under_review") && (
                                  <>
                                    <DropdownMenuItem onClick={() => handleVerifyListing(listing._id)}>
                                      <CheckCircle2 className="h-4 w-4 mr-2" /> Verify
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleRejectListing(listing._id)}>
                                      <XCircle className="h-4 w-4 mr-2" /> Reject
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                  </>
                                )}
                                <DropdownMenuItem onClick={() => handleFeatureListing(listing._id, !listing.featured?.isFeatured)}>
                                  <Star className="h-4 w-4 mr-2" />
                                  {listing.featured?.isFeatured ? "Unfeature" : "Feature"}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-red-600" onClick={() => setDeleteDialog({ open: true, type: "listing", id: listing._id, name: listing.listingId })}>
                                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredListings.length === 0 && (
                        <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No listings found</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── USERS ── */}
          {activeTab === "users" && (
            <Card>
              <CardHeader><CardTitle>Registered Users ({users.length})</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(user => (
                      <TableRow key={user._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Users className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{`${user.firstName || ""} ${user.lastName || ""}`.trim() || "N/A"}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>+91 {user.phone}</TableCell>
                        <TableCell>{formatDate(user.createdAt)}</TableCell>
                        <TableCell>
                          <Badge className={user.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleToggleUserStatus(user._id)}>
                                <Ban className="h-4 w-4 mr-2" /> {user.isActive ? "Deactivate" : "Activate"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-red-600" onClick={() => setDeleteDialog({ open: true, type: "user", id: user._id, name: `${user.firstName} ${user.lastName}` })}>
                                <Trash2 className="h-4 w-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {users.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No users found</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* ── AGENTS ── */}
          {activeTab === "agents" && (
            <Card>
              <CardHeader><CardTitle>Registered Agents ({agents.length})</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.map(agent => (
                      <TableRow key={agent._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                              <Briefcase className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                              <p className="font-medium">{`${agent.firstName || ""} ${agent.lastName || ""}`.trim()}</p>
                              <p className="text-sm text-muted-foreground">{agent.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{agent.businessName || "—"}</TableCell>
                        <TableCell>+91 {agent.phone}</TableCell>
                        <TableCell>{formatDate(agent.createdAt)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(agent.verification?.status || "pending")}>
                            {agent.verification?.status || "pending"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {agent.verification?.status !== "verified" && (
                                <DropdownMenuItem onClick={() => handleVerifyAgent(agent._id)}>
                                  <CheckCircle2 className="h-4 w-4 mr-2" /> Verify Agent
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleToggleAgentStatus(agent._id)}>
                                <Ban className="h-4 w-4 mr-2" /> {agent.isActive ? "Suspend" : "Activate"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {agents.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No agents found</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* ── INQUIRIES ── */}
          {activeTab === "inquiries" && (
            <Card>
              <CardHeader><CardTitle>All Inquiries ({inquiries.length})</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Listing</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inquiries.map(inquiry => (
                      <TableRow key={inquiry._id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{inquiry.name}</p>
                            <p className="text-sm text-muted-foreground">+91 {inquiry.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{inquiry.listingId || inquiry.listing?.listingId || "—"}</TableCell>
                        <TableCell><Badge variant="outline">{inquiry.inquiryType || "general"}</Badge></TableCell>
                        <TableCell className="text-sm">{formatDate(inquiry.createdAt)}</TableCell>
                        <TableCell><Badge className={getStatusColor(inquiry.status)}>{inquiry.status}</Badge></TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {["new", "contacted", "in_progress", "converted", "not_interested"].map(s => (
                                <DropdownMenuItem key={s} onClick={() => handleUpdateInquiryStatus(inquiry._id, s)} className="capitalize">
                                  Mark as {s.replace("_", " ")}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {inquiries.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No inquiries found</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* ── ADMINS ── */}
          {activeTab === "admins" && (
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
                            <Badge variant={adminItem.role === "super_admin" ? "default" : "outline"}>{adminItem.role}</Badge>
                          </TableCell>
                          <TableCell>{adminItem.phone || "—"}</TableCell>
                          <TableCell>{formatDate(adminItem.createdAt)}</TableCell>
                          <TableCell>{adminItem.lastLogin ? formatDate(adminItem.lastLogin) : "Never"}</TableCell>
                          <TableCell>
                            <Badge className={adminItem.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}>
                              {adminItem.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleToggleAdminStatus(adminItem.id, adminItem.isActive)}>
                                  <Ban className="h-4 w-4 mr-2" /> {adminItem.isActive ? "Deactivate" : "Activate"}
                                </DropdownMenuItem>
                                {adminItem.role !== "super_admin" && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-red-600" onClick={() => setDeleteDialog({ open: true, type: "admin", id: adminItem.id, name: adminItem.name })}>
                                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {admins.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No admins found</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── ANALYTICS ── */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card><CardHeader><CardTitle>Listings by Type</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {Object.entries(stats.listings?.byType || {}).map(([type, count]: any) => (
                        <div key={type} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <span className="capitalize font-medium">{type}</span>
                          <Badge>{count}</Badge>
                        </div>
                      ))}
                      {Object.keys(stats.listings?.byType || {}).length === 0 && (
                        <p className="text-center text-muted-foreground py-4">No data available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
                <Card><CardHeader><CardTitle>Inquiries by Status</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {["new", "contacted", "in_progress", "converted", "not_interested"].map(s => {
                        const cnt = inquiries.filter(i => i.status === s).length;
                        return (
                          <div key={s} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <span className="capitalize font-medium">{s.replace("_", " ")}</span>
                            <Badge className={getStatusColor(s)}>{cnt}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card><CardHeader><CardTitle>Platform Summary</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Total Listings", value: stats.listings?.total || 0, color: "text-blue-600" },
                      { label: "Active Listings", value: stats.listings?.active || 0, color: "text-emerald-600" },
                      { label: "Pending Review", value: stats.listings?.pending || 0, color: "text-amber-600" },
                      { label: "Total Inquiries", value: stats.inquiries?.total || 0, color: "text-purple-600" },
                      { label: "Today Listings", value: stats.listings?.today || 0, color: "text-blue-600" },
                      { label: "This Month", value: stats.listings?.thisMonth || 0, color: "text-emerald-600" },
                      { label: "Total Users", value: stats.users?.total || 0, color: "text-indigo-600" },
                      { label: "Total Agents", value: stats.agents?.total || 0, color: "text-amber-600" },
                    ].map(({ label, value, color }) => (
                      <div key={label} className="text-center p-4 bg-muted/50 rounded-xl">
                        <p className={`text-3xl font-bold ${color}`}>{value}</p>
                        <p className="text-sm text-muted-foreground mt-1">{label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {activeTab === "settings" && (
            <div className="max-w-2xl space-y-6">
              <Card>
                <CardHeader><CardTitle>Admin Profile</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Name</label>
                    <Input defaultValue={admin?.name || ""} disabled />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Email</label>
                    <Input defaultValue={admin?.email || ""} disabled />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Role</label>
                    <Input defaultValue={admin?.role || ""} disabled />
                  </div>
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
            <DialogDescription>Create a new admin account with appropriate permissions.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="admin-name">Name *</Label>
              <Input id="admin-name" value={newAdmin.name} onChange={e => setNewAdmin({ ...newAdmin, name: e.target.value })} placeholder="Admin name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email *</Label>
              <Input id="admin-email" type="email" value={newAdmin.email} onChange={e => setNewAdmin({ ...newAdmin, email: e.target.value })} placeholder="admin@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password *</Label>
              <Input id="admin-password" type="password" value={newAdmin.password} onChange={e => setNewAdmin({ ...newAdmin, password: e.target.value })} placeholder="Minimum 8 characters" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-phone">Phone</Label>
              <Input id="admin-phone" type="tel" value={newAdmin.phone} onChange={e => setNewAdmin({ ...newAdmin, phone: e.target.value })} placeholder="Phone number (optional)" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-role">Role</Label>
              <select id="admin-role" value={newAdmin.role} onChange={e => setNewAdmin({ ...newAdmin, role: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
                <option value="admin">Admin</option>
                <option value="moderator">Moderator</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCreateAdminDialog(false); setNewAdmin({ name: "", email: "", password: "", phone: "", role: "admin" }); }}>Cancel</Button>
            <Button onClick={handleCreateAdmin}>Create Admin</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={open => setDeleteDialog({ ...deleteDialog, open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>Are you sure you want to delete "{deleteDialog.name}"? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog({ open: false, type: "", id: "", name: "" })}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteItem} disabled={!!actionLoading}>
              {actionLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuperAdmin;
