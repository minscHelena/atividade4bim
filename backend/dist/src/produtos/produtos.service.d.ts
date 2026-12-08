import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
export declare class ProdutosService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): Prisma.PrismaPromise<({
        categoria: {
            id: number;
            nome: string;
        };
    } & {
        id: number;
        nome: string;
        quantidade: number;
        preco: number;
        categoriaId: number;
    })[]>;
    findOne(id: number): Promise<{
        categoria: {
            id: number;
            nome: string;
        };
    } & {
        id: number;
        nome: string;
        quantidade: number;
        preco: number;
        categoriaId: number;
    }>;
    create(dto: CreateProdutoDto): Promise<{
        categoria: {
            id: number;
            nome: string;
        };
    } & {
        id: number;
        nome: string;
        quantidade: number;
        preco: number;
        categoriaId: number;
    }>;
    remove(id: number): Promise<{
        categoria: {
            id: number;
            nome: string;
        };
    } & {
        id: number;
        nome: string;
        quantidade: number;
        preco: number;
        categoriaId: number;
    }>;
}
