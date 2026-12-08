import logoSvg from "../assets/logo.svg";
import logoutSvg from "../assets/logout.svg";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router";

export function Header() {
  const auth = useAuth();

  return (
    <header className="w-full flex justify-between">
      <img src={logoSvg} alt="Logo" className="my-8" />

      <div className="flex items-center gap-3">
        <Link
          to="/profile"
          className="text-sm font-semibold text-gray-200 hover:text-green-100 focus-visible:outline-2 focus-visible:outline-green-100"
        >
          Olá, {auth.session?.user.name}
        </Link>

        <img
          src={logoutSvg}
          alt="Ícone de sair"
          className="my-8 cursor-pointer hover:opacity-75 transition ease-linear"
          onClick={() => auth.remove()}
        />
      </div>
    </header>
  );
}
