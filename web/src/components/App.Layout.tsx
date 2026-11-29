import { Outlet } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function AppLayout() {
  return (
    <div className="w-screen min-h-screen bg-gray-400 flex flex-col items-center text-gray-100">
      <main className="p-3 w-full md:w-auto flex-1">
        <Header />
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
