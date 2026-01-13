export function getPasswordResetEmailHtml(resetUrl: string, email: string) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0f172a; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #164e63 0%, #1e1b4b 100%); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);">

          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);">
              <h1 style="margin: 0; font-size: 48px; font-weight: 900; background: linear-gradient(135deg, #06b6d4 0%, #a855f7 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">
                CLASH ACADEMY
              </h1>
              <p style="margin: 10px 0 0; color: #94a3b8; font-size: 14px; font-weight: 600; letter-spacing: 2px;">
                PASSWORD RESET
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align: center; padding-bottom: 30px;">
                    <div style="display: inline-block; background: rgba(6, 182, 212, 0.2); border-radius: 50%; padding: 20px; border: 2px solid rgba(6, 182, 212, 0.3);">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M12 8V12L15 15" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </div>
                  </td>
                </tr>

                <tr>
                  <td style="color: #ffffff; font-size: 24px; font-weight: 700; text-align: center; padding-bottom: 10px;">
                    Reset Your Password
                  </td>
                </tr>

                <tr>
                  <td style="color: #cbd5e1; font-size: 16px; line-height: 1.6; text-align: center; padding-bottom: 30px;">
                    We received a request to reset the password for your Clash Academy account associated with <strong style="color: #06b6d4;">${email}</strong>.
                  </td>
                </tr>

                <tr>
                  <td style="color: #cbd5e1; font-size: 14px; line-height: 1.6; text-align: center; padding-bottom: 30px;">
                    Click the button below to reset your password. This link will expire in <strong style="color: #f59e0b;">1 hour</strong>.
                  </td>
                </tr>

                <!-- Button -->
                <tr>
                  <td align="center" style="padding-bottom: 30px;">
                    <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #06b6d4 0%, #a855f7 100%); color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 700; padding: 16px 40px; border-radius: 12px; box-shadow: 0 10px 30px rgba(6, 182, 212, 0.3);">
                      Reset Password
                    </a>
                  </td>
                </tr>

                <tr>
                  <td style="border-top: 1px solid rgba(148, 163, 184, 0.2); padding-top: 20px;">
                    <p style="margin: 0; color: #94a3b8; font-size: 13px; line-height: 1.6;">
                      If the button doesn't work, copy and paste this link into your browser:
                    </p>
                    <p style="margin: 10px 0 0; word-break: break-all;">
                      <a href="${resetUrl}" style="color: #06b6d4; text-decoration: none; font-size: 13px;">
                        ${resetUrl}
                      </a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; background: rgba(0, 0, 0, 0.3); border-top: 1px solid rgba(148, 163, 184, 0.1);">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color: #64748b; font-size: 13px; line-height: 1.6; text-align: center;">
                    If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                  </td>
                </tr>
                <tr>
                  <td style="color: #475569; font-size: 12px; text-align: center; padding-top: 20px;">
                    © 2024 Clash Academy. All rights reserved.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function getPasswordResetEmailText(resetUrl: string, email: string) {
  return `
CLASH ACADEMY - Password Reset

Hello,

We received a request to reset the password for your Clash Academy account associated with ${email}.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

© 2024 Clash Academy. All rights reserved.
  `.trim();
}
