import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { TransfersService } from '../../libs/transfers/transfers/transfers.service';
import {
  CreateTransferInput,
  TransferResult,
} from '../../libs/transfers/transfers/transfers.types';
import { CreateTransferRequest } from './api/requests/create-transfer.request';
import { CreateTransferResponse } from './api/responses/create-transfer.response';
import { GetTransferResponse } from './api/responses/get-transfer.response';
import { RateLimitGuard } from './guards/rate-limit.guard';
import { CustomExceptionFilter } from './filters/exception.filter';

@UseFilters(CustomExceptionFilter)
@Controller('transfers')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(RateLimitGuard)
  async create(
    @Body() body: CreateTransferRequest,
  ): Promise<CreateTransferResponse> {
    const input: CreateTransferInput = {
      senderId: body.sender_id,
      receiverId: body.receiver_id,
      amount: body.amount,
      currency: body.currency,
      referenceId: body.reference_id,
    };
    const result = await this.transfersService.initiateTransfer(input);
    return this.toCreateResponse(result);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<GetTransferResponse> {
    const result = await this.transfersService.findOne(id);
    return this.toGetResponse(result);
  }

  private toCreateResponse(result: TransferResult): CreateTransferResponse {
    return {
      transfer_id: result.transferId,
      status: result.status,
      created_at: result.createdAt.toISOString(),
    };
  }

  private toGetResponse(result: TransferResult): GetTransferResponse {
    return {
      transfer_id: result.transferId,
      status: result.status,
      sender_id: result.senderId,
      receiver_id: result.receiverId,
      amount: result.amount,
      currency: result.currency,
      reference_id: result.referenceId,
      created_at: result.createdAt.toISOString(),
      updated_at: result.updatedAt.toISOString(),
    };
  }
}
