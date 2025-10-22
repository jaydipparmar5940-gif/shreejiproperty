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
      const isLocalDev = host.includes("localhost") || host.includes("127.0.0.1");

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
