import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

import { IImage } from './user.model';

// Interface
export interface IPost {
  _id: Types.ObjectId;
  createdBy: Types.ObjectId;
  content?: string;
  images: IImage[];
  likes: Types.ObjectId[];

  createdAt: Date;
  updatedAt: Date;
}

// Image Schema
const imageSchema = new Schema<IImage>(
  {
    secure_url: {
      type: String,
      required: true
    },

    public_id: {
      type: String,
      required: true
    }
  },
  {
    _id: false
  }
);

// Post Schema

export const postSchema = new Schema<IPost>(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    content: {
      type: String,
      trim: true,
      maxlength: 5000
    },

    images: {
      type: [imageSchema],
      default: []
    },

    likes: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User'
        }
      ],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Model
export const PostModel: Model<IPost> = model<IPost>('Post', postSchema);

// Document Type
export type HPostDocument = HydratedDocument<IPost>;
