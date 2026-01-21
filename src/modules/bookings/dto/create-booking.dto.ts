import { IsString, IsNumber, Min } from 'class-validator';

export class CreateBookingDto {
    @IsString()
    flightId: string;

    @IsNumber()
    @Min(1)
    seatCount: number;

    @IsString()
    idempotencyKey: string;
}
