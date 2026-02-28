import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { TransfersService } from '../../libs/transfers/transfers.service';
import { CreateTransferRequest } from './api/requests/create-transfer.request';
import { CreateTransferResponse } from './api/responses/create-transfer.response';
import { GetTransferResponse } from './api/responses/get-transfer.response';

@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  create(@Body() body: CreateTransferRequest): Promise<CreateTransferResponse> {
    return this.transfersService.create(body);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<GetTransferResponse> {
    return this.transfersService.findOne(id);
  }
}
