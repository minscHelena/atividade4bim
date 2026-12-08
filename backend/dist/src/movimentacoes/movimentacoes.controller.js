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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovimentacoesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_movimentacao_dto_1 = require("./dto/create-movimentacao.dto");
const movimentacoes_service_1 = require("./movimentacoes.service");
let MovimentacoesController = class MovimentacoesController {
    movimentacoesService;
    constructor(movimentacoesService) {
        this.movimentacoesService = movimentacoesService;
    }
    findAll() {
        return this.movimentacoesService.findAll();
    }
    create(createMovimentacaoDto) {
        return this.movimentacoesService.create(createMovimentacaoDto);
    }
};
exports.MovimentacoesController = MovimentacoesController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Listar histórico de movimentações da mais recente para a mais antiga',
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Histórico de movimentações com produto e categoria',
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MovimentacoesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Registrar uma movimentação de entrada ou saída' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Movimentação registrada com estoque atualizado',
    }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dados inválidos ou estoque insuficiente',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Produto não encontrado' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_movimentacao_dto_1.CreateMovimentacaoDto]),
    __metadata("design:returntype", void 0)
], MovimentacoesController.prototype, "create", null);
exports.MovimentacoesController = MovimentacoesController = __decorate([
    (0, swagger_1.ApiTags)('movimentacoes'),
    (0, common_1.Controller)('movimentacoes'),
    __metadata("design:paramtypes", [movimentacoes_service_1.MovimentacoesService])
], MovimentacoesController);
//# sourceMappingURL=movimentacoes.controller.js.map