import cron from 'node-cron';

import { UserModel } from '../../DB/Models/user.model';

export const startOTPExpirationJob = (): void => {
  cron.schedule('0 */6 * * *', async () => {
    try {
      const now = new Date();

      const result = await UserModel.updateMany(
        {
          'OTP.expiresIn': {
            $lte: now
          }
        },
        {
          $pull: {
            OTP: {
              expiresIn: {
                $lte: now
              }
            }
          }
        }
      );

      console.log(
        `[CRON] Expired OTP cleanup completed. Modified users: ${result.modifiedCount}`
      );
    } catch (error) {
      console.error('[CRON] Failed to delete expired OTPs:', error);
    }
  });

  console.log('[CRON] OTP expiration job started. Runs every 6 hours.');
};
