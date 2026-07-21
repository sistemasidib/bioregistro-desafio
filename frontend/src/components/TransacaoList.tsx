import { useState, useEffect, FormEvent } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'
import { toast } from 'react-toastify'
import {
    listarTransacoes,
    criarTransacao,
    atualizarTransacao,
    deletarTransacao,
    listarTransacoesComFiltros,
    listarCategorias
} from '../services/api'
import { TransacaoDTO, CategoriaDTO, TransacaoFormData, TipoTransacao } from '../types'
import { paginar } from '../utils/paginacao'
import { formatarData } from '../utils/transacoes'

const ITENS_POR_PAGINA = 10

const FORM_INITIAL_STATE: TransacaoFormData = {
    descricao: '',
    valor: '',
    tipo: TipoTransacao.DESPESA,
    data: '',
    categoriaId: ''
}

function TransacaoList() {
    const [transacoes, setTransacoes] = useState<TransacaoDTO[]>([])
    const [categorias, setCategorias] = useState<CategoriaDTO[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [showModal, setShowModal] = useState<boolean>(false)
    const [editando, setEditando] = useState<TransacaoDTO | null>(null)
    const [filtroCategoria, setFiltroCategoria] = useState<string>('')
    const [filtroDataInicio, setFiltroDataInicio] = useState<string>('')
    const [filtroDataFim, setFiltroDataFim] = useState<string>('')
    const [paginaAtual, setPaginaAtual] = useState<number>(1)
    const [filtrando, setFiltrando] = useState<boolean>(false)

    const [form, setForm] = useState<TransacaoFormData>(FORM_INITIAL_STATE)

    useEffect(() => {
        carregarDados()
    }, [])

    useEffect(() => {
        setPaginaAtual(1)
    }, [filtroCategoria, filtroDataInicio, filtroDataFim])

    const carregarDados = async (): Promise<void> => {
        try {
            setLoading(true)
            const [transacoesRes, categoriasRes] = await Promise.all([
                listarTransacoes(),
                listarCategorias()
            ])
            setTransacoes(transacoesRes.data)
            setCategorias(categoriasRes.data)
        } catch (error) {
            console.error('Erro ao carregar dados:', error)
            toast.error('Erro ao carregar transações')
        } finally {
            setLoading(false)
        }
    }

    const aplicarFiltros = async (): Promise<void> => {
        if ((filtroDataInicio && !filtroDataFim) || (!filtroDataInicio && filtroDataFim)) {
            toast.error('Informe data início e data fim para filtrar por período')
            return
        }

        try {
            setFiltrando(true)
            const response = await listarTransacoesComFiltros({
                dataInicio: filtroDataInicio || undefined,
                dataFim: filtroDataFim || undefined,
                categoriaId: filtroCategoria ? parseInt(filtroCategoria) : undefined
            })
            setTransacoes(response.data)
            setPaginaAtual(1)
        } catch (error) {
            console.error('Erro ao filtrar transações:', error)
            toast.error('Erro ao filtrar transações')
        } finally {
            setFiltrando(false)
        }
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
        e.preventDefault()

        try {
            const dados = {
                descricao: form.descricao,
                valor: parseFloat(form.valor),
                tipo: form.tipo,
                data: form.data,
                categoriaId: form.categoriaId ? parseInt(form.categoriaId) : null
            }

            if (editando) {
                await atualizarTransacao(editando.id!, dados)
                toast.success('Transação atualizada!')
            } else {
                const response = await criarTransacao(dados)
                setTransacoes([...transacoes, response.data])
            }

            fecharModal()
            carregarDados()
        } catch (error: unknown) {
            console.error('Erro ao salvar:', error)
            const axiosError = error as { response?: { data?: { erro?: string } } }
            toast.error(axiosError.response?.data?.erro || 'Erro ao salvar transação')
        }
    }

    const handleEditar = (transacao: TransacaoDTO): void => {
        setEditando(transacao)
        setForm({
            descricao: transacao.descricao,
            valor: transacao.valor.toString(),
            tipo: transacao.tipo,
            data: transacao.data,
            categoriaId: transacao.categoriaId?.toString() || ''
        })
        setShowModal(true)
    }

    const handleDeletar = async (id: number): Promise<void> => {
        if (!window.confirm('Deseja realmente excluir esta transação?')) return

        try {
            await deletarTransacao(id)
            toast.success('Transação excluída!')
            carregarDados()
        } catch (error) {
            console.error('Erro ao deletar:', error)
            toast.error('Erro ao excluir transação')
        }
    }

    const fecharModal = (): void => {
        setShowModal(false)
        setEditando(null)
        setForm(FORM_INITIAL_STATE)
    }

    const formatarMoeda = (valor: number): string => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor || 0)
    }

    const paginacao = paginar(transacoes, paginaAtual, ITENS_POR_PAGINA)

    const limparFiltros = async (): Promise<void> => {
        setFiltroCategoria('')
        setFiltroDataInicio('')
        setFiltroDataFim('')
        setPaginaAtual(1)

        try {
            setFiltrando(true)
            const response = await listarTransacoes()
            setTransacoes(response.data)
        } catch (error) {
            console.error('Erro ao limpar filtros:', error)
            toast.error('Erro ao limpar filtros')
        } finally {
            setFiltrando(false)
        }
    }

    if (loading) {
        return (
            <div className="loading">
                <div className="loading-spinner"></div>
                Carregando transações...
            </div>
        )
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h2>Transações</h2>
                    <p className="subtitle">{transacoes.length} transações registradas</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <FiPlus /> Nova Transação
                </button>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div className="form-group">
                    <label>Categoria</label>
                    <select
                        className="form-control"
                        value={filtroCategoria}
                        onChange={(e) => setFiltroCategoria(e.target.value)}
                    >
                        <option value="">Todas</option>
                        {categorias.map(c => (
                            <option key={c.id} value={c.id}>{c.nome}</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label>Data Início</label>
                    <input
                        type="date"
                        className="form-control"
                        value={filtroDataInicio}
                        onChange={(e) => setFiltroDataInicio(e.target.value)}
                    />
                </div>
                <div className="form-group">
                    <label>Data Fim</label>
                    <input
                        type="date"
                        className="form-control"
                        value={filtroDataFim}
                        onChange={(e) => setFiltroDataFim(e.target.value)}
                    />
                </div>
                <button
                    className="btn btn-primary btn-sm"
                    onClick={aplicarFiltros}
                    disabled={filtrando}
                    style={{ marginBottom: '2px' }}
                >
                    {filtrando ? 'Filtrando...' : 'Filtrar'}
                </button>
                {(filtroCategoria || filtroDataInicio || filtroDataFim) && (
                    <button className="btn btn-secondary btn-sm" onClick={limparFiltros} style={{ marginBottom: '2px' }}>
                        <FiX /> Limpar
                    </button>
                )}
            </div>

            {/* Table */}
            {transacoes.length > 0 ? (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Descrição</th>
                                <th>Valor</th>
                                <th>Tipo</th>
                                <th>Data</th>
                                <th>Categoria</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginacao.itens.map((t) => (
                                <tr key={t.id}>
                                    <td>{t.descricao}</td>
                                    <td style={{ fontWeight: 600 }}>
                                        {formatarMoeda(t.valor)}
                                    </td>
                                    <td>
                                        <span className={`badge ${t.tipo === 'RECEITA' ? 'badge-receita' : 'badge-despesa'}`}>
                                            {t.tipo}
                                        </span>
                                    </td>
                                    <td>{formatarData(t.data)}</td>
                                    <td>
                                        <span className="badge badge-categoria">
                                            {t.categoriaNome || 'Sem categoria'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="actions">
                                            <button className="btn btn-secondary btn-sm" onClick={() => handleEditar(t)}>
                                                <FiEdit2 />
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeletar(t.id!)}>
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {paginacao.totalPaginas > 1 && (
                        <div className="pagination">
                            <span>
                                Página {paginacao.paginaAtual} de {paginacao.totalPaginas}
                            </span>
                            <div className="pagination-actions">
                                <button
                                    className="btn btn-secondary btn-sm"
                                    type="button"
                                    disabled={paginacao.paginaAtual === 1}
                                    onClick={() => setPaginaAtual(paginacao.paginaAtual - 1)}
                                >
                                    Anterior
                                </button>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    type="button"
                                    disabled={paginacao.paginaAtual === paginacao.totalPaginas}
                                    onClick={() => setPaginaAtual(paginacao.paginaAtual + 1)}
                                >
                                    Próxima
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="empty-state">
                    <div className="empty-icon">💸</div>
                    <h3>Nenhuma transação encontrada</h3>
                    <p>Adicione sua primeira transação clicando no botão acima</p>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && fecharModal()}>
                    <div className="modal">
                        <div className="modal-header">
                            <h3>{editando ? 'Editar Transação' : 'Nova Transação'}</h3>
                            <button className="modal-close" onClick={fecharModal}><FiX /></button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Descrição *</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Ex: Supermercado, Salário..."
                                    value={form.descricao}
                                    onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                                    required
                                    minLength={3}
                                />
                            </div>

                            <div className="form-group">
                                <label>Valor *</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0.01"
                                    value={form.valor}
                                    onChange={(e) => setForm({ ...form, valor: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Tipo *</label>
                                <select
                                    className="form-control"
                                    value={form.tipo}
                                    onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoTransacao })}
                                    required
                                >
                                    <option value={TipoTransacao.DESPESA}>Despesa</option>
                                    <option value={TipoTransacao.RECEITA}>Receita</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Data *</label>
                                <input
                                    type="date"
                                    className="form-control"
                                    value={form.data}
                                    onChange={(e) => setForm({ ...form, data: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Categoria</label>
                                <select
                                    className="form-control"
                                    value={form.categoriaId}
                                    onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categorias.map(c => (
                                        <option key={c.id} value={c.id}>{c.nome}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={fecharModal}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editando ? 'Atualizar' : 'Criar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default TransacaoList
