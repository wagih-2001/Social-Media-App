import { HydratedDocument, Model, model, Schema, Types } from 'mongoose';

import { generateHash } from '../../Utils/security/hashing.security';
import { decrypt, encrypt } from '../../Utils/security/encryption.security';

// Enums
export enum GenderEnum {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}

export enum RoleEnum {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum OTPTypeEnum {
  CONFIRM_EMAIL = 'confirmEmail',
  FORGET_PASSWORD = 'forgetPassword'
}

// Interfaces
export interface IImage {
  secure_url: string;
  public_id: string;
}

export interface IOTP {
  code: string;
  type: OTPTypeEnum;
  expiresIn: Date;
}

export interface IUser {
  _id: Types.ObjectId;

  firstName: string;
  lastName: string;
  username: string;

  email: string;

  otp?: IOTP[];
  confirmEmailAt?: Date;

  password: string;

  phone: string;
  address?: string;
  profileImage?: IImage;

  DOB: Date;
  gender: GenderEnum;
  role: RoleEnum;

  isConfirmed: boolean;
  deletedAt: Date | null;
  changeCredentialTime: Date | null;
  friends: Types.ObjectId[];

  isOnline: boolean;
  lastSeen: Date | null;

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

// OTP Schema
const otpSchema = new Schema<IOTP>(
  {
    code: {
      type: String,
      required: true,
      select: false
    },

    type: {
      type: String,
      enum: Object.values(OTPTypeEnum),
      required: true
    },

    expiresIn: {
      type: Date,
      required: true
    }
  },
  {
    _id: false
  }
);

// User Schema
export const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },

    otp: {
      type: [otpSchema],
      default: []
    },

    confirmEmailAt: {
      type: Date
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    DOB: {
      type: Date,
      required: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },
    friends: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      default: []
    },
    address: {
      type: String,
      trim: true
    },

    profileImage: {
      type: imageSchema
    },

    gender: {
      type: String,
      enum: Object.values(GenderEnum),
      required: true
    },
    isOnline: {
      type: Boolean,
      default: false
    },

    lastSeen: {
      type: Date,
      default: null
    },
    isConfirmed: {
      type: Boolean,
      default: false
    },

    deletedAt: {
      type: Date,
      default: null
    },
    changeCredentialTime: {
      type: Date,
      default: null
    },
    role: {
      type: String,
      enum: Object.values(RoleEnum),
      default: RoleEnum.USER
    }
  },
  {
    timestamps: true,

    toObject: {
      virtuals: true
    },

    toJSON: {
      virtuals: true,

      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret.password;
        delete ret.otp;

        return ret;
      }
    }
  }
);

// Virtual Username
userSchema.virtual('username').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Password Hashing & Phone Encryption
userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await generateHash(this.password);
  }

  if (this.isModified('phone')) {
    this.phone = encrypt(this.phone);
  }
});

// Phone Decryption After Reading
userSchema.post('init', function (doc) {
  if (doc.phone) {
    doc.phone = decrypt(doc.phone);
  }
});

// Model
export const UserModel: Model<IUser> = model<IUser>('User', userSchema);

// Document Type
export type HUserDocument = HydratedDocument<IUser>;
