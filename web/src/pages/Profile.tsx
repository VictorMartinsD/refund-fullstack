import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "../services/api";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { useAuth } from "../hooks/useAuth";
import { displayNameSchema } from "../utils/validation";

type Feedback = {
  type: "success" | "error";
  message: string;
};

export function Profile() {
  const auth = useAuth();
  const currentName = auth.session?.user.name ?? "";
  const [name, setName] = useState(currentName);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const parsedName = displayNameSchema.safeParse(name);
  const canSave =
    parsedName.success &&
    parsedName.data !== currentName &&
    !isLoading;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!parsedName.success) {
      setFeedback({ type: "error", message: parsedName.error.issues[0].message });
      return;
    }

    if (parsedName.data === currentName) {
      setFeedback({
        type: "error",
        message: "Informe um nome diferente do nome atual.",
      });
      return;
    }

    setIsLoading(true);
    setFeedback(null);

    try {
      const { data } = await api.patch<{ name: string }>("/users/me", {
        name: parsedName.data,
      });

      auth.updateUserName(data.name);
      setName(data.name);
      setFeedback({
        type: "success",
        message: "Nome de exibição atualizado com sucesso.",
      });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.message ??
            "Não foi possível atualizar seu nome. Verifique sua conexão e tente novamente."
          : "Não foi possível atualizar seu nome. Tente novamente.";

      setFeedback({ type: "error", message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl pb-12 text-gray-100">
      <div className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-green-100">
          Minha conta
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Editar perfil
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-gray-200 sm:text-base">
          Gerencie as informações que aparecem na sua conta.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-300 bg-gray-500 shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-300 px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100/10 text-green-100">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Informações do usuário</h2>
            <p className="mt-1 text-sm leading-5 text-gray-200">
              Altere o nome de exibição da sua conta.
            </p>
          </div>
        </div>

        <form
          onSubmit={onSubmit}
          noValidate
          className="flex flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8"
        >
          <div>
            <Input
              required
              legend="Nome de exibição"
              value={name}
              autoComplete="name"
              aria-describedby="profile-name-help"
              aria-invalid={!parsedName.success && name.length > 0}
              onChange={(event) => {
                setName(event.currentTarget.value);
                setFeedback(null);
              }}
            />
            <p
              id="profile-name-help"
              className={`mt-2 text-xs leading-5 sm:text-sm ${
                !parsedName.success && name.length > 0
                  ? "text-red-700"
                  : "text-gray-200"
              }`}
            >
              {!parsedName.success && name.length > 0
                ? parsedName.error.issues[0].message
                : `Nome atual: ${currentName}. O novo nome deve ter pelo menos 3 caracteres.`}
            </p>
          </div>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={`rounded-lg px-4 py-3 text-sm ${
                feedback.type === "success"
                  ? "bg-green-100/10 text-green-100"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {feedback.message}
            </p>
          )}

          <div className="flex justify-end border-t border-gray-300 pt-5">
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={!canSave}
              className="w-full px-6 sm:w-auto"
            >
              {isLoading ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
