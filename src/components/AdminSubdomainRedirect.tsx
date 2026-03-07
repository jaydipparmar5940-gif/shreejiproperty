import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AdminSubdomainRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      const host = window.location.host;
      const protocol = window.location.protocol;
      const subdomain = host.split(".")[0].toLowerCase();
      
      // Handle admin subdomain redirect
      if (subdomain === "admin") {
        const mainDomain = host.replace(/^admin\./, ''); // Remove 'admin.' prefix
        const path = location.pathname.startsWith("/admin") 
          ? location.pathname 
          : `/admin${location.pathname}`;
        const newUrl = `${protocol}//${mainDomain}${path}${location.search}${location.hash}`;
        window.location.replace(newUrl);
        return;
      }
      
      // Handle super-admin subdomain redirect
      if (subdomain === "super-admin" || subdomain === "superadmin") {
        const mainDomain = host.replace(/^(super-admin|superadmin)\./, ''); // Remove subdomain prefix
        const path = location.pathname.startsWith("/super-admin") 
          ? location.pathname 
          : `/super-admin${location.pathname}`;
        const newUrl = `${protocol}//${mainDomain}${path}${location.search}${location.hash}`;
        window.location.replace(newUrl);
        return;
      }
    } catch (_) {
      // no-op if window not available
    }
  }, [location.pathname, navigate]);

  return null;
};

export default AdminSubdomainRedirect;
