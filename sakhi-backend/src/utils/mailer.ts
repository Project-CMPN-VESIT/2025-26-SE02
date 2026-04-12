import nodemailer from 'nodemailer';

const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  
  if (!user || !pass) {
    console.warn('[Email] Warning: EMAIL_USER and EMAIL_PASS are not set. Emails will be logged to console.');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });
};

const transporter = createTransporter();

export const sendEmail = async ({ to, subject, html }: { to: string; subject: string; html: string }) => {
  if (!transporter) {
    console.log(`[EMAIL SIMULATION] To: ${to} | Subject: ${subject}`);
    console.log(`[EMAIL BODY]: ${html.substring(0, 100)}...`);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Sakhi App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    console.log(`[Email] Sent successfully to ${to}`);
  } catch (error) {
    console.error('[Email] Failed to send:', error);
    // Log for dev purposes if sending fails
    console.log(`[EMAIL FALLBACK] Sent to ${to}: ${subject}`);
  }
};

export const sendCertificateEmail = async (userEmail: string, userName: string, courseName: string) => {
  const date = new Date().toLocaleDateString();
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 10px solid #F5A623; border-radius: 15px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #F5A623; margin: 0; font-size: 36px;">SAKHI</h1>
        <p style="color: #333; font-size: 18px; margin-top: 5px;">Empowering Women, Enabling Growth</p>
      </div>
      
      <div style="text-align: center; padding: 30px; background-color: #FFF9F0;">
        <h2 style="color: #333; font-size: 24px;">CERTIFICATE OF COMPLETION</h2>
        <p style="font-size: 16px; color: #666;">This is to certify that</p>
        <h1 style="color: #F5A623; font-size: 28px; text-decoration: underline;">${userName}</h1>
        <p style="font-size: 16px; color: #666;">has successfully completed the course</p>
        <h3 style="color: #333; font-size: 20px;">${courseName}</h3>
        <p style="font-size: 14px; color: #999; margin-top: 40px;">Issued on: ${date}</p>
      </div>
      
      <div style="margin-top: 30px; text-align: center; border-top: 1px solid #EEE; padding-top: 20px;">
        <p style="color: #777; font-size: 12px;">Sakhi Platform | Women Empowerment & Skilled Learning</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: userEmail,
    subject: `Congratulations! Your Sakhi Certificate for ${courseName}`,
    html
  });
};
