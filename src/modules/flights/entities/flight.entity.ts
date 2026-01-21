import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Flight {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    source: string;

    @Column()
    destination: string;

    @Column()
    departureTime: Date;

    @Column()
    arrivalTime: Date;

    @Column('decimal')
    price: number;

    @Column('int')
    totalSeats: number;

    @Column('int')
    availableSeats: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
