import { TipoMovimentacao } from '@prisma/client';
export declare class CreateMovimentacaoDto {
    produtoId: number;
    tipo: TipoMovimentacao;
    quantidade: number;
}
