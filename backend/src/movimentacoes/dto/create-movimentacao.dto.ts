import { ApiProperty } from '@nestjs/swagger';
import { TipoMovimentacao } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class CreateMovimentacaoDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'O produtoId é obrigatório' })
  @IsInt({ message: 'O produtoId deve ser um número inteiro' })
  produtoId: number;

  @ApiProperty({ enum: TipoMovimentacao, example: TipoMovimentacao.ENTRADA })
  @IsNotEmpty({ message: 'O tipo é obrigatório' })
  @IsEnum(TipoMovimentacao, { message: 'O tipo deve ser ENTRADA ou SAIDA' })
  tipo: TipoMovimentacao;

  @ApiProperty({ example: 5, minimum: 1 })
  @IsNotEmpty({ message: 'A quantidade é obrigatória' })
  @IsInt({ message: 'A quantidade deve ser um número inteiro' })
  @IsPositive({ message: 'A quantidade deve ser maior que zero' })
  quantidade: number;
}
