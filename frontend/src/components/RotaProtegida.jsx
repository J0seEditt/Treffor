import { Navigate } from 'react-router-dom';

/**
 * Garante que apenas usuários autenticados acessem as páginas internas.
 */
export default function RotaProtegida({ usuario, children }) {
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
