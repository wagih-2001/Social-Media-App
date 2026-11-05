import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

export enum FriendRequestStatusEnum {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED'
}

export interface IFriend {
  _id: Types.ObjectId;
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  status: FriendRequestStatusEnum;
  createdAt: Date;
  updatedAt: Date;
}

export const friendSchema = new Schema<IFriend>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: Object.values(FriendRequestStatusEnum),
      default: FriendRequestStatusEnum.PENDING
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate pending requests in the same direction
friendSchema.index(
  { sender: 1, receiver: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: FriendRequestStatusEnum.PENDING
    }
  }
);

// Get received requests efficiently
friendSchema.index({
  receiver: 1,
  status: 1,
  createdAt: -1
});

// Get sent requests efficiently
friendSchema.index({
  sender: 1,
  status: 1,
  createdAt: -1
});

export const FriendModel: Model<IFriend> = model<IFriend>(
  'Friend',
  friendSchema
);

export type HFriendDocument = HydratedDocument<IFriend>;
