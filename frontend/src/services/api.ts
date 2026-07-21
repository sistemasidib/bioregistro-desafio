import axios, { AxiosResponse } from 'axios';
import { TransacaoDTO, CategoriaDTO, ResumoFinanceiroDTO } from '../types';
import { getApiBaseUrl } from '../config/api';

const API_BASE_URL = getApiBaseUrl();

const ROUTES = {
    transacoes: '/transacoes',
    categorias: '/categorias',
} as const;

interface TransacaoFiltros {
    dataInicio?: string;
    dataFim?: string;
    categoriaId?: number;
}

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// === Transações ===

export const listarTransacoes = (): Promise<AxiosResponse<TransacaoDTO[]>> => {
    return api.get(ROUTES.transacoes);
};

export const buscarTransacao = (id: number): Promise<AxiosResponse<TransacaoDTO>> => {
    return api.get(`${ROUTES.transacoes}/${id}`);
};

export const criarTransacao = (transacao: Omit<TransacaoDTO, 'id' | 'categoriaNome'>): Promise<AxiosResponse<TransacaoDTO>> => {
    return api.post(ROUTES.transacoes, transacao);
};

export const atualizarTransacao = (id: number, transacao: Omit<TransacaoDTO, 'id' | 'categoriaNome'>): Promise<AxiosResponse<TransacaoDTO>> => {
    return api.put(`${ROUTES.transacoes}/${id}`, transacao);
};

export const deletarTransacao = (id: number): Promise<AxiosResponse<void>> => {
    return api.delete(`${ROUTES.transacoes}/${id}`);
};

export const listarTransacoesPorPeriodo = (dataInicio: string, dataFim: string): Promise<AxiosResponse<TransacaoDTO[]>> => {
    return api.get(`${ROUTES.transacoes}/periodo?dataInicio=${dataInicio}&dataFim=${dataFim}`);
};

export const listarTransacoesPorCategoria = (categoriaId: number): Promise<AxiosResponse<TransacaoDTO[]>> => {
    return api.get(`${ROUTES.transacoes}/categoria/${categoriaId}`);
};

export const listarTransacoesComFiltros = (filtros: TransacaoFiltros): Promise<AxiosResponse<TransacaoDTO[]>> => {
    const params = new URLSearchParams();

    if (filtros.dataInicio) params.set('dataInicio', filtros.dataInicio);
    if (filtros.dataFim) params.set('dataFim', filtros.dataFim);
    if (filtros.categoriaId) params.set('categoriaId', filtros.categoriaId.toString());

    const query = params.toString();
    return api.get(`${ROUTES.transacoes}/filtro${query ? `?${query}` : ''}`);
};

export const obterResumoFinanceiro = (): Promise<AxiosResponse<ResumoFinanceiroDTO>> => {
    return api.get(`${ROUTES.transacoes}/resumo`);
};

// === Categorias ===

export const listarCategorias = (): Promise<AxiosResponse<CategoriaDTO[]>> => {
    return api.get(ROUTES.categorias);
};

export const criarCategoria = (categoria: Omit<CategoriaDTO, 'id'>): Promise<AxiosResponse<CategoriaDTO>> => {
    return api.post(ROUTES.categorias, categoria);
};

export const atualizarCategoria = (id: number, categoria: Omit<CategoriaDTO, 'id'>): Promise<AxiosResponse<CategoriaDTO>> => {
    return api.put(`${ROUTES.categorias}/${id}`, categoria);
};

export const deletarCategoria = (id: number): Promise<AxiosResponse<void>> => {
    return api.delete(`${ROUTES.categorias}/${id}`);
};

export default api;
