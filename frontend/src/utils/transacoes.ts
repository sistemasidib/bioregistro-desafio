export interface TransacaoOrdenavel {
    id?: number;
    data: string;
}

export const obterUltimasTransacoes = <T extends TransacaoOrdenavel>(transacoes: T[]): T[] => {
    return [...transacoes]
        .sort((a, b) => {
            const comparacaoData = b.data.localeCompare(a.data);

            if (comparacaoData !== 0) {
                return comparacaoData;
            }

            return (b.id ?? 0) - (a.id ?? 0);
        })
        .slice(0, 5);
};

export const formatarData = (data: string): string => {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
};
