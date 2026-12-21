/**
 * Layout base e sanitização HTML para e-mails transacionais da Serena Glasses.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export function wrapInLayout(body: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"/><title>Serena Glasses</title></head>
<body style="margin:0;padding:0;background:#FFF0FA;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FFF0FA;padding:40px 20px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:3px solid #000;box-shadow:6px 6px 0 #FF00B6;max-width:100%;">
        <tr>
          <td style="background:#FF00B6;padding:28px 32px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-family:'Poppins',sans-serif;font-size:26px;font-weight:900;letter-spacing:1px;">SERENA GLASSES</h1>
          </td>
        </tr>
        ${body}
        <tr>
          <td style="background:#111;padding:16px 32px;text-align:center;">
            <p style="margin:0;color:#888;font-size:11px;">© 2026 Serena Glasses. Todos os direitos reservados.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
