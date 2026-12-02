/**
 * Extrai "AAAA-MM-DD" de uma data ISO ou string para usar em <input type="date">.
 */
export function extrairDataInput(dataValor) {
  if (!dataValor) return '';
  return String(dataValor).slice(0, 10);
}

/**
 * Formata uma data no padrão brasileiro DD/MM/AAAA sem sofrer deslocamento de fuso horário.
 */
export function formatarDataBrasil(dataValor) {
  const isoCurta = extrairDataInput(dataValor);
  if (!isoCurta || isoCurta.length !== 10) return '';
  const [ano, mes, dia] = isoCurta.split('-');
  return `${dia}/${mes}/${ano}`;
}

/**
 * Verifica se uma data prevista (AAAA-MM-DD) já passou em relação à data de hoje.
 */
export function estaAtrasada(dataValor, status) {
  if (!dataValor || status === 'concluida') return false;
  const isoCurta = extrairDataInput(dataValor);
  if (!isoCurta) return false;

  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  const hojeIso = `${ano}-${mes}-${dia}`;

  return isoCurta < hojeIso;
}
