import { Request, Response, NextFunction } from 'express';

import { BadRequestException } from '../response/error.response';

export const validateImageFile = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.file) {
    throw new BadRequestException('Image is required');
  }

  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    throw new BadRequestException('Only JPEG, PNG and WebP images are allowed');
  }

  next();
};

export const validatePostImages = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const files = Array.isArray(req.files) ? req.files : [];

  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  for (const file of files) {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        'Only JPEG, PNG and WebP images are allowed'
      );
    }
  }

  next();
};
