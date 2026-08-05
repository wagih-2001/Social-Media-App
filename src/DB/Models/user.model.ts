import { Model, Schema, Types, HydratedDocument, model } from 'mongoose';

export enum GenderEnum {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}
export enum RoleEnum {
  USER = 'USER',
  ADMIN = 'ADMIN'
}
export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName: string;
  username?: string;

  email: string;
  confirmEmailOtp?: string;
  confirmEmailAt?: Date;

  password: string;
  resetPasswordOtp?: string;

  phone?: string;
  address?: string;

  gender: GenderEnum;
  role: RoleEnum;

  createdAt: Date;
  updatedAt: Date;
}

export const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    username: {
      type: String,
      unique: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    confirmEmailOtp: {
      type: String
    },
    confirmEmailAt: {
      type: Date
    },
    password: {
      type: String,
      required: true
    },
    resetPasswordOtp: {
      type: String
    },
    phone: {
      type: String
    },
    address: {
      type: String
    },
    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      default: GenderEnum.MALE
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER
    }
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: {
      virtuals: true,
      transform: (doc, ret: Record<string, unknown>) => {
        delete ret.password;
        delete ret.confirmEmailOtp;
        delete ret.resetPasswordOtp;
        return ret;
      }
    }
  }
);

userSchema
  .virtual('username')
  .set(function (value: string) {
    const [firstName, ...rest] = value.trim().split(/\s+/);
    this.set({ firstName, lastName: rest.join(' ') });
  })
  .get(function (this: IUser) {
    return `${this.firstName} ${this.lastName}`;
  });

export const UserModel: Model<IUser> = model<IUser>('User', userSchema);

export type HUserDocument = HydratedDocument<IUser>;
