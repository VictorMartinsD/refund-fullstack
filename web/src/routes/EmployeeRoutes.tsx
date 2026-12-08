import { Route, Routes } from "react-router";
import { Refund } from "../pages/Refund";
import { NotFound } from "../pages/NotFound";
import { Confirm } from "../pages/Confirm";
import { AppLayout } from "../components/App.Layout";
import { Profile } from "../pages/Profile";

export function EmployeeRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route path="/" element={<Refund />} />
        <Route path="/confirm" element={<Confirm />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
