/** Só http(s): impede links `javascript:` salvos pelo painel. */
export const WEB_URL = /^https?:\/\/[^\s]+$/i;
export const LINK_URL = /^(https?:\/\/|mailto:)[^\s]+$/i;
/** Imagem enviada pelo painel (/uploads/...) ou URL externa. */
export const IMAGE_URL = /^(\/uploads\/[a-zA-Z0-9._-]+|https?:\/\/[^\s]+)$/;
