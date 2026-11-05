import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

export interface IComment {
  _id: Types.ObjectId;
  createdBy: Types.ObjectId;
  postId: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export const commentSchema = new Schema<IComment>(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    postId: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    }
  },
  {
    timestamps: true
  }
);

// Index for retrieving comments of a post
commentSchema.index({ postId: 1, createdAt: -1 });

export const CommentModel: Model<IComment> = model<IComment>(
  'Comment',
  commentSchema
);

export type HCommentDocument = HydratedDocument<IComment>;
