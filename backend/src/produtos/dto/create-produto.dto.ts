import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateProdutoDto {
  @ApiProperty({ example: 'Suco de Uva', minLength: 2 })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'O nome deve ser um texto' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @MinLength(2, { message: 'O nome deve ter no mínimo 2 caracteres' })
  nome: string;

  @ApiProperty({ example: 6.0, minimum: 0.01 })
  @IsNotEmpty({ message: 'O preço é obrigatório' })
  @IsNumber(
    { allowNaN: false, allowInfinity: false },
    { message: 'O preço deve ser numérico' },
  )
  @IsPositive({ message: 'O preço deve ser maior que zero' })
  preco: number;

  @ApiProperty({ example: 10, minimum: 0 })
  @IsNotEmpty({ message: 'A quantidade é obrigatória' })
  @IsInt({ message: 'A quantidade deve ser um número inteiro' })
  @Min(0, { message: 'A quantidade deve ser maior ou igual a zero' })
  quantidade: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty({ message: 'O categoriaId é obrigatório' })
  @IsInt({ message: 'O categoriaId deve ser um número inteiro' })
  categoriaId: number;
}
