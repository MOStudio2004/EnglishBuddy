import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

function ProtectedRoute() {
  const [status, setStatus] = useState("loading");
const [user, setUser] = useState(null);
  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            credentials: "include"
          }
        );

if (!response.ok) {
  setStatus("unauthorized");
  return;
}

const data = await response.json();

if (!data.user) {
  setStatus("unauthorized");
  return;
}
setUser(data.user);
setStatus("authenticated");
      } catch  {
        setStatus("unauthorized");
      }
    }

    checkAuth();
  }, []);

  if (status === "loading") {
    return <p>Checking authentication...</p>;
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet context={{ user }} />;
}

export default ProtectedRoute;