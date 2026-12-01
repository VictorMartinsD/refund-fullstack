import { useEffect, useState } from "react";
import { BrowserRouter } from "react-router";
import { Loading } from "../components/Loading";
import { useAuth } from "../hooks/useAuth";
import { AuthRoutes } from "./auth-routes";
import { ManagerRoutes } from "./ManagerRoutes";
import { EmployeeRoutes } from "./EmployeeRoutes";

const LOADING_DELAY = 1000;

export function Routes() {
  const { session, isLoading } = useAuth();
  const [showLoading, setShowLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return;

    const timeoutId = window.setTimeout(
      () => setShowLoading(true),
      LOADING_DELAY,
    );

    return () => window.clearTimeout(timeoutId);
  }, [isLoading]);

  function Route() {
    switch (session?.user.role) {
      case "employee":
        return <EmployeeRoutes />;
      case "manager":
        return <ManagerRoutes />;
      default:
        return <AuthRoutes />;
    }
  }

  return (
    <BrowserRouter>
      {isLoading && showLoading ? <Loading /> : <Route />}
    </BrowserRouter>
  );
}
