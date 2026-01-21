import { IsString, IsDateString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateFlightDto {
    @IsString()
    source: string;

    @IsString()
    destination: string;

    @IsDateString()
    departureTime: string;

    @IsDateString()
    arrivalTime: string;

    @IsNumber()
    @Min(0)
    @Type(() => Number)
    price: number;

    @IsNumber()
    @Min(1)
    @Type(() => Number)
    totalSeats: number;
}
