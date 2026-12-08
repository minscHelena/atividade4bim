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
exports.CreateMovimentacaoDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const class_validator_1 = require("class-validator");
class CreateMovimentacaoDto {
    produtoId;
    tipo;
    quantidade;
}
exports.CreateMovimentacaoDto = CreateMovimentacaoDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 1 }),
    (0, class_validator_1.IsNotEmpty)({ message: 'O produtoId é obrigatório' }),
    (0, class_validator_1.IsInt)({ message: 'O produtoId deve ser um número inteiro' }),
    __metadata("design:type", Number)
], CreateMovimentacaoDto.prototype, "produtoId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: client_1.TipoMovimentacao, example: client_1.TipoMovimentacao.ENTRADA }),
    (0, class_validator_1.IsNotEmpty)({ message: 'O tipo é obrigatório' }),
    (0, class_validator_1.IsEnum)(client_1.TipoMovimentacao, { message: 'O tipo deve ser ENTRADA ou SAIDA' }),
    __metadata("design:type", String)
], CreateMovimentacaoDto.prototype, "tipo", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 5, minimum: 1 }),
    (0, class_validator_1.IsNotEmpty)({ message: 'A quantidade é obrigatória' }),
    (0, class_validator_1.IsInt)({ message: 'A quantidade deve ser um número inteiro' }),
    (0, class_validator_1.IsPositive)({ message: 'A quantidade deve ser maior que zero' }),
    __metadata("design:type", Number)
], CreateMovimentacaoDto.prototype, "quantidade", void 0);
//# sourceMappingURL=create-movimentacao.dto.js.map