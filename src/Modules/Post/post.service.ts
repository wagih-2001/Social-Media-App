import { Request, Response } from 'express';
import { Types } from 'mongoose';

import { PostModel } from '../../DB/Models/post.model';

import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';

import {
  ICreatePostDTO,
  IGetPostsDTO,
  IPostIdDTO,
  IUpdatePostDTO
} from './post.dto';

import {
  deleteFromCloudinary,
  ICloudinaryUpload,
  uploadToCloudinary
} from '../../Utils/cloudinary/cloudinary.util';

class PostService {
  constructor() {}

  createPost = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { content }: ICreatePostDTO = req.body;

    const files = Array.isArray(req.files) ? req.files : [];

    if (!content && files.length === 0) {
      throw new BadRequestException(
        'Post must contain text or at least one image'
      );
    }

    const uploadedImages: ICloudinaryUpload[] = [];

    let postCreated = false;

    try {
      for (const file of files) {
        const image = await uploadToCloudinary({
          buffer: file.buffer,
          folder: `social-media/posts/${req.user._id}`,
          resourceType: 'image'
        });

        uploadedImages.push(image);
      }

      const post = await PostModel.create({
        createdBy: req.user._id,
        content,
        images: uploadedImages
      });

      postCreated = true;

      await post.populate({
        path: 'createdBy',
        select: 'firstName lastName profileImage'
      });

      return res.status(201).json({
        statusCode: 201,
        message: 'Post created successfully',
        data: post
      });
    } catch (error) {
      // Delete uploaded images only if post creation failed
      if (!postCreated) {
        await Promise.allSettled(
          uploadedImages.map(image =>
            deleteFromCloudinary({
              publicId: image.public_id,
              resourceType: 'image'
            })
          )
        );
      }

      throw error;
    }
  };

  getPost = async (req: Request, res: Response): Promise<Response> => {
    const { postId }: IPostIdDTO = req.params as IPostIdDTO;

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('Invalid Post ID');
    }

    const post = await PostModel.findById(postId).populate({
      path: 'createdBy',
      select: 'firstName lastName profileImage'
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return res.status(200).json({
      statusCode: 200,
      message: 'Post retrieved successfully',
      data: post
    });
  };

  getAllPosts = async (req: Request, res: Response): Promise<Response> => {
    const { page, limit }: IGetPostsDTO = req.query as unknown as IGetPostsDTO;

    const skip = (page - 1) * limit;

    const [posts, totalPosts] = await Promise.all([
      PostModel.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'createdBy',
          select: 'firstName lastName profileImage'
        }),

      PostModel.countDocuments()
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Posts retrieved successfully',
      data: {
        posts,
        pagination: {
          totalPosts,
          currentPage: page,
          totalPages: Math.ceil(totalPosts / limit),
          limit
        }
      }
    });
  };

  getMyPosts = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { page, limit }: IGetPostsDTO = req.query as unknown as IGetPostsDTO;

    const skip = (page - 1) * limit;

    const filter = {
      createdBy: req.user._id
    };

    const [posts, totalPosts] = await Promise.all([
      PostModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'createdBy',
          select: 'firstName lastName profileImage'
        }),

      PostModel.countDocuments(filter)
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Your posts retrieved successfully',
      data: {
        posts,
        pagination: {
          totalPosts,
          currentPage: page,
          totalPages: Math.ceil(totalPosts / limit),
          limit
        }
      }
    });
  };

  updatePost = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { postId }: IPostIdDTO = req.params as IPostIdDTO;
    const { content }: IUpdatePostDTO = req.body;

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('Invalid Post ID');
    }

    const post = await PostModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenException('You are not allowed to update this post');
    }

    const files = Array.isArray(req.files) ? req.files : [];

    if (content === undefined && files.length === 0) {
      throw new BadRequestException(
        'At least one field is required to update the post'
      );
    }

    const oldImages = [...post.images];
    const uploadedImages: ICloudinaryUpload[] = [];

    try {
      for (const file of files) {
        const image = await uploadToCloudinary({
          buffer: file.buffer,
          folder: `social-media/posts/${req.user._id}`,
          resourceType: 'image'
        });

        uploadedImages.push(image);
      }
    } catch (error) {
      // Upload failed: clean up images uploaded before the failure
      await Promise.allSettled(
        uploadedImages.map(image =>
          deleteFromCloudinary({
            publicId: image.public_id,
            resourceType: 'image'
          })
        )
      );

      throw error;
    }

    if (content !== undefined) {
      post.content = content;
    }

    if (files.length > 0) {
      post.images = uploadedImages;
    }

    if (!post.content?.trim() && post.images.length === 0) {
      await Promise.allSettled(
        uploadedImages.map(image =>
          deleteFromCloudinary({
            publicId: image.public_id,
            resourceType: 'image'
          })
        )
      );

      throw new BadRequestException(
        'Post must contain text or at least one image'
      );
    }

    try {
      await post.save();
    } catch (error) {
      // Save failed: clean up newly uploaded images
      await Promise.allSettled(
        uploadedImages.map(image =>
          deleteFromCloudinary({
            publicId: image.public_id,
            resourceType: 'image'
          })
        )
      );

      throw error;
    }

    // Delete old images only after successful save
    if (files.length > 0 && oldImages.length > 0) {
      await Promise.allSettled(
        oldImages.map(image =>
          deleteFromCloudinary({
            publicId: image.public_id,
            resourceType: 'image'
          })
        )
      );
    }

    await post.populate({
      path: 'createdBy',
      select: 'firstName lastName profileImage'
    });

    return res.status(200).json({
      statusCode: 200,
      message: 'Post updated successfully',
      data: post
    });
  };

  deletePost = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { postId }: IPostIdDTO = req.params as IPostIdDTO;

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('Invalid Post ID');
    }

    const post = await PostModel.findById(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.createdBy.toString() !== req.user._id.toString()) {
      throw new ForbiddenException('You are not allowed to delete this post');
    }

    const images = [...post.images];

    await post.deleteOne();

    await Promise.allSettled(
      images.map(image =>
        deleteFromCloudinary({
          publicId: image.public_id,
          resourceType: 'image'
        })
      )
    );

    return res.status(200).json({
      statusCode: 200,
      message: 'Post deleted successfully'
    });
  };

  toggleLike = async (req: Request, res: Response): Promise<Response> => {
    if (!req.user) {
      throw new UnauthorizedException('Unauthorized');
    }

    const { postId }: IPostIdDTO = req.params as IPostIdDTO;

    if (!Types.ObjectId.isValid(postId)) {
      throw new BadRequestException('Invalid Post ID');
    }

    const userId = req.user._id;

    // Try to remove the like first
    const unlikedPost = await PostModel.findOneAndUpdate(
      {
        _id: postId,
        likes: userId
      },
      {
        $pull: { likes: userId }
      },
      { returnDocument: 'after' }
    );

    if (unlikedPost) {
      return res.status(200).json({
        statusCode: 200,
        message: 'Post unliked successfully',
        data: {
          liked: false,
          likesCount: unlikedPost.likes.length
        }
      });
    }

    // If the user has not liked the post, add a like
    const likedPost = await PostModel.findOneAndUpdate(
      {
        _id: postId,
        likes: { $ne: userId }
      },
      {
        $addToSet: { likes: userId }
      },
      { new: true }
    );

    if (!likedPost) {
      const existingPost = await PostModel.exists({
        _id: postId
      });

      if (!existingPost) {
        throw new NotFoundException('Post not found');
      }

      throw new BadRequestException('Unable to toggle post like');
    }

    return res.status(200).json({
      statusCode: 200,
      message: 'Post liked successfully',
      data: {
        liked: true,
        likesCount: likedPost.likes.length
      }
    });
  };
}

export default new PostService();
