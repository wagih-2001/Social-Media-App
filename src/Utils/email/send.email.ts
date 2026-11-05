import { BadRequestException } from '../response/error.response';
import { createTransport } from 'nodemailer';
import type Mail from 'nodemailer/lib/mailer';

import { env } from '../../config/config.service';

export const sendEmail = async (data: Mail.Options): Promise<void> => {
  if (!data.html && !data.attachments?.length && !data.text) {
    throw new BadRequestException('Missing Email Content');
  }

  const transporter = createTransport({
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    secure: false,

    auth: {
      user: env.EMAIL_USERNAME,
      pass: env.EMAIL_PASSWORD
    },

    tls: {
      rejectUnauthorized: false
    }
  });

  await transporter.sendMail({
    ...data,
    from: `"Social Media App" <${env.EMAIL_USERNAME}>`
  });
};
