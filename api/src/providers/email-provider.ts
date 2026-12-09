import { Resend } from "resend";
import { AppError } from "@/utils/AppError";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM;
const appName = process.env.APP_NAME ?? "Refund";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function sendEmailChangeCode(
  recipientName: string,
  recipientEmail: string,
  code: string,
  validityMinutes: number,
) {
  if (!resendApiKey || !emailFrom) {
    throw new AppError(
      "O envio de e-mails não está configurado. Configure RESEND_API_KEY e EMAIL_FROM.",
      503,
    );
  }

  const resend = new Resend(resendApiKey);
  const safeName = escapeHtml(recipientName);
  const safeEmail = escapeHtml(recipientEmail);
  const safeAppName = escapeHtml(appName);
  const result = await resend.emails.send({
    from: `${safeAppName} <${emailFrom}>`,
    to: recipientEmail,
    subject: "Confirme a alteração do seu e-mail",
    html: `
      <div style="background:#f4f4f5;padding:32px;font-family:Arial,sans-serif;color:#18181b">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px">
          <h1 style="font-size:22px;margin:0 0 16px">${safeAppName}</h1>
          <p>Olá, ${safeName}!</p>
          <p>Recebemos uma solicitação para alterar o e-mail da sua conta para <strong>${safeEmail}</strong>.</p>
          <p>Para confirmar a alteração, informe o código abaixo na página de perfil:</p>
          <div style="margin:24px 0;padding:16px;background:#f4f4f5;border-radius:8px;text-align:center;font-size:28px;font-weight:bold;letter-spacing:6px">${code}</div>
          <p>Esse código é válido por ${validityMinutes} minutos e poderá ser utilizado apenas uma vez.</p>
          <p>Caso não tenha solicitado essa alteração, basta ignorar esta mensagem. Seu e-mail atual continuará associado à conta.</p>
          <p>Até mais,<br>Equipe ${safeAppName}</p>
        </div>
      </div>
    `,
  });

  if (result.error) {
    throw new AppError("Não foi possível enviar o código de confirmação.", 502);
  }
}
