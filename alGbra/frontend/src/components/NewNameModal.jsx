import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { X, UserCheck } from "lucide-react";

export function NewNameModal({ isOpen, user, onClose }) {
    const { atualizarNome } = useAuth();
    const [nome, setNome] = useState(user?.nome || "");
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setNome(user?.nome || "");
            setErro("");
            setEnviando(false);
        }
    }, [isOpen, user?.nome]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const nomeLimpo = nome.trim();

        if (nomeLimpo.length < 2 || nomeLimpo.length > 100) {
            setErro("O nome deve ter entre 2 e 100 caracteres.");
            return;
        }

        setErro("");
        setEnviando(true);

        const res = await atualizarNome(user.id, nomeLimpo);
        setEnviando(false);

        if (res.success) {
            onClose();
        } else {
            setErro(res.message || "Erro ao alterar o nome.");
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar modal"
                    style={{
                        position: "absolute",
                        top: "14px",
                        right: "14px",
                        background: "none",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                    }}
                >
                    <X size={20} />
                </button>

                <div className="modal-header-icon">
                    <UserCheck size={32} color="var(--color-accent)" />
                </div>

                <h3 className="modal-title">Alterar nome</h3>
                <p className="modal-description">
                    Digite o novo nome que será exibido no seu perfil e no ranking.
                </p>

                <form onSubmit={handleSubmit} style={{ width: "100%" }}>
                    <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Seu novo nome"
                        maxLength={100}
                        autoFocus
                        style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: "var(--radius-sm)",
                            backgroundColor: "var(--bg-main)",
                            border: "1px solid var(--color-border)",
                            color: "var(--text-main)",
                            fontFamily: "var(--font-code)",
                            fontSize: "0.95rem",
                            marginBottom: erro ? "8px" : "18px",
                            outline: "none",
                        }}
                    />

                    {erro && (
                        <p
                            style={{
                                color: "#ff4b4b",
                                fontFamily: "var(--font-code)",
                                fontSize: "0.82rem",
                                marginBottom: "14px",
                            }}
                        >
                            {erro}
                        </p>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={enviando}
                            className="btn-modal-cancel"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={enviando}
                            className="btn-modal-confirm btn-modal-auth"
                        >
                            {enviando ? "Salvando..." : "Salvar"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}