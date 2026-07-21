export interface ResultadoPaginacao<T> {
    itens: T[]
    paginaAtual: number
    totalPaginas: number
    totalItens: number
}

export const paginar = <T>(itens: T[], pagina: number, itensPorPagina: number): ResultadoPaginacao<T> => {
    const totalItens = itens.length
    const totalPaginas = Math.max(1, Math.ceil(totalItens / itensPorPagina))
    const paginaAtual = Math.min(Math.max(1, pagina), totalPaginas)
    const inicio = (paginaAtual - 1) * itensPorPagina

    return {
        itens: itens.slice(inicio, inicio + itensPorPagina),
        paginaAtual,
        totalPaginas,
        totalItens
    }
}
