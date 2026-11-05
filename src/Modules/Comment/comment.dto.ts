import { z } from 'zod';

import {
  CreateCommentSchema,
  GetCommentsSchema,
  GetCommentSchema,
  UpdateCommentSchema,
  DeleteCommentSchema
} from './comment.validation';

export type ICreateCommentDTO = z.infer<typeof CreateCommentSchema.body>;

export type ICreateCommentParamsDTO = z.infer<
  typeof CreateCommentSchema.params
>;

export type IGetCommentsParamsDTO = z.infer<typeof GetCommentsSchema.params>;

export type IGetCommentsQueryDTO = z.infer<typeof GetCommentsSchema.query>;

export type IGetCommentParamsDTO = z.infer<typeof GetCommentSchema.params>;

export type IUpdateCommentDTO = z.infer<typeof UpdateCommentSchema.body>;

export type IUpdateCommentParamsDTO = z.infer<
  typeof UpdateCommentSchema.params
>;

export type IDeleteCommentDTO = z.infer<typeof DeleteCommentSchema.params>;
