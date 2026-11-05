import { Request, Response } from 'express';

import { CommentModel } from '../../DB/Models/comment.model';
import { PostModel } from '../../DB/Models/post.model';

import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';

import {
  ICreateCommentDTO,
  ICreateCommentParamsDTO,
  IGetCommentsParamsDTO,
  IGetCommentsQueryDTO,
  IGetCommentParamsDTO,
  IUpdateCommentDTO,
  IUpdateCommentParamsDTO,
  IDeleteCommentDTO
} from './comment.dto';

class CommentService {
  constructor() {}

  createComment = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { postId }: ICreateCommentParamsDTO =
      req.params as ICreateCommentParamsDTO;

    const { content }: ICreateCommentDTO = req.body;

    const post = await PostModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await CommentModel.create({
      createdBy: req.user._id,
      postId: post._id,
      content
    });

    await comment.populate({
      path: 'createdBy',
      select: 'firstName lastName profileImage'
    });

    return res.status(201).json({
      statusCode: 201,
      message: 'Comment created successfully',
      data: comment
    });
  };

  getAllComments = async (req: Request, res: Response): Promise<Response> => {
    const { postId }: IGetCommentsParamsDTO =
      req.params as IGetCommentsParamsDTO;

    const { page, limit }: IGetCommentsQueryDTO =
      req.query as unknown as IGetCommentsQueryDTO;

    const post = await PostModel.findById(postId).select('_id');

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const skip = (page - 1) * limit;

    const filter = { postId: post._id };

    const [comments, totalComments] = await Promise.all([
      CommentModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'createdBy',
          select: 'firstName lastName profileImage'
        }),

      CommentModel.countDocuments(filter)
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Comments retrieved successfully',
      data: {
        comments,
        pagination: {
          totalComments,
          currentPage: page,
          totalPages: Math.ceil(totalComments / limit),
          limit
        }
      }
    });
  };

  getComment = async (req: Request, res: Response): Promise<Response> => {
    const { postId, commentId }: IGetCommentParamsDTO =
      req.params as IGetCommentParamsDTO;

    const post = await PostModel.findById(postId).select('_id');

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await CommentModel.findOne({
      _id: commentId,
      postId: post._id
    }).populate({
      path: 'createdBy',
      select: 'firstName lastName profileImage'
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return res.status(200).json({
      statusCode: 200,
      message: 'Comment retrieved successfully',
      data: comment
    });
  };

  updateComment = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { commentId }: IUpdateCommentParamsDTO =
      req.params as IUpdateCommentParamsDTO;

    const { content }: IUpdateCommentDTO = req.body;

    const comment = await CommentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenException(
        'You are not allowed to update this comment'
      );
    }

    comment.content = content;

    await comment.save();

    await comment.populate({
      path: 'createdBy',
      select: 'firstName lastName profileImage'
    });

    return res.status(200).json({
      statusCode: 200,
      message: 'Comment updated successfully',
      data: comment
    });
  };

  deleteComment = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { commentId }: IDeleteCommentDTO = req.params as IDeleteCommentDTO;

    const comment = await CommentModel.findById(commentId);

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenException(
        'You are not allowed to delete this comment'
      );
    }

    await comment.deleteOne();

    return res.status(200).json({
      statusCode: 200,
      message: 'Comment deleted successfully'
    });
  };
}

export default new CommentService();
