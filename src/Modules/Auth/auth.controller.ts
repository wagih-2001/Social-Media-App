import { validation } from '../../Middlewares/validation.middelwares';
import * as validators from './auth.validation';

import authService from './auth.service';
import { Router } from 'express';
import { authentication, TokenTypeEnum } from '../../Middlewares/authentication.middleware';
const router = Router();
router.post('/signup', validation(validators.SignUpSchema), authService.signup);
router.post(
  '/confirm-email',
  validation(validators.ConfirmOTPSchema),
  authService.confirmEmail
);
router.post('/login', validation(validators.LoginSchema), authService.login);

router.post(
  '/forget-password',
  validation(validators.ForgetPasswordSchema),
  authService.forgetPassword
);

router.post(
  '/reset-password',
  validation(validators.ResetPasswordSchema),
  authService.resetPassword
);

router.post(
  '/refresh-token',
  authentication({
    tokenType: TokenTypeEnum.Refresh
  }),
  authService.refreshToken
);
export default router;
