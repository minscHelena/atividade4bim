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
exports.MovimentacoesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const movimentacaoInclude = {
    produto: {
        include: {
            categoria: {
                select: {
                    id: true,
                    nome: true,
                },
            },
        },
    },
};
let MovimentacoesService = class MovimentacoesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll() {
        return this.prisma.movimentacao.findMany({
            orderBy: [{ criadoEm: 'desc' }, { id: 'desc' }],
            include: movimentacaoInclude,
        });
    }
    create(dto) {
        return this.prisma.$transaction(async (tx) => {
            const produto = await tx.produto.findUnique({
                where: { id: dto.produtoId },
            });
            if (!produto) {
                throw new common_1.NotFoundException(`Produto ${dto.produtoId} não encontrado`);
            }
            if (dto.tipo === client_1.TipoMovimentacao.SAIDA &&
                produto.quantidade < dto.quantidade) {
                throw new common_1.BadRequestException(`Estoque insuficiente. Disponível: ${produto.quantidade}, solicitado: ${dto.quantidade}`);
            }
            await tx.produto.update({
                where: { id: produto.id },
                data: {
                    quantidade: dto.tipo === client_1.TipoMovimentacao.ENTRADA
                        ? { increment: dto.quantidade }
                        : { decrement: dto.quantidade },
                },
            });
            return tx.movimentacao.create({
                data: {
                    produtoId: produto.id,
                    tipo: dto.tipo,
                    quantidade: dto.quantidade,
                },
                include: movimentacaoInclude,
            });
        });
    }
};
exports.MovimentacoesService = MovimentacoesService;
exports.MovimentacoesService = MovimentacoesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MovimentacoesService);
//# sourceMappingURL=movimentacoes.service.js.map