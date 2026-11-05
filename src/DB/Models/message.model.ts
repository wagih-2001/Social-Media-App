import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

export interface IMessage {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  sender: Types.ObjectId;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deliveredAt: Date | null;
  seenAt: Date | null;
}

export const messageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true
    },

    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },
    deliveredAt: {
      type: Date,
      default: null
    },

    seenAt: {
      type: Date,
      default: null
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Get messages by conversation in chronological order
messageSchema.index({ conversationId: 1, createdAt: 1 });

// Get messages sent by a specific user
messageSchema.index({ sender: 1, createdAt: -1 });

export const MessageModel: Model<IMessage> = model<IMessage>(
  'Message',
  messageSchema
);

export type HMessageDocument = HydratedDocument<IMessage>;
