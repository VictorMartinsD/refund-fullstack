import { useEffect, useRef, useState } from "react";
import { AxiosError } from "axios";
import { z } from "zod";
import { api } from "../services/api";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { PasswordVisibilityIcon } from "../components/PasswordVisibilityIcon";
import { useAuth } from "../hooks/useAuth";
import {
  displayNameSchema,
  getPasswordCriteriaStatus,
  noPasswordCriterionErrors,
  passwordCriterionIds,
  type PasswordCriteriaStatus,
} from "../utils/validation";

type Feedback = {
  type: "success" | "error";
  message: string;
};

type EmailAvailability =
  | { email: string; status: "available" }
  | { email: string; status: "unavailable"; message: string }
  | { email: string; status: "error"; message: string };

export function Profile() {
  const auth = useAuth();
  const currentName = auth.session?.user.name ?? "";
  const currentEmail = auth.session?.user.email ?? "";
  const [name, setName] = useState(currentName);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [isCurrentPasswordVisible, setIsCurrentPasswordVisible] =
    useState(false);
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false);
  const [isNewPasswordConfirmVisible, setIsNewPasswordConfirmVisible] =
    useState(false);
  const [passwordCriterionErrors, setPasswordCriterionErrors] =
    useState<PasswordCriteriaStatus>(noPasswordCriterionErrors);
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback | null>(
    null,
  );
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const passwordSubmissionInProgress = useRef(false);
  const [newEmail, setNewEmail] = useState("");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [emailFeedback, setEmailFeedback] = useState<Feedback | null>(null);
  const [emailAvailability, setEmailAvailability] =
    useState<EmailAvailability | null>(null);
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const [isRequestingEmailCode, setIsRequestingEmailCode] = useState(false);
  const [isConfirmingEmail, setIsConfirmingEmail] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [resendInSeconds, setResendInSeconds] = useState(0);
  const emailRequestInProgress = useRef(false);
  const emailConfirmInProgress = useRef(false);

  const parsedName = displayNameSchema.safeParse(name);
  const canSave =
    parsedName.success &&
    parsedName.data !== currentName &&
    !isLoading;
  const passwordCriteriaStatus = getPasswordCriteriaStatus(
    newPassword,
    newPasswordConfirm,
  );
  const canChangePassword =
    currentPassword.length > 0 &&
    passwordCriterionIds.every(
      (criterionId) => passwordCriteriaStatus[criterionId],
    ) &&
    !isChangingPassword;
  const emailSchema = z
    .string()
    .trim()
    .email("E-mail inválido")
    .transform((email) => email.toLowerCase());
  const parsedNewEmail = emailSchema.safeParse(newEmail);
  const isCurrentEmail =
    parsedNewEmail.success &&
    parsedNewEmail.data === currentEmail.trim().toLowerCase();
  const matchingEmailAvailability =
    parsedNewEmail.success &&
    emailAvailability?.email === parsedNewEmail.data
      ? emailAvailability
      : null;
  const canRequestEmailCode =
    parsedNewEmail.success &&
    !isCurrentEmail &&
    matchingEmailAvailability?.status === "available" &&
    !isRequestingEmailCode &&
    resendInSeconds === 0;

  useEffect(() => {
    if (resendInSeconds <= 0) return;

    const timer = window.setTimeout(() => {
      setResendInSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [resendInSeconds]);

  useEffect(() => {
    if (!parsedNewEmail.success || isCurrentEmail) {
      return;
    }

    const controller = new AbortController();
    let isCurrentRequest = true;

    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get<{
          available: boolean;
          reason?: string;
        }>("/users/me/email/availability", {
          params: { email: parsedNewEmail.data },
          signal: controller.signal,
        });

        if (!isCurrentRequest) return;

        setEmailAvailability(
          data.available
            ? { email: parsedNewEmail.data, status: "available" }
            : {
                email: parsedNewEmail.data,
                status: "unavailable",
                message: data.reason ?? "Este e-mail não está disponível.",
              },
        );
      } catch (error) {
        if (!isCurrentRequest || controller.signal.aborted) return;

        setEmailAvailability({
          email: parsedNewEmail.data,
          status: "error",
          message:
            error instanceof AxiosError
              ? error.response?.data?.message ??
                "Não foi possível verificar a disponibilidade do e-mail."
              : "Não foi possível verificar a disponibilidade do e-mail.",
        });
      }
    }, 400);

    return () => {
      isCurrentRequest = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [
    newEmail,
    parsedNewEmail.success,
    parsedNewEmail.data,
    isCurrentEmail,
    availabilityRetry,
  ]);

  const passwordCriteria = [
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

  function updateNewPassword(value: string, isConfirmation = false) {
    const updatedPassword = isConfirmation ? newPassword : value;
    const updatedConfirmation = isConfirmation ? value : newPasswordConfirm;

    if (isConfirmation) {
      setNewPasswordConfirm(value);
    } else {
      setNewPassword(value);
    }

    const updatedStatus = getPasswordCriteriaStatus(
      updatedPassword,
      updatedConfirmation,
    );

    setPasswordCriterionErrors((currentErrors) =>
      Object.fromEntries(
        passwordCriterionIds.map((criterionId) => [
          criterionId,
          currentErrors[criterionId] && !updatedStatus[criterionId],
        ]),
      ) as PasswordCriteriaStatus,
    );
    setPasswordFeedback(null);
  }

  function showPasswordValidationErrors() {
    setPasswordCriterionErrors(
      Object.fromEntries(
        passwordCriterionIds.map((criterionId) => [
          criterionId,
          !passwordCriteriaStatus[criterionId],
        ]),
      ) as PasswordCriteriaStatus,
    );

    if (!currentPassword) {
      setPasswordFeedback({
        type: "error",
        message: "Informe sua senha atual.",
      });
      return false;
    }

    if (
      passwordCriterionIds.some(
        (criterionId) => !passwordCriteriaStatus[criterionId],
      )
    ) {
      setPasswordFeedback({
        type: "error",
        message: "Revise os requisitos da nova senha antes de continuar.",
      });
      return false;
    }

    return true;
  }

  async function onEmailCodeRequest(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (emailRequestInProgress.current) return;

    if (!parsedNewEmail.success) {
      setEmailFeedback({
        type: "error",
        message: parsedNewEmail.error.issues[0].message,
      });
      return;
    }

    if (isCurrentEmail) {
      setEmailFeedback({
        type: "error",
        message: "Este e-mail já está associado à sua conta.",
      });
      return;
    }

    if (matchingEmailAvailability?.status !== "available") {
      setEmailFeedback({
        type: "error",
        message:
          matchingEmailAvailability?.status === "unavailable" ||
          matchingEmailAvailability?.status === "error"
            ? matchingEmailAvailability.message
            : "Aguarde a verificação de disponibilidade do e-mail.",
      });
      return;
    }

    if (resendInSeconds > 0) {
      setEmailFeedback({
        type: "error",
        message: `Aguarde ${resendInSeconds} segundos antes de reenviar o código.`,
      });
      return;
    }

    emailRequestInProgress.current = true;
    setIsRequestingEmailCode(true);
    setEmailFeedback(null);

    try {
      const { data } = await api.post<{
        message: string;
        resendAvailableInSeconds: number;
      }>("/users/me/email/change-code", {
        email: parsedNewEmail.data,
      });

      setCodeSent(true);
      setPendingEmail(parsedNewEmail.data);
      setConfirmationCode("");
      setResendInSeconds(data.resendAvailableInSeconds);
      setEmailFeedback({ type: "success", message: data.message });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.message ??
            "Não foi possível enviar o código de confirmação."
          : "Não foi possível enviar o código de confirmação.";

      setEmailFeedback({ type: "error", message });
    } finally {
      emailRequestInProgress.current = false;
      setIsRequestingEmailCode(false);
    }
  }

  async function onEmailConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (emailConfirmInProgress.current) return;

    if (!/^\d{6}$/.test(confirmationCode)) {
      setEmailFeedback({
        type: "error",
        message: "Informe o código de 6 dígitos recebido por e-mail.",
      });
      return;
    }

    emailConfirmInProgress.current = true;
    setIsConfirmingEmail(true);
    setEmailFeedback(null);

    try {
      const { data } = await api.post<{
        message: string;
        user: { email: string };
      }>("/users/me/email/confirm", {
        code: confirmationCode,
      });

      auth.updateUserEmail(data.user.email);
      setNewEmail("");
      setConfirmationCode("");
      setCodeSent(false);
      setPendingEmail("");
      setResendInSeconds(0);
      setEmailFeedback({ type: "success", message: data.message });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.message ??
            "Não foi possível confirmar o novo e-mail."
          : "Não foi possível confirmar o novo e-mail.";

      setEmailFeedback({ type: "error", message });
    } finally {
      emailConfirmInProgress.current = false;
      setIsConfirmingEmail(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!parsedName.success) {
      setFeedback({
        type: "error",
        message: parsedName.error.issues[0].message,
      });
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

  async function onPasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      passwordSubmissionInProgress.current ||
      !showPasswordValidationErrors()
    ) {
      return;
    }

    passwordSubmissionInProgress.current = true;
    setIsChangingPassword(true);
    setPasswordFeedback(null);

    try {
      const { data } = await api.patch<{ message: string }>(
        "/users/me/password",
        {
          currentPassword,
          newPassword,
          newPasswordConfirm,
        },
      );

      setCurrentPassword("");
      setNewPassword("");
      setNewPasswordConfirm("");
      setPasswordCriterionErrors(noPasswordCriterionErrors);
      setPasswordFeedback({ type: "success", message: data.message });
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? error.response?.data?.message ??
            "Não foi possível alterar sua senha. Verifique sua conexão e tente novamente."
          : "Não foi possível alterar sua senha. Tente novamente.";

      setPasswordFeedback({ type: "error", message });
    } finally {
      passwordSubmissionInProgress.current = false;
      setIsChangingPassword(false);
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

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-300 bg-gray-500 shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-300 px-5 py-5 sm:px-8 sm:py-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100/10 text-green-100">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold">E-mail</h2>
            <p className="mt-1 text-sm leading-5 text-gray-200">
              Alterar o e-mail exige confirmar um código enviado ao novo endereço.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
          <p className="text-sm text-gray-200">
            E-mail atual: <strong className="text-gray-100">{currentEmail}</strong>
          </p>

          <form onSubmit={onEmailCodeRequest} noValidate className="flex flex-col gap-4">
            <Input
              legend="Novo e-mail"
              type="email"
              value={newEmail}
              autoComplete="email"
              disabled={codeSent || isRequestingEmailCode}
              aria-invalid={
                (newEmail.length > 0 && !parsedNewEmail.success) ||
                isCurrentEmail ||
                matchingEmailAvailability?.status === "unavailable" ||
                matchingEmailAvailability?.status === "error"
              }
              onChange={(event) => {
                setNewEmail(event.currentTarget.value);
                setEmailFeedback(null);
                setEmailAvailability(null);
              }}
            />
            {newEmail.length > 0 && (
              <p
                className={`text-xs ${
                  isCurrentEmail ||
                  !parsedNewEmail.success ||
                  matchingEmailAvailability?.status === "unavailable" ||
                  matchingEmailAvailability?.status === "error"
                    ? "text-red-700"
                    : "text-gray-200"
                }`}
              >
                {isCurrentEmail
                  ? "Este e-mail já está associado à sua conta."
                  : !parsedNewEmail.success
                    ? parsedNewEmail.error.issues[0].message
                    : !matchingEmailAvailability
                      ? "Verificando disponibilidade..."
                      : matchingEmailAvailability.status === "unavailable" ||
                          matchingEmailAvailability.status === "error"
                        ? matchingEmailAvailability.message
                        : matchingEmailAvailability.status === "available"
                          ? "Endereço disponível para confirmação."
                          : null}
              </p>
            )}
            {matchingEmailAvailability?.status === "error" && (
              <button
                type="button"
                onClick={() => setAvailabilityRetry((attempt) => attempt + 1)}
                className="self-start text-sm font-semibold text-green-100 hover:underline"
              >
                Tentar verificar novamente
              </button>
            )}
            <div className="flex justify-end">
              <Button
                type="submit"
                isLoading={isRequestingEmailCode}
                disabled={!canRequestEmailCode}
                className="w-full px-6 sm:w-auto"
              >
                {isRequestingEmailCode
                  ? "Enviando..."
                  : resendInSeconds > 0
                    ? `Reenviar em ${resendInSeconds}s`
                    : codeSent
                      ? "Reenviar código"
                      : "Enviar código"}
              </Button>
            </div>
          </form>

          {codeSent && (
            <form onSubmit={onEmailConfirm} noValidate className="flex flex-col gap-4 border-t border-gray-300 pt-6">
              <p className="text-sm text-gray-200">
                Código enviado para <strong>{pendingEmail}</strong>. Confira
                também sua pasta de spam.
              </p>
              <Input
                legend="Código de confirmação"
                value={confirmationCode}
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                onChange={(event) => {
                  setConfirmationCode(event.currentTarget.value.replace(/\D/g, ""));
                  setEmailFeedback(null);
                }}
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  isLoading={isConfirmingEmail}
                  disabled={confirmationCode.length !== 6 || isConfirmingEmail}
                  className="w-full px-6 sm:w-auto"
                >
                  {isConfirmingEmail ? "Confirmando..." : "Confirmar e-mail"}
                </Button>
              </div>
              {resendInSeconds === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCodeSent(false);
                    setPendingEmail("");
                    setConfirmationCode("");
                    setEmailFeedback(null);
                  }}
                  className="self-end text-sm font-semibold text-green-100 hover:underline"
                >
                  Usar outro endereço
                </button>
              )}
            </form>
          )}

          {emailFeedback && (
            <p
              role={emailFeedback.type === "error" ? "alert" : "status"}
              className={`rounded-lg px-4 py-3 text-sm ${
                emailFeedback.type === "success"
                  ? "bg-green-100/10 text-green-100"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {emailFeedback.message}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-300 bg-gray-500 shadow-sm">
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
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="M12 14v3" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold">Segurança</h2>
            <p className="mt-1 text-sm leading-5 text-gray-200">
              Atualize sua senha para manter sua conta protegida.
            </p>
          </div>
        </div>

        <form
          onSubmit={onPasswordSubmit}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              event.target instanceof HTMLInputElement &&
              !canChangePassword &&
              !isChangingPassword
            ) {
              event.preventDefault();
              showPasswordValidationErrors();
            }
          }}
          noValidate
          className="flex flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8"
        >
          <Input
            legend="Senha atual"
            type={isCurrentPasswordVisible ? "text" : "password"}
            value={currentPassword}
            autoComplete="current-password"
            aria-describedby="current-password-hint"
            aria-invalid={
              passwordFeedback?.type === "error" &&
              passwordFeedback.message === "A senha atual está incorreta."
            }
            onChange={(event) => {
              setCurrentPassword(event.currentTarget.value);
              setPasswordFeedback(null);
            }}
            rightElement={
              <button
                type="button"
                aria-label={
                  isCurrentPasswordVisible
                    ? "Ocultar senha atual"
                    : "Mostrar senha atual"
                }
                aria-pressed={isCurrentPasswordVisible}
                onClick={() =>
                  setIsCurrentPasswordVisible((visible) => !visible)
                }
                className="text-gray-300 hover:text-green-100 focus-visible:ring-2 focus-visible:ring-green-100"
              >
                <PasswordVisibilityIcon visible={isCurrentPasswordVisible} />
              </button>
            }
          />
          <p
            id="current-password-hint"
            className="-mt-5 text-xs leading-5 text-gray-200"
          >
            Digite a senha que você utiliza atualmente.
          </p>

          <div className="flex flex-col gap-6 sm:flex-row">
            <Input
              legend="Nova senha"
              type={isNewPasswordVisible ? "text" : "password"}
              value={newPassword}
              autoComplete="new-password"
              aria-describedby="new-password-criteria"
              onChange={(event) => updateNewPassword(event.currentTarget.value)}
              rightElement={
                <button
                  type="button"
                  aria-label={
                    isNewPasswordVisible
                      ? "Ocultar nova senha"
                      : "Mostrar nova senha"
                  }
                  aria-pressed={isNewPasswordVisible}
                  onClick={() => setIsNewPasswordVisible((visible) => !visible)}
                  className="text-gray-300 hover:text-green-100 focus-visible:ring-2 focus-visible:ring-green-100"
                >
                  <PasswordVisibilityIcon visible={isNewPasswordVisible} />
                </button>
              }
            />
            <Input
              legend="Confirme a nova senha"
              type={isNewPasswordConfirmVisible ? "text" : "password"}
              value={newPasswordConfirm}
              autoComplete="new-password"
              aria-describedby="new-password-criteria"
              onChange={(event) =>
                updateNewPassword(event.currentTarget.value, true)
              }
              rightElement={
                <button
                  type="button"
                  aria-label={
                    isNewPasswordConfirmVisible
                      ? "Ocultar confirmação da nova senha"
                      : "Mostrar confirmação da nova senha"
                  }
                  aria-pressed={isNewPasswordConfirmVisible}
                  onClick={() =>
                    setIsNewPasswordConfirmVisible((visible) => !visible)
                  }
                  className="text-gray-300 hover:text-green-100 focus-visible:ring-2 focus-visible:ring-green-100"
                >
                  <PasswordVisibilityIcon
                    visible={isNewPasswordConfirmVisible}
                  />
                </button>
              }
            />
          </div>

          <ul
            id="new-password-criteria"
            className="flex flex-col gap-2 text-sm"
            aria-live="polite"
          >
            {passwordCriteria.map((criterion) => {
              const isValid = passwordCriteriaStatus[criterion.id];
              const color = isValid
                ? "#1f8459"
                : passwordCriterionErrors[criterion.id]
                  ? "#dc2626"
                  : "#808080";

              return (
                <li
                  key={criterion.id}
                  className="flex items-start gap-3"
                  style={{ color }}
                >
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-lg leading-5"
                  >
                    ✓
                  </span>
                  <span>{criterion.content}</span>
                </li>
              );
            })}
          </ul>

          {passwordFeedback && (
            <p
              role={
                passwordFeedback.type === "error" ? "alert" : "status"
              }
              className={`rounded-lg px-4 py-3 text-sm ${
                passwordFeedback.type === "success"
                  ? "bg-green-100/10 text-green-100"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {passwordFeedback.message}
            </p>
          )}

          <div className="flex justify-end border-t border-gray-300 pt-5">
            <Button
              type="submit"
              isLoading={isChangingPassword}
              disabled={!canChangePassword}
              className="w-full px-6 sm:w-auto"
            >
              {isChangingPassword ? "Alterando..." : "Alterar senha"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
