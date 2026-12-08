import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^-?\d+$/.test(value)) {
      throw new BadRequestException('O id deve ser um número inteiro válido');
    }

    const parsed = Number(value);
    if (
      !Number.isSafeInteger(parsed) ||
      parsed < -2147483648 ||
      parsed > 2147483647
    ) {
      throw new BadRequestException('O id deve ser um número inteiro válido');
    }

    return parsed;
  }
}
