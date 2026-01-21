import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Flight } from '../../flights/entities/flight.entity';
import { BookingStatus } from '../../../common/enums/booking-status.enum';

@Entity()
export class Booking {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column()
    userId: string;

    @ManyToOne(() => Flight)
    @JoinColumn({ name: 'flightId' })
    flight: Flight;

    @Column()
    flightId: string;

    @Column('int')
    seatCount: number;

    @Column('decimal')
    totalCost: number;

    @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.TEMPORARY_HOLD })
    status: BookingStatus;

    @Column({ unique: true })
    idempotencyKey: string;

    @Column({ type: 'timestamp', nullable: true })
    expiresAt: Date;

    @CreateDateColumn()
    createdAt: Date;
}
