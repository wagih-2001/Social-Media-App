import type { Request, Response } from 'express';

import {
  FriendModel,
  FriendRequestStatusEnum
} from '../../DB/Models/friend.model';
import { UserModel } from '../../DB/Models/user.model';

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException
} from '../../Utils/response/error.response';

import type {
  ISendFriendRequestDTO,
  IGetReceivedRequestsDTO,
  IGetSentRequestsDTO,
  IAcceptFriendRequestDTO,
  IRejectFriendRequestDTO,
  ICancelFriendRequestDTO,
  IRemoveFriendDTO
} from './friend.dto';

class FriendService {
  constructor() {}

  // Send Friend Request
  sendFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const senderId = req.user?._id;

    if (!senderId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { receiverId } = req.body as ISendFriendRequestDTO;

    if (senderId.toString() === receiverId) {
      throw new BadRequestException(
        'You cannot send a friend request to yourself'
      );
    }

    const receiver = await UserModel.findById(receiverId);

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    // Check if they are already friends
    const sender = await UserModel.findById(senderId);

    if (!sender) {
      throw new NotFoundException('User not found');
    }

    const alreadyFriends = sender.friends.some(
      friendId => friendId.toString() === receiverId
    );

    if (alreadyFriends) {
      throw new ConflictException('You are already friends');
    }

    // Check if there is an existing pending request in the same direction
    const existingRequest = await FriendModel.findOne({
      sender: senderId,
      receiver: receiverId,
      status: FriendRequestStatusEnum.PENDING
    });

    if (existingRequest) {
      throw new ConflictException('Friend request already sent');
    }

    // Check if the receiver has already sent a request to the current user
    const reverseRequest = await FriendModel.findOne({
      sender: receiverId,
      receiver: senderId,
      status: FriendRequestStatusEnum.PENDING
    });

    if (reverseRequest) {
      // Accept the reverse request automatically
      reverseRequest.status = FriendRequestStatusEnum.ACCEPTED;
      await reverseRequest.save();

      await Promise.all([
        UserModel.updateOne(
          { _id: senderId },
          { $addToSet: { friends: receiverId } }
        ),
        UserModel.updateOne(
          { _id: receiverId },
          { $addToSet: { friends: senderId } }
        )
      ]);

      return res.status(200).json({
        statusCode: 200,
        message: 'Friend request accepted. You are now friends',
        data: reverseRequest
      });
    }

    const friendRequest = await FriendModel.create({
      sender: senderId,
      receiver: receiverId
    });

    await friendRequest.populate([
      {
        path: 'sender',
        select: 'firstName lastName profileImage'
      },
      {
        path: 'receiver',
        select: 'firstName lastName profileImage'
      }
    ]);

    return res.status(201).json({
      statusCode: 201,
      message: 'Friend request sent successfully',
      data: friendRequest
    });
  };

  // Get Received Friend Requests
  getReceivedRequests = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { page, limit } = req.query as unknown as IGetReceivedRequestsDTO;

    const skip = (page - 1) * limit;

    const [requests, totalRequests] = await Promise.all([
      FriendModel.find({
        receiver: userId,
        status: FriendRequestStatusEnum.PENDING
      })
        .populate('sender', 'firstName lastName profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      FriendModel.countDocuments({
        receiver: userId,
        status: FriendRequestStatusEnum.PENDING
      })
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Received friend requests fetched successfully',
      data: {
        requests,
        pagination: {
          totalRequests,
          currentPage: page,
          limit,
          totalPages: Math.ceil(totalRequests / limit)
        }
      }
    });
  };

  // Get Sent Friend Requests
  getSentRequests = async (req: Request, res: Response): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { page, limit } = req.query as unknown as IGetSentRequestsDTO;

    const skip = (page - 1) * limit;

    const [requests, totalRequests] = await Promise.all([
      FriendModel.find({
        sender: userId,
        status: FriendRequestStatusEnum.PENDING
      })
        .populate('receiver', 'firstName lastName profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      FriendModel.countDocuments({
        sender: userId,
        status: FriendRequestStatusEnum.PENDING
      })
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Sent friend requests fetched successfully',
      data: {
        requests,
        pagination: {
          totalRequests,
          currentPage: page,
          limit,
          totalPages: Math.ceil(totalRequests / limit)
        }
      }
    });
  };

  // Accept Friend Request
  acceptFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { requestId } = req.params as unknown as IAcceptFriendRequestDTO;

    const friendRequest = await FriendModel.findOne({
      _id: requestId,
      receiver: userId,
      status: FriendRequestStatusEnum.PENDING
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    const senderId = friendRequest.sender;

    // Update request status
    friendRequest.status = FriendRequestStatusEnum.ACCEPTED;
    await friendRequest.save();

    // Add both users to each other's friends list
    await Promise.all([
      UserModel.updateOne(
        { _id: userId },
        { $addToSet: { friends: senderId } }
      ),
      UserModel.updateOne({ _id: senderId }, { $addToSet: { friends: userId } })
    ]);

    await friendRequest.populate([
      {
        path: 'sender',
        select: 'firstName lastName profileImage'
      },
      {
        path: 'receiver',
        select: 'firstName lastName profileImage'
      }
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Friend request accepted successfully',
      data: friendRequest
    });
  };

  // Reject Friend Request
  rejectFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { requestId } = req.params as unknown as IRejectFriendRequestDTO;

    const friendRequest = await FriendModel.findOne({
      _id: requestId,
      receiver: userId,
      status: FriendRequestStatusEnum.PENDING
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    friendRequest.status = FriendRequestStatusEnum.REJECTED;
    await friendRequest.save();

    return res.status(200).json({
      statusCode: 200,
      message: 'Friend request rejected successfully',
      data: friendRequest
    });
  };

  // Cancel Friend Request
  cancelFriendRequest = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { requestId } = req.params as unknown as ICancelFriendRequestDTO;

    const friendRequest = await FriendModel.findOne({
      _id: requestId,
      sender: userId,
      status: FriendRequestStatusEnum.PENDING
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    await friendRequest.deleteOne();

    return res.status(200).json({
      statusCode: 200,
      message: 'Friend request cancelled successfully',
      data: null
    });
  };

  // Remove Friend
  removeFriend = async (req: Request, res: Response): Promise<Response> => {
    const userId = req.user?._id;

    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const { friendId } = req.params as unknown as IRemoveFriendDTO;

    if (userId.toString() === friendId) {
      throw new BadRequestException('Invalid friend ID');
    }

    const friend = await UserModel.findById(friendId);

    if (!friend) {
      throw new NotFoundException('User not found');
    }

    const user = await UserModel.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isFriend = user.friends.some(id => id.toString() === friendId);

    if (!isFriend) {
      throw new BadRequestException('This user is not your friend');
    }

    // Remove each user from the other's friends list
    await Promise.all([
      UserModel.updateOne({ _id: userId }, { $pull: { friends: friendId } }),
      UserModel.updateOne({ _id: friendId }, { $pull: { friends: userId } })
    ]);

    return res.status(200).json({
      statusCode: 200,
      message: 'Friend removed successfully',
      data: null
    });
  };
}

export default new FriendService();
