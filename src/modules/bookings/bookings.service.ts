import { Injectable, BadRequestException, NotFoundException, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { Booking } from './entities/booking.entity';
import { Flight } from '../flights/entities/flight.entity';
import { BookingStatus } from '../../common/enums/booking-status.enum';
import Redis from 'ioredis';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class BookingsService {
  constructor(
    private dataSource: DataSource,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) { }

  async create(userId: string, createBookingDto: CreateBookingDto) {
    const { flightId, seatCount, idempotencyKey } = createBookingDto;

    // Check for existing booking (Idempotency)
    const existingBooking = await this.dataSource.getRepository(Booking).findOneBy({ idempotencyKey });
    if (existingBooking) {
      if (existingBooking.userId !== userId) {
        throw new BadRequestException('Idempotency key mismatch');
      }
      return existingBooking;
    }

    const lockKey = `lock:flight:${flightId}`;
    const ttl = 5000; // 5 seconds
    const lockValue = Date.now().toString();

    // Acquire Redis Lock
    // NX: Set if Not Exists
    // PX: Expire in N milliseconds
    const acquired = await this.redis.set(lockKey, lockValue, 'PX', ttl, 'NX');
    if (!acquired) {
      throw new BadRequestException('System is busy, please try again momentarily');
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        // Find Flight (No DB Lock needed now, we are covered by Redis)
        const flight = await manager.findOne(Flight, {
          where: { id: flightId },
        });

        if (!flight) {
          throw new NotFoundException('Flight not found');
        }

        if (flight.availableSeats < seatCount) {
          throw new BadRequestException('Not enough seats available');
        }

        // Decrement seats
        flight.availableSeats -= seatCount;
        await manager.save(flight);

        // Create Booking
        const booking = manager.create(Booking, {
          userId,
          flightId,
          seatCount,
          totalCost: flight.price * seatCount,
          status: BookingStatus.TEMPORARY_HOLD,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
          idempotencyKey,
        });

        return manager.save(booking);
      });
    } finally {
      // Release Lock (only if we own it)
      // Strictly speaking, we should check if value matches, but for simple robust lock with short TTL, del is okay 
      // if we are confident we finished within TTL. 
      // For production-grade Redlock, we'd use a Lua script to check value.
      // Doing simple delete here for simplicity as per implementation plan.
      const currentValue = await this.redis.get(lockKey);
      if (currentValue === lockValue) {
        await this.redis.del(lockKey);
      }
    }
  }

  async confirm(id: string) {
    await this.dataSource.getRepository(Booking).update(id, {
      status: BookingStatus.CONFIRMED,
    });
    return this.findOne(id);
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    console.log('Running Expiration Job...');

    // Note: In a real distributed system, we should also use a Redis lock to ensure 
    // only ONE instance of the Cron job runs at a time.
    // However, for this specific logic (releasing seats), we need to lock per-flight if we are modifying flight seats.

    // We will fetch expired bookings first
    const expiredBookings = await this.dataSource.getRepository(Booking)
      .createQueryBuilder('booking')
      .where('booking.status = :status', { status: BookingStatus.TEMPORARY_HOLD })
      .andWhere('booking.expiresAt < :now', { now: new Date() })
      .leftJoinAndSelect('booking.flight', 'flight')
      .getMany();

    for (const booking of expiredBookings) {
      const lockKey = `lock:flight:${booking.flight.id}`;
      const ttl = 5000;
      const lockValue = `cron-${Date.now()}`;

      // Attempt to acquire lock for the flight to safely add seats back
      // If we can't get lock, we just skip this booking for this run and try next minute
      const acquired = await this.redis.set(lockKey, lockValue, 'PX', ttl, 'NX');

      if (acquired) {
        try {
          await this.dataSource.transaction(async (manager) => {
            console.log(`Expiring booking ${booking.id}`);
            booking.status = BookingStatus.EXPIRED;
            await manager.save(booking);

            const flight = await manager.findOne(Flight, { where: { id: booking.flight.id } });
            if (flight) {
              flight.availableSeats += booking.seatCount;
              await manager.save(flight);
            }
          });
        } catch (error) {
          console.error(`Failed to expire booking ${booking.id}`, error);
        } finally {
          const currentValue = await this.redis.get(lockKey);
          if (currentValue === lockValue) {
            await this.redis.del(lockKey);
          }
        }
      }
    }
  }

  async findAll() {
    return `This action returns all bookings`;
  }

  async findOne(id: string) {
    return `This action returns a #${id} booking`;
  }

  async update(id: string, updateBookingDto: UpdateBookingDto) {
    return `This action updates a #${id} booking`;
  }

  async remove(id: string) {
    return `This action removes a #${id} booking`;
  }
}
