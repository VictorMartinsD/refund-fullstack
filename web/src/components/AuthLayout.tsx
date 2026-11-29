import { Outlet } from "react-router";
import logoSvg from "../assets/logo.svg";
import { Footer } from "./Footer";

export function AuthLayout() {
  return (
    <div className="w-screen min-h-screen bg-gray-400 flex flex-col items-center text-gray-100 p-8">
      <div className="flex-1 w-full flex justify-center items-center">
        <main className="bg-gray-500 p-8 rounded-md flex items-center flex-col w-full md:max-w-115.5">
          <img src={logoSvg} alt="Logo" className="my-8" />

          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}
