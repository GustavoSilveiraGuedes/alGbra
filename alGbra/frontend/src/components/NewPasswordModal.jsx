import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export function NewPasswordModal({ isOpen, email, onClose, onSuccess }) {
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    const { alterarSenha } = useAuth();

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErro("");

        if (novaSenha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        if (novaSenha.length < 6) {
            setErro("A senha deve ter no mínimo 6 caracteres.");
            return;
        }

        setCarregando(true);
        const result = await alterarSenha(email, novaSenha);
        setCarregando(false);

        if (!result.success) {
            setErro(result.message);
            return;
        }

        if (onSuccess) {
            onSuccess();
        } else {
            onClose();
        }
    };

    return (
        <div className="account-container fade-in" style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="account-card" style={{ width: "100%", maxWidth: "400px" }}>
                <h2 className="account-title">Nova Senha</h2>
                <p className="account-subtitle">Digite sua nova senha</p>

                {erro && <div className="account-error">{erro}</div>}

                <form onSubmit={handleSubmit} className="account-form">
                    <div className="form-group">
                        <label>Nova Senha</label>
                        <input
                            type="password"
                            value={novaSenha}
                            onChange={(e) => setNovaSenha(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Confirmar Nova Senha</label>
                        <input
                            type="password"
                            value={confirmarSenha}
                            onChange={(e) => setConfirmarSenha(e.target.value)}
                            placeholder="Repita a senha"
                            required
                        />
                    </div>

                    <button type="submit" className="btn-account" disabled={carregando}>
                        {carregando ? "Salvando..." : "Salvar Nova Senha"}
                    </button>

                    <button type="button" className="btn-profile-outline mt-2 w-100" onClick={onClose}>
                        Cancelar
                    </button>
                </form>
            </div>
        </div>
    );
}