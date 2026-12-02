/**
 * Extrai uma mensagem legível de erros de conexão (incluindo AggregateError do Node.js).
 */
function formatarErro(erro) {
  if (!erro) {
    return 'Erro desconhecido';
  }

  if (Array.isArray(erro.errors) && erro.errors.length > 0) {
    return erro.errors
      .map((item) => item.message || item.code || String(item))
      .join(' | ');
  }

  return erro.message || erro.code || String(erro);
}

module.exports = formatarErro;
