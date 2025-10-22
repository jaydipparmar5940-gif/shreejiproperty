import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AdminSubdomainRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      const host = window.location.host; // e.g., admin.example.com or localhost:5173
      const isAdminSubdomain = host.split(".")[0].toLowerCase() === "admin";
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
