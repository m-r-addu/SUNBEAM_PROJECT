import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AppController() {

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const checkUserRole = async () => {

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {

        const response = await fetch(
          "http://localhost:4444/api/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        const role = data.user.role;

        if (role === "admin") {

          navigate("/app/admin/dashboard", {
            replace: true
          });

        } else if (role === "staff") {

          navigate("/app/staff/dashboard", {
            replace: true
          });

        } else {

          localStorage.removeItem("token");

          navigate("/login", {
            replace: true
          });

        }

      } catch (error) {

        console.error("Profile error:", error);

      } finally {

        setLoading(false);

      }

    };

    checkUserRole();

  }, [navigate]);

  return (
    <div className="app-loading">
      {loading
        ? "Loading application..."
        : "Unable to connect to server"}
    </div>
  );
}