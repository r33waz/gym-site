const THEME = {
  brandPrimary: '#d16400',
  brandLight: '#ffeddb',
  brandSecondary: '#181211',
  background: '#fffcfb',
  foreground: '#1a0e0c',
  mutedForeground: '#6e5f5d',
  border: '#ebe4e3',
  destructive: '#e7000b',
};

// Base layout wrapper for all emails
const layout = (content: string) => `
  <div style="background-color: ${THEME.background}; font-family: 'Poppins', Arial, sans-serif; color: ${THEME.foreground}; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid ${THEME.border}; border-radius: 12px;">
    <div style="border-bottom: 1px solid ${THEME.border}; padding-bottom: 14px; margin-bottom: 20px;">
      <h3 style="margin: 0; font-size: 20px; font-weight: 700; color: ${THEME.brandSecondary};">
        Fit<span style="color: ${THEME.brandPrimary};">Nexus</span>
      </h3>
    </div>
    ${content}
    <p style="border-top: 1px solid ${THEME.border}; margin-top: 28px; padding-top: 14px; font-size: 12px; color: ${THEME.mutedForeground};">
      &copy; ${new Date().getFullYear()} FitNexus. All rights reserved.
    </p>
  </div>
`;

// Welcome email template
export const welcomeTemplate = (name: string, verifyUrl: string) =>
  layout(`
    <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 600; color: ${THEME.foreground};">
      Welcome to FitNexus, ${name}!
    </h2>
    <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: ${THEME.mutedForeground};">
      We're excited to have you on board. Click the button below to verify your email address and activate your account:
    </p>
    <a href="${verifyUrl}"  style="display: inline-block; background-color: ${THEME.brandPrimary}; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 22px; text-decoration: none; border-radius: 8px;">
      Verify Email
    </a>
  `);

// Forgot password email template
export const forgotPasswordTemplate = (name: string, resetUrl: string) =>
  layout(`
    <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 600; color: ${THEME.foreground};">
      Reset Your Password
    </h2>
    <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: ${THEME.mutedForeground};">
      Hi ${name}, click the button below to reset your password. This link expires in <strong>5 minutes</strong>:
    </p>
    <a href="${resetUrl}" style="display: inline-block; background-color: ${THEME.destructive}; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 22px; text-decoration: none; border-radius: 8px;">
      Reset Password
    </a>
  `);
export const organizationWelcomeMail = (
  organizationName: string,
  loginUrl: string,
  email: string,
  tempPassword: string,
  resetPasswordUrl:string
) =>
  layout(`
   <h2 style="margin: 0 0 12px; font-size: 22px; font-weight: 600; color: #1a0e0c;">
  Welcome to FitNexus!
</h2>

<p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #6e5f5d;">
  Hello <strong>${organizationName}</strong>,
  <br /><br />
  Your organization has been successfully registered on FitNexus.
  An administrator account has been created for your organization.
  Use the credentials below to access your dashboard.
</p>

<div style="background-color: #ffeddb; border: 1px solid #ebe4e3; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
  <p style="margin: 0 0 12px; font-size: 15px; font-weight: 600; color: #1a0e0c;">
    Your Login Credentials
  </p>

  <p style="margin: 0 0 8px; font-size: 14px; color: #6e5f5d;">
    Email: <strong style="color: #1a0e0c;">${email}</strong>
  </p>

  <p style="margin: 0; font-size: 14px; color: #6e5f5d;">
    Temporary Password: <strong style="color: #1a0e0c;">${tempPassword}</strong>
  </p>
</div>

<a href="${loginUrl}" style="display: inline-block; background-color: #d16400; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 22px; text-decoration: none; border-radius: 8px;">
  Access Your Dashboard
</a>

<p style="margin: 20px 0 10px; font-size: 14px; line-height: 1.6; color: #6e5f5d;">
  For security reasons, please reset your temporary password before accessing your account.
</p>

<a href="${resetPasswordUrl}" style="display: inline-block; background-color: #181211; color: #ffffff; font-weight: 600; font-size: 14px; padding: 12px 22px; text-decoration: none; border-radius: 8px;">
  Reset Your Password
</a>

<p style="margin: 20px 0 0; font-size: 13px; line-height: 1.6; color: #6e5f5d;">
  <strong style="color: #1a0e0c;">Security Notice:</strong>
  Your password reset link is valid for 5 minutes. Do not share your credentials or reset link with anyone.
</p>
  `);