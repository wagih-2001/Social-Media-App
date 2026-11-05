import { EventEmitter } from 'node:events';
import type Mail from 'nodemailer/lib/mailer';
import { template } from '../email/verify.email.template';
import { sendEmail } from '../email/send.email';

export const emailEvents = new EventEmitter();

interface IEmail extends Omit<Mail.Options, 'otp'> {
  otp: string;
  username: string;
}

emailEvents.on('confirmEmail', async (data: IEmail): Promise<void> => {
  try {
    const { otp, username, ...emailData } = data;

    const subject = 'Confirm Your Email';

    emailData.subject = subject;
    emailData.html = template(otp, username, subject);

    await sendEmail(emailData);
  } catch (error) {
    console.error('Fail to send email:', error);
  }
});

emailEvents.on('forgetPassword', async (data: IEmail): Promise<void> => {
  try {
    const { otp, username, ...emailData } = data;

    const subject = 'Reset Your Password';

    emailData.subject = subject;
    emailData.html = template(otp, username, subject);

    await sendEmail(emailData);
  } catch (error) {
    console.error('Fail to send email:', error);
  }
});
