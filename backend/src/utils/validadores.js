const mongoose = require('mongoose');

/**
 * Converte um valor (string ou número) para inteiro positivo válido.
 * Retorna null quando inválido (ex.: 'abc', 0, -5).
 */
function converterIdPositivo(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

/**
 * Verifica se uma string é um ObjectId válido do MongoDB.
 */
function ehObjectIdValido(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

module.exports = {
  converterIdPositivo,
  ehObjectIdValido
};
