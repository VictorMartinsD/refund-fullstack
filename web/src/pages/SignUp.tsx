import { useState } from "react";
import { Input } from "../components/Input";
import { z, ZodError } from "zod";
import { AxiosError } from "axios";
import { Link, useNavigate } from "react-router";
import { api } from "../services/api";
import { Button } from "../components/Button";
import { useAuth } from "../hooks/useAuth";

const signupSchema = z
  .object({
    name: z.string().trim().min(1, { message: "Informe o nome" }),
    email: z.email({ message: "E-mail inválido" }),
    password: z
      .string()
      .min(6, { message: "A senha deve ter pelo menos 6 caracteres" }),
    passwordConfirm: z.string({ message: "Confirme a senha" }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "As senhas não são iguais",
    path: ["passwordConfirm"],
  });

export function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const auth = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setIsLoading(true);

      const data = signupSchema.parse({
        name,
        email,
        password,
        passwordConfirm,
      });

      const normalizedEmail = data.email.trim().toLowerCase();

      await api.post("/users", {
        name: data.name,
        email: normalizedEmail,
        password: data.password,
      });

      const response = await api.post("/sessions", {
        email: normalizedEmail,
        password: data.password,
      });

      auth.save(response.data);
      navigate("/", { replace: true });
    } catch (error) {
      console.log(error);

      if (error instanceof ZodError) {
        return alert(error.issues[0].message);
      }

      if (error instanceof AxiosError) {
        return alert(error.response?.data?.message ?? error.message);
      }

      alert("Não foi possível cadastrar!");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="w-full flex flex-col gap-4">
      <Input
        required
        legend="Name"
        placeholder="Seu nome"
        onChange={(e) => setName(e.target.value)}
      />

      <Input
        required
        legend="E-mail"
        type="email"
        placeholder="seu@email.com"
        onChange={(e) => setEmail(e.target.value)}
      />

      <Input
        required
        legend="Senha"
        type="password"
        placeholder="Digite sua senha"
        onChange={(e) => setPassword(e.target.value)}
      />

      <Input
        required
        legend="Confirmação da senha"
        type="password"
        placeholder="Digite sua senha"
        onChange={(e) => setPasswordConfirm(e.target.value)}
      />

      <Button type="submit" isLoading={isLoading}>
        Cadastrar
      </Button>

      <Link
        to="/"
        className="text-sm font-semibold text-gray-100 m-10 mb-4 text-center hover:text-green-800 transition ease-linear"
      >
        Já tenho uma conta
      </Link>
    </form>
  );
}
