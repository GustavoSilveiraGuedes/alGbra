import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { X, Plus, Pencil, Trash2, Search, Shield } from "lucide-react";

export function AdminCrudModal({ isOpen, tipo, onClose }) {
    const {
        user: usuarioLogado,
        getMateriasAdmin, criarMateria, atualizarMateria, deletarMateria,
        getConteudosAdmin, criarConteudo, atualizarConteudo, deletarConteudo,
        getFormulasAdmin, criarFormula, atualizarFormula, deletarFormula,
        getUsuariosAdmin, alternarAdminUsuario, deletarUsuarioAdmin
    } = useAuth();

    const [itens, setItens] = useState([]);
    const [listaConteudos, setListaConteudos] = useState([]);
    const [busca, setBusca] = useState("");

    const [modoFormulario, setModoFormulario] = useState(false);
    const [formulaEditandoId, setFormulaEditandoId] = useState(null);

    const [formData, setFormData] = useState({
        nomePT: "",
        aliasPT1: "",
        aliasPT2: "",
        conteudoId: "",
        numeroVariaveis: "",
        periodoEnsinado: "",
        seculo: "",
        autor: "",
        descricao: "",
        videoUrl: ""
    });
    const [imagemFile, setImagemFile] = useState(null);

    const [novoNome, setNovoNome] = useState("");
    const [novaMateriaId, setNovaMateriaId] = useState("");
    const [listaMaterias, setListaMaterias] = useState([]);

    const [editandoId, setEditandoId] = useState(null);
    const [nomeEditado, setNomeEditado] = useState("");
    const [materiaEditadaId, setMateriaEditadaId] = useState("");

    const titulos = {
        materia: "Matérias",
        conteudo: "Conteúdos",
        formula: "Fórmulas",
        usuario: "Gerenciamento de Usuários"
    };

    const carregarDados = useCallback(async () => {
        if (tipo === "materia") {
            const data = await getMateriasAdmin();
            setItens(data);
        } else if (tipo === "conteudo") {
            const [conteudosData, materiasData] = await Promise.all([
                getConteudosAdmin(),
                getMateriasAdmin()
            ]);
            setItens(conteudosData);
            setListaMaterias(materiasData);
        } else if (tipo === "formula") {
            const [formulasData, conteudosData] = await Promise.all([
                getFormulasAdmin(),
                getConteudosAdmin()
            ]);
            setItens(formulasData);
            setListaConteudos(conteudosData);
        } else if (tipo === "usuario") {
            if (typeof getUsuariosAdmin === "function") {
                const data = await getUsuariosAdmin();
                setItens(data || []);
            } else {
                setItens([]);
            }
        }
    }, [tipo, getMateriasAdmin, getConteudosAdmin, getFormulasAdmin, getUsuariosAdmin]);

    useEffect(() => {
        if (isOpen) {
            carregarDados();
            setNovoNome("");
            setNovaMateriaId("");
            setBusca("");
            setEditandoId(null);
            setModoFormulario(false);
            setFormulaEditandoId(null);
        }
    }, [isOpen, tipo, carregarDados]);

    if (!isOpen) return null;

    const handleCriarMateriaOuConteudo = async (e) => {
        e.preventDefault();
        if (!novoNome.trim()) return;

        let res;
        if (tipo === "materia") {
            res = await criarMateria(novoNome.trim());
        } else if (tipo === "conteudo") {
            res = await criarConteudo(novoNome.trim(), novaMateriaId ? Number(novaMateriaId) : null);
        }

        if (res.success) {
            setNovoNome("");
            setNovaMateriaId("");
            carregarDados();
        } else {
            alert(res.message);
        }
    };

    const handleSalvarFormula = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append("nomePT", formData.nomePT);
        data.append("aliasPT1", formData.aliasPT1 || "");
        data.append("aliasPT2", formData.aliasPT2 || "");
        data.append("conteudoId", formData.conteudoId);
        data.append("numeroVariaveis", formData.numeroVariaveis || "");
        data.append("periodoEnsinado", formData.periodoEnsinado);
        data.append("seculo", formData.seculo);
        data.append("autor", formData.autor || "");
        data.append("descricao", formData.descricao);
        data.append("videoUrl", formData.videoUrl);

        if (imagemFile) {
            data.append("imagem", imagemFile);
        }

        let res;
        if (formulaEditandoId) {
            res = await atualizarFormula(formulaEditandoId, data);
        } else {
            if (!imagemFile) {
                alert("A imagem da fórmula é obrigatória para o cadastro.");
                return;
            }
            res = await criarFormula(data);
        }

        if (res.success) {
            setModoFormulario(false);
            setFormulaEditandoId(null);
            setImagemFile(null);
            setFormData({
                nomePT: "", aliasPT1: "", aliasPT2: "", conteudoId: "",
                numeroVariaveis: "", periodoEnsinado: "", seculo: "", autor: "", descricao: "", videoUrl: ""
            });
            carregarDados();
        } else {
            alert(res.message);
        }
    };

    const handleSalvarEdicaoSimples = async (id) => {
        if (!nomeEditado.trim()) return;

        let res;
        if (tipo === "materia") {
            res = await atualizarMateria(id, nomeEditado.trim());
        } else if (tipo === "conteudo") {
            res = await atualizarConteudo(id, nomeEditado.trim(), materiaEditadaId ? Number(materiaEditadaId) : null);
        }

        if (res.success) {
            setEditandoId(null);
            setNomeEditado("");
            setMateriaEditadaId("");
            carregarDados();
        } else {
            alert(res.message);
        }
    };

    const handleAlternarAdmin = async (userId, statusAtual) => {
        if (!window.confirm("Deseja realmente tornar este usuário Administrador?")) return;

        if (typeof alternarAdminUsuario === "function") {
            const res = await alternarAdminUsuario(userId, !statusAtual);
            if (res && res.success) {
                carregarDados();
            } else {
                alert(res?.message || "Erro ao atualizar permissão do usuário.");
            }
        }
    };

    const handleApagar = async (id) => {
        if (!window.confirm("Deseja realmente excluir este item?")) return;

        let res;
        if (tipo === "materia") {
            res = await deletarMateria(id);
        } else if (tipo === "conteudo") {
            res = await deletarConteudo(id);
        } else if (tipo === "formula") {
            res = await deletarFormula(id);
        } else if (tipo === "usuario") {
            if (typeof deletarUsuarioAdmin === "function") {
                res = await deletarUsuarioAdmin(id);
            } else {
                res = { success: false, message: "Função não implementada no AuthContext." };
            }
        }

        if (res && res.success) {
            carregarDados();
        } else {
            alert(res?.message || "Erro ao excluir item.");
        }
    };

    const itensFiltrados = itens.filter(item => {
        const nomeItem = item.nome || item.nomePT || item.email || "";
        return nomeItem.toLowerCase().includes(busca.toLowerCase());
    });

    const asterisco = <span style={{ color: "#ff4b4b" }}>*</span>;

    // Separação em colunas: Esquerda (Admins), Direita (Comuns)
    const adminsList = itensFiltrados.filter(item => item.isAdmin);
    const comunsList = itensFiltrados.filter(item => !item.isAdmin);

    return (
        <div className="modal-overlay" style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="account-card" style={{ width: "100%", maxWidth: tipo === "formula" && modoFormulario ? "650px" : (tipo === "usuario" ? "750px" : "520px"), maxHeight: "90vh", display: "flex", flexDirection: "column" }}>

                {/* Cabeçalho */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="account-title m-0" style={{ fontSize: "1.3rem", textTransform: "capitalize" }}>
                        {tipo === "formula" && modoFormulario
                            ? (formulaEditandoId ? "Editar Fórmula" : "Nova Fórmula")
                            : `Gerenciar ${titulos[tipo] || "Itens"}`}
                    </h2>
                    <button onClick={onClose} style={{ background: "none", border: "none", color: "#a09fb0", cursor: "pointer" }}>
                        <X size={20} />
                    </button>
                </div>

                {/* Formulário de Fórmulas */}
                {tipo === "formula" && modoFormulario ? (
                    <form onSubmit={handleSalvarFormula} className="d-flex flex-column gap-3" style={{ overflowY: "auto", paddingRight: "4px", flex: 1 }}>
                        <div className="d-flex gap-2">
                            <div style={{ flex: 2 }}>
                                <label className="text-light small">Nome PT {asterisco}</label>
                                <input
                                    type="text"
                                    value={formData.nomePT}
                                    onChange={(e) => setFormData({ ...formData, nomePT: e.target.value })}
                                    style={inputStyle}
                                    required
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Conteúdo {asterisco}</label>
                                <select
                                    value={formData.conteudoId}
                                    onChange={(e) => setFormData({ ...formData, conteudoId: e.target.value })}
                                    style={inputStyle}
                                    required
                                >
                                    <option value="">Selecione...</option>
                                    {listaConteudos.map(c => (
                                        <option key={c.id} value={c.id}>{c.nome}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Alias PT 1</label>
                                <input
                                    type="text"
                                    value={formData.aliasPT1}
                                    onChange={(e) => setFormData({ ...formData, aliasPT1: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Alias PT 2</label>
                                <input
                                    type="text"
                                    value={formData.aliasPT2}
                                    onChange={(e) => setFormData({ ...formData, aliasPT2: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Nº Variáveis</label>
                                <input
                                    type="number"
                                    value={formData.numeroVariaveis}
                                    onChange={(e) => setFormData({ ...formData, numeroVariaveis: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Período Ensinado {asterisco}</label>
                                <input
                                    type="text"
                                    placeholder="Ex: 1EM"
                                    value={formData.periodoEnsinado}
                                    onChange={(e) => setFormData({ ...formData, periodoEnsinado: e.target.value })}
                                    style={inputStyle}
                                    required
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Século {asterisco}</label>
                                <input
                                    type="text"
                                    placeholder="Ex: XVII"
                                    value={formData.seculo}
                                    onChange={(e) => setFormData({ ...formData, seculo: e.target.value })}
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        </div>

                        <div className="d-flex gap-2">
                            <div style={{ flex: 1 }}>
                                <label className="text-light small">Autor</label>
                                <input
                                    type="text"
                                    value={formData.autor}
                                    onChange={(e) => setFormData({ ...formData, autor: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ flex: 2 }}>
                                <label className="text-light small">Vídeo URL (Embed) {asterisco}</label>
                                <input
                                    type="url"
                                    value={formData.videoUrl}
                                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-light small">Descrição {asterisco}</label>
                            <textarea
                                rows="3"
                                value={formData.descricao}
                                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                style={{ ...inputStyle, resize: "vertical" }}
                                required
                            />
                        </div>

                        <div>
                            <label className="text-light small">Imagem {!formulaEditandoId && asterisco}</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setImagemFile(e.target.files[0])}
                                style={{ ...inputStyle, padding: "6px" }}
                                required={!formulaEditandoId}
                            />
                        </div>

                        <div className="d-flex gap-2 mt-2">
                            <button
                                type="button"
                                onClick={() => setModoFormulario(false)}
                                className="btn btn-secondary flex-1"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn btn-success flex-1"
                            >
                                Salvar Fórmula
                            </button>
                        </div>
                    </form>
                ) : (
                    <>
                        {tipo !== "formula" && tipo !== "usuario" && (
                            <form onSubmit={handleCriarMateriaOuConteudo} className="d-flex flex-column gap-2 mb-3">
                                <div className="d-flex gap-2">
                                    <input
                                        type="text"
                                        value={novoNome}
                                        onChange={(e) => setNovoNome(e.target.value)}
                                        placeholder={`Nova(o) ${tipo}...`}
                                        style={{ flex: 1, padding: "8px 12px", borderRadius: "6px", backgroundColor: "#12131a", border: "1px solid #3d3566", color: "#fff" }}
                                        required
                                    />
                                    <button
                                        type="submit"
                                        title="Adicionar"
                                        style={{ backgroundColor: "#28a745", border: "none", borderRadius: "6px", width: "40px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", cursor: "pointer" }}
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>

                                {tipo === "conteudo" && (
                                    <select
                                        value={novaMateriaId}
                                        onChange={(e) => setNovaMateriaId(e.target.value)}
                                        style={{ padding: "8px 12px", borderRadius: "6px", backgroundColor: "#12131a", border: "1px solid #3d3566", color: "#fff", fontSize: "0.9rem" }}
                                        required
                                    >
                                        <option value="">Selecione a Matéria...</option>
                                        {listaMaterias.map(m => (
                                            <option key={m.id} value={m.id}>{m.nome}</option>
                                        ))}
                                    </select>
                                )}
                            </form>
                        )}

                        {tipo === "formula" && (
                            <button
                                onClick={() => {
                                    setFormulaEditandoId(null);
                                    setFormData({
                                        nomePT: "", aliasPT1: "", aliasPT2: "", conteudoId: "",
                                        numeroVariaveis: "", periodoEnsinado: "", seculo: "", autor: "", descricao: "", videoUrl: ""
                                    });
                                    setImagemFile(null);
                                    setModoFormulario(true);
                                }}
                                className="btn btn-success mb-3 d-flex align-items-center justify-content-center gap-2"
                            >
                                <Plus size={18} /> Adicionar Nova Fórmula
                            </button>
                        )}

                        <div className="position-relative mb-3">
                            <Search size={16} className="position-absolute text-secondary" style={{ top: "12px", left: "12px" }} />
                            <input
                                type="text"
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                                placeholder={tipo === "usuario" ? "Pesquisar por nome ou e-mail..." : "Pesquisar por nome..."}
                                style={{ width: "100%", padding: "8px 12px 8px 36px", borderRadius: "6px", backgroundColor: "#12131a", border: "1px solid #3d3566", color: "#fff", fontSize: "0.9rem" }}
                            />
                        </div>

                        {/* Layout em Duas Colunas para Usuários (Admins à Esquerda, Comuns à Direita) */}
                        {tipo === "usuario" ? (
                            <div className="d-flex gap-3" style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
                                {/* Coluna Esquerda: Administradores */}
                                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                                    <h6 className="text-warning text-center mb-1" style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px" }}>👑 Administradores ({adminsList.length})</h6>
                                    {adminsList.length === 0 ? (
                                        <p className="text-secondary text-center small py-3">Nenhum administrador encontrado.</p>
                                    ) : (
                                        adminsList.map((item) => {
                                            const isLoggedUser = usuarioLogado?.id === item.id;
                                            return (
                                                <div
                                                    key={item.id}
                                                    className="d-flex justify-content-between align-items-center p-3"
                                                    style={{ backgroundColor: "#12131a", border: "1px solid #3d3566", borderRadius: "8px" }}
                                                >
                                                    <div className="d-flex align-items-center gap-2">
                                                        {item.fotoUrl && (
                                                            <img
                                                                src={item.fotoUrl.startsWith("http") ? item.fotoUrl : `http://localhost:8080${item.fotoUrl}`}
                                                                alt={item.nome}
                                                                style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "50%", border: "1px solid #3d3566", backgroundColor: "#fff" }}
                                                                onError={(e) => { e.target.style.display = 'none'; }}
                                                            />
                                                        )}
                                                        <div>
                                                            <span className="text-light fw-medium d-block" style={{ fontSize: "0.9rem" }}>{item.nome}</span>
                                                            <small className="text-secondary" style={{ fontSize: "0.7rem" }}>{item.email}</small>
                                                        </div>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-1">
                                                        {/* Um admin NÃO pode alterar outro admin (nem a si próprio por segurança aqui) */}
                                                        {!isLoggedUser && (
                                                            <span className="text-secondary small" style={{ fontSize: "0.7rem", fontStyle: "italic" }}>Protegido</span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Coluna Direita: Usuários Comuns */}
                                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                                    <h6 className="text-success text-center mb-1" style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "1px" }}>👤 Usuários Comuns ({comunsList.length})</h6>
                                    {comunsList.length === 0 ? (
                                        <p className="text-secondary text-center small py-3">Nenhum usuário comum encontrado.</p>
                                    ) : (
                                        comunsList.map((item) => (
                                            <div
                                                key={item.id}
                                                className="d-flex justify-content-between align-items-center p-3"
                                                style={{ backgroundColor: "#12131a", border: "1px solid #3d3566", borderRadius: "8px" }}
                                            >
                                                <div className="d-flex align-items-center gap-2">
                                                    {item.fotoUrl && (
                                                        <img
                                                            src={item.fotoUrl.startsWith("http") ? item.fotoUrl : `http://localhost:8080${item.fotoUrl}`}
                                                            alt={item.nome}
                                                            style={{ width: "36px", height: "36px", objectFit: "cover", borderRadius: "50%", border: "1px solid #3d3566", backgroundColor: "#fff" }}
                                                            onError={(e) => { e.target.style.display = 'none'; }}
                                                        />
                                                    )}
                                                    <div>
                                                        <span className="text-light fw-medium d-block" style={{ fontSize: "0.9rem" }}>{item.nome}</span>
                                                        <small className="text-secondary" style={{ fontSize: "0.7rem" }}>{item.email}</small>
                                                    </div>
                                                </div>
                                                <div className="d-flex align-items-center gap-1">
                                                    {/* Botão Escudo Amarelo para tornar Admin */}
                                                    <button
                                                        onClick={() => handleAlternarAdmin(item.id, item.isAdmin)}
                                                        title="Tornar Administrador"
                                                        style={{ background: "none", border: "none", color: "#ffc107", cursor: "pointer", padding: "4px" }}
                                                    >
                                                        <Shield size={18} />
                                                    </button>
                                                    {/* Botão Lixeira Vermelha para excluir */}
                                                    <button
                                                        onClick={() => handleApagar(item.id)}
                                                        title="Excluir Usuário"
                                                        style={{ background: "none", border: "none", color: "#ff4d4d", cursor: "pointer", padding: "4px" }}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: "8px", paddingRight: "4px" }}>
                                {itensFiltrados.length === 0 ? (
                                    <p className="text-secondary text-center py-4">Nenhum registro encontrado.</p>
                                ) : (
                                    itensFiltrados.map((item) => {
                                        const nomeItem = item.nome || item.nomePT;
                                        return (
                                            <div
                                                key={item.id}
                                                className="d-flex justify-content-between align-items-center p-3"
                                                style={{ backgroundColor: "#12131a", border: "1px solid #3d3566", borderRadius: "8px" }}
                                            >
                                                {editandoId === item.id ? (
                                                    <div className="d-flex flex-column gap-2 flex-1 me-2">
                                                        <input
                                                            type="text"
                                                            value={nomeEditado}
                                                            onChange={(e) => setNomeEditado(e.target.value)}
                                                            style={{ padding: "4px 8px", borderRadius: "4px", backgroundColor: "#1c1d29", border: "1px solid #ff9600", color: "#fff" }}
                                                            autoFocus
                                                        />
                                                        {tipo === "conteudo" && (
                                                            <select
                                                                value={materiaEditadaId}
                                                                onChange={(e) => setMateriaEditadaId(e.target.value)}
                                                                style={{ padding: "4px 8px", borderRadius: "4px", backgroundColor: "#1c1d29", border: "1px solid #ff9600", color: "#fff", fontSize: "0.85rem" }}
                                                            >
                                                                <option value="">Selecione a Matéria...</option>
                                                                {listaMaterias.map(m => (
                                                                    <option key={m.id} value={m.id}>{m.nome}</option>
                                                                ))}
                                                            </select>
                                                        )}
                                                        <button
                                                            onClick={() => handleSalvarEdicaoSimples(item.id)}
                                                            className="btn btn-sm btn-warning py-0 px-2 align-self-start"
                                                            style={{ fontSize: "0.8rem" }}
                                                        >
                                                            Salvar Alterações
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="d-flex align-items-center gap-3">
                                                        {tipo === "formula" && item.imagemUrl && (
                                                            <img
                                                                src={item.imagemUrl}
                                                                alt={nomeItem}
                                                                style={{ width: "42px", height: "42px", objectFit: "cover", borderRadius: "6px", border: "1px solid #3d3566", backgroundColor: "#fff" }}
                                                            />
                                                        )}
                                                        <div>
                                                            <span className="text-light fw-medium d-block">{nomeItem}</span>
                                                            {tipo === "materia" && (
                                                                <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
                                                                    {item.totalConteudos} {item.totalConteudos === 1 ? "conteúdo vinculado" : "conteúdos vinculados"}
                                                                </small>
                                                            )}
                                                            {tipo === "conteudo" && (
                                                                <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
                                                                    Matéria: <strong className="text-light">{item.materiaNome}</strong> | {item.totalFormulas} fórmulas
                                                                </small>
                                                            )}
                                                            {tipo === "formula" && (
                                                                <small className="text-secondary" style={{ fontSize: "0.75rem" }}>
                                                                    Conteúdo: <strong className="text-light">{item.conteudo}</strong> ({item.materia})
                                                                </small>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {editandoId !== item.id && (
                                                    <div className="d-flex align-items-center gap-2">
                                                        <button
                                                            onClick={() => {
                                                                if (tipo === "formula") {
                                                                    setFormulaEditandoId(item.id);
                                                                    setFormData({
                                                                        nomePT: item.nomePT || "",
                                                                        aliasPT1: item.aliasPT1 || "",
                                                                        aliasPT2: item.aliasPT2 || "",
                                                                        conteudoId: item.conteudoId || "",
                                                                        numeroVariaveis: item.numeroVariaveis ?? "",
                                                                        periodoEnsinado: item.periodoEnsinado || "",
                                                                        seculo: item.seculo || "",
                                                                        autor: item.autor || "",
                                                                        descricao: item.descricao || "",
                                                                        videoUrl: item.videoUrl || ""
                                                                    });
                                                                    setImagemFile(null);
                                                                    setModoFormulario(true);
                                                                } else {
                                                                    setEditandoId(item.id);
                                                                    setNomeEditado(nomeItem);
                                                                    setMateriaEditadaId(item.materiaId || "");
                                                                }
                                                            }}
                                                            title="Editar"
                                                            style={{ background: "none", border: "none", color: "#ff9600", cursor: "pointer", padding: "4px" }}
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleApagar(item.id)}
                                                            title="Apagar"
                                                            style={{ background: "none", border: "none", color: "#ff4d4d", cursor: "pointer", padding: "4px" }}
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        )}
                    </>
                )}

            </div>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "8px 12px",
    borderRadius: "6px",
    backgroundColor: "#12131a",
    border: "1px solid #3d3566",
    color: "#fff",
    fontSize: "0.9rem",
    marginTop: "2px"
};