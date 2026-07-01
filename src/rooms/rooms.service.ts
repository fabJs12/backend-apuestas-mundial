import { ConflictException, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import * as crypto from 'crypto';

@Injectable()
export class RoomsService {
  constructor(private readonly prisma: PrismaService) {}

  async createRoom(ownerId: number, dto: CreateRoomDto) {
    const code = this.generateInviteCode();

    // Create room
    const room = await this.prisma.room.create({
      data: {
        name: dto.name,
        code,
        ownerId,
      },
    });

    // Automatically join as owner
    await this.prisma.roomMember.create({
      data: {
        roomId: room.id,
        userId: ownerId,
      },
    });

    return room;
  }

  async joinRoom(userId: number, code: string) {
    const upperCode = code.toUpperCase().trim();
    
    // Find room by invite code
    const room = await this.prisma.room.findUnique({
      where: { code: upperCode },
    });

    if (!room) {
      throw new NotFoundException(`Room with invite code "${upperCode}" not found`);
    }

    // Check if already a member
    const existingMember = await this.prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('You are already a member of this room');
    }

    // Register membership
    const membership = await this.prisma.roomMember.create({
      data: {
        roomId: room.id,
        userId,
      },
      include: {
        room: true,
      },
    });

    return {
      message: `Successfully joined room "${room.name}"`,
      room: membership.room,
    };
  }

  async getMyRooms(userId: number) {
    return this.prisma.room.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
    });
  }

  async getRoomDetails(userId: number, roomId: number) {
    // Verify membership first
    const membership = await this.prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId,
          userId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException('You must be a member of this room to view its leaderboard');
    }

    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                points: true,
              },
            },
          },
        },
      },
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${roomId} not found`);
    }

    // Sort members by user points descending to get the leaderboard
    const membersLeaderboard = room.members
      .map(m => ({
        userId: m.user.id,
        username: m.user.username,
        points: m.user.points,
        joinedAt: m.joinedAt,
      }))
      .sort((a, b) => b.points - a.points)
      .map((user, index) => ({
        rank: index + 1,
        ...user,
      }));

    return {
      id: room.id,
      name: room.name,
      code: room.code,
      owner: room.owner,
      leaderboard: membersLeaderboard,
      createdAt: room.createdAt,
    };
  }

  private generateInviteCode(): string {
    // Generates a 6-character random hex uppercase code
    return crypto.randomBytes(3).toString('hex').toUpperCase();
  }
}
