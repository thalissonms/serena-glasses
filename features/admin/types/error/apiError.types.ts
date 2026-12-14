/**
 * Types: apiError — contrato padrão de erro client-side para services do admin.
 *
 * Carrega HTTP status e mensagem tratada para exibição inline ou via toast.
 *
 * Usado em: services e hooks do admin, isApiError.
 */
export interface ApiError {
  status: number;
  message: string;
}
