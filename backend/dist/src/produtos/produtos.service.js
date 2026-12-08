"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProdutosService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const categoriaSelect = {
    select: {
        id: true,
        nome: true,
    },
};
let ProdutosService = class ProdutosService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.produto.findMany({
            orderBy: { nome: 'asc' },
            include: { categoria: categoriaSelect },
        });
    }
    async findOne(id) {
        const produto = await this.prisma.produto.findUnique({
            where: { id },
            include: { categoria: categoriaSelect },
        });
        if (!produto) {
            throw new common_1.NotFoundException(`Produto ${id} não encontrado`);
        }
        return produto;
    }
    async create(dto) {
        const categoria = await this.prisma.categoria.findUnique({
            where: { id: dto.categoriaId },
        });
        if (!categoria) {
            throw new common_1.NotFoundException(`Categoria ${dto.categoriaId} não encontrada`);
        }
        return this.prisma.produto.create({
            data: {
                nome: dto.nome,
                preco: dto.preco,
                quantidade: dto.quantidade,
                categoriaId: dto.categoriaId,
            },
            include: { categoria: categoriaSelect },
        });
    }
    async remove(id) {
        const produto = await this.prisma.produto.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { movimentacoes: true },
                },
            },
        });
        if (!produto) {
            throw new common_1.NotFoundException(`Produto ${id} não encontrado`);
        }
        if (produto._count.movimentacoes > 0) {
            throw new common_1.ConflictException('Não é possível remover um produto que já possui movimentações registradas');
        }
        try {
            return await this.prisma.produto.delete({
                where: { id },
                include: { categoria: categoriaSelect },
            });
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2003') {
                throw new common_1.ConflictException('Não é possível remover um produto que já possui movimentações registradas');
            }
            throw error;
        }
    }
};
exports.ProdutosService = ProdutosService;
exports.ProdutosService = ProdutosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProdutosService);
//# sourceMappingURL=produtos.service.js.map