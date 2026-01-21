import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFlightDto } from './dto/create-flight.dto';
import { UpdateFlightDto } from './dto/update-flight.dto';
import { Flight } from './entities/flight.entity';

@Injectable()
export class FlightsService {
  constructor(
    @InjectRepository(Flight)
    private flightRepository: Repository<Flight>,
  ) { }

  async create(createFlightDto: CreateFlightDto): Promise<Flight> {
    const flight = this.flightRepository.create({
      ...createFlightDto,
      availableSeats: createFlightDto.totalSeats,
    });
    return this.flightRepository.save(flight);
  }

  async findAll(source?: string, destination?: string, date?: string): Promise<Flight[]> {
    const query = this.flightRepository.createQueryBuilder('flight');

    if (source) {
      query.andWhere('flight.source = :source', { source });
    }
    if (destination) {
      query.andWhere('flight.destination = :destination', { destination });
    }
    if (date) {
      // Assuming date is YYYY-MM-DD, filter by day
      query.andWhere('DATE(flight.departureTime) = :date', { date });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Flight> {
    const flight = await this.flightRepository.findOneBy({ id });
    if (!flight) {
      throw new NotFoundException(`Flight with ID ${id} not found`);
    }
    return flight;
  }

  async update(id: string, updateFlightDto: UpdateFlightDto): Promise<Flight> {
    await this.flightRepository.update(id, updateFlightDto);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const result = await this.flightRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Flight with ID ${id} not found`);
    }
  }
}
