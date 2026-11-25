import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert } from "lucide-react";

export function DeleteAccountModal({ isOpen, user, onClose }) {
    const [emailInput, setEmailInput] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    const { excluirConta } = useAuth();

    if (!isOpen) return null;

    // O botão só é habilitado se o email digitado for exatamente igual ao do usuário logado
    const isEmailMatch = emailInput.trim() === user?.email;

    const handleDelete = async (e) => {
        e.preventDefault();
        if (!isEmailMatch) {
            setErro("O e-mail digitado não confere com o da sua conta.");
            return;
        }

        setCarregando(true);
        setErro("");

        const result = await excluirConta(user.id);
        setCarregando(false);

        if (!result.success) {
            setErro(result.message);
        }
    };

    return (
        <div className="account-container fade-in" style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div className="account-card" style={{ width: "100%", maxWidth: "420px", border: "1px solid #ff4d4d33" }}>
                <div className="d-flex align-items-center gap-2 mb-2 text-danger">
                    <ShieldAlert size={24} />
                    <h2 className="account-title text-danger m-0" style={{ fontSize: "1.25rem" }}>Excluir Conta</h2>
                </div>

                <p className="account-subtitle text-start mb-3" style={{ fontSize: "0.9rem", lineHeight: "1.4" }}>
                    Tem certeza que quer excluir sua conta? <strong>Dados anteriores não serão mantidos</strong> e todo o seu progresso, histórico de ofensivas e estatísticas serão perdidos permanentemente.
                </p>

                {erro && <div className="account-error mb-3">{erro}</div>}

                <form onSubmit={handleDelete} className="account-form">
                    <div className="form-group mb-3">
                        <label className="small text-secondary">
                            Para confirmar, digite seu e-mail (<strong className="text-light">{user?.email}</strong>):
                        </label>
                        <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            placeholder="Digite seu e-mail aqui"
                            required
                            style={{ borderColor: isEmailMatch ? "#ff4d4d" : undefined }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn-account mb-2"
                        disabled={!isEmailMatch || carregando}
                        style={{
                            backgroundColor: isEmailMatch ? "#dc3545" : "#3d3566",
                            opacity: isEmailMatch ? 1 : 0.6,
                            cursor: isEmailMatch ? "pointer" : "not-allowed"
                        }}
                    >
                        {carregando ? "Excluindo..." : "Sim, excluir minha conta"}
                    </button>

                    <button type="button" className="btn-profile-outline w-100" onClick={onClose}>
                        Cancelar
                    </button>
                </form>
            </div>
        </div>
    );
}