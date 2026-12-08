import { useState } from "react";
import { Input } from "../components/Input";
import { z, ZodError } from "zod";
import { AxiosError } from "axios";
import { Link, useNavigate } from "react-router";
import { api } from "../services/api";
import { Button } from "../components/Button";
import { useAuth } from "../hooks/useAuth";
import { PasswordVisibilityIcon } from "../components/PasswordVisibilityIcon";
import {
  displayNameSchema,
  getPasswordCriteriaStatus,
  noPasswordCriterionErrors,
  passwordCriterionIds,
  type PasswordCriteriaStatus,
} from "../utils/validation";

const signupSchema = z
  .object({
    name: displayNameSchema,
    email: z.email({ message: "E-mail inválido" }),
    password: z
      .string()
      .min(8, { message: "A senha deve ter pelo menos 8 caracteres" }),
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
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isPasswordConfirmVisible, setIsPasswordConfirmVisible] =
    useState(false);
  const [criterionErrors, setCriterionErrors] =
    useState<PasswordCriteriaStatus>(noPasswordCriterionErrors);
  const [isLoading, setIsLoading] = useState(false);

  const criteriaStatus = getPasswordCriteriaStatus(password, passwordConfirm);

  const auth = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    setCriterionErrors(
      Object.fromEntries(
        passwordCriterionIds.map((criterionId) => [
          criterionId,
          !criteriaStatus[criterionId],
        ]),
      ) as PasswordCriteriaStatus,
    );

    if (
      passwordCriterionIds.some(
        (criterionId) => !criteriaStatus[criterionId],
      )
    ) {
      return;
    }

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

  function updatePassword(value: string, isConfirmation = false) {
    if (isConfirmation) {
      setPasswordConfirm(value);
    } else {
      setPassword(value);
    }

    const updatedStatus = getPasswordCriteriaStatus(
      isConfirmation ? password : value,
      isConfirmation ? value : passwordConfirm,
    );

    setCriterionErrors(
      (currentErrors) =>
        Object.fromEntries(
          passwordCriterionIds.map((criterionId) => [
            criterionId,
            currentErrors[criterionId] && !updatedStatus[criterionId],
          ]),
        ) as PasswordCriteriaStatus,
    );
  }

  const criteria = [
    {
      id: "minLength",
      content: (
        <>
          A senha deve ter no mínimo <strong>8 caracteres</strong>
        </>
      ),
    },
    {
      id: "lowercase",
      content: (
        <>
          Utilize pelo menos <strong>uma letra minúscula</strong>
        </>
      ),
    },
    {
      id: "uppercase",
      content: (
        <>
          Utilize pelo menos <strong>uma letra MAIÚSCULA</strong>
        </>
      ),
    },
    {
      id: "number",
      content: (
        <>
          Utilize pelo menos <strong>um número</strong>
        </>
      ),
    },
    {
      id: "special",
      content: (
        <>
          Utilize pelo menos{" "}
          <strong>um caractere especial como (#$ %&*@)</strong>
        </>
      ),
    },
    {
      id: "match",
      content: <strong>As senhas são iguais</strong>,
    },
  ] as const;

  return (
    <form onSubmit={onSubmit} noValidate className="w-full flex flex-col gap-4">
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
        type={isPasswordVisible ? "text" : "password"}
        placeholder="Digite sua senha"
        onChange={(e) => updatePassword(e.target.value)}
        rightElement={
          <button
            type="button"
            aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={isPasswordVisible}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            className="text-gray-300 hover:text-green-100 focus-visible:ring-2 focus-visible:ring-green-100"
          >
            <PasswordVisibilityIcon visible={isPasswordVisible} />
          </button>
        }
      />

      <Input
        required
        legend="Confirmação da senha"
        type={isPasswordConfirmVisible ? "text" : "password"}
        placeholder="Digite sua senha"
        onChange={(e) => updatePassword(e.target.value, true)}
        rightElement={
          <button
            type="button"
            aria-label={
              isPasswordConfirmVisible
                ? "Ocultar confirmação da senha"
                : "Mostrar confirmação da senha"
            }
            aria-pressed={isPasswordConfirmVisible}
            onClick={() => setIsPasswordConfirmVisible((visible) => !visible)}
            className="text-gray-300 hover:text-green-100 focus-visible:ring-2 focus-visible:ring-green-100"
          >
            <PasswordVisibilityIcon visible={isPasswordConfirmVisible} />
          </button>
        }
      />

      <ul className="flex flex-col gap-2 text-sm" aria-live="polite">
        {criteria.map((criterion) => {
          const isValid = criteriaStatus[criterion.id];
          const color = isValid
            ? "#1f8459"
            : criterionErrors[criterion.id]
              ? "#dc2626"
              : "#808080";

          return (
            <li
              key={criterion.id}
              className="flex items-start gap-3"
              style={{ color }}
            >
              <span aria-hidden="true" className="shrink-0 text-lg leading-5">
                ✓
              </span>
              <span>{criterion.content}</span>
            </li>
          );
        })}
      </ul>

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
