import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

export interface IConversation {
  _id: Types.ObjectId;
  participants: Types.ObjectId[];
  participantsKey: string;
  lastMessage: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export const conversationSchema = new Schema<IConversation>(
  {
    participants: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true
        }
      ],
      required: true,
      validate: {
        validator: (value: Types.ObjectId[]) => value.length === 2,
        message: 'A conversation must have exactly two participants'
      }
    },

    participantsKey: {
      type: String,
      required: true,
      unique: true
    },

    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
      default: null
    }
  },
  {
    timestamps: true
  }
);

conversationSchema.index({ participants: 1 });

export const ConversationModel: Model<IConversation> = model<IConversation>(
  'Conversation',
  conversationSchema
);

export type HConversationDocument = HydratedDocument<IConversation>;
