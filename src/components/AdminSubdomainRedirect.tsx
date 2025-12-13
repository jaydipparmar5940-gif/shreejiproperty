import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AdminSubdomainRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      const host = window.location.host; // e.g., admin.example.com or localhost:5173
      const protocol = window.location.protocol;
      const isAdminSubdomain = host.split(".")[0].toLowerCase() === "admin";
      
      // Get frontend URL from environment or use current origin
      const frontendUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
      
      // Determine if we're in local development based on FRONTEND_URL
      let isLocalDev = false;
      try {
        const frontendHost = new URL(frontendUrl).host;
        isLocalDev = frontendHost.includes("localhost") || 
                     frontendHost.includes("127.0.0.1") ||
                     frontendUrl.includes("localhost") ||
                     frontendUrl.includes("127.0.0.1");
      } catch {
        // If URL parsing fails, check current host
        isLocalDev = host.includes("localhost") || host.includes("127.0.0.1");
      }

      // Skip redirect logic in local development
      if (isLocalDev) {
        return;
      }

      // If someone visits /admin on the root domain in production, send them to the admin subdomain
      if (!isLocalDev && !isAdminSubdomain && location.pathname.startsWith("/admin")) {
        const adminUrl = `${protocol}//admin.shreejiproperty.com${location.pathname}${location.search}${location.hash}`;
        window.location.replace(adminUrl);
        return;
      }

      // If on the admin subdomain but not on /admin routes, route into /admin
      if (isAdminSubdomain && !location.pathname.startsWith("/admin")) {
        navigate("/admin", { replace: true });
      }
    } catch (_) {
      // no-op if window not available
    }
  }, [location.pathname, navigate]);

  return null;
};

export default AdminSubdomainRedirect;
