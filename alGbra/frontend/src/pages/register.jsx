import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { VerifyEmail } from "../components/VerifyEmail";

export function Register() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  // Estados para controlar o modal de verificação
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const { register, enviarCodigo, verificarCodigo, handleGoogleCallback } = useAuth();
  const navigate = useNavigate();

  // 1. Ao submeter, chama o context para disparar o e-mail via Brevo
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);

    const result = await enviarCodigo(email);

    setCarregando(false);

    if (!result.success) {
      setErro(result.message);
      return;
    }

    // Sucesso: guarda o e-mail e abre o modal travando o fluxo
    setRegisteredEmail(email);
    setIsVerifyModalOpen(true);
  };

  // 2. Quando o usuário digita os 6 dígitos no modal
  const handleVerifyCode = async (code) => {
    setErro("");
    setCarregando(true);

    // Valida o código no backend via context
    const verifyResult = await verificarCodigo(registeredEmail, code);

    if (!verifyResult.success) {
      setErro(verifyResult.message);
      setCarregando(false);
      return;
    }

    // Código correto! Agora faz o cadastro real no sistema
    const registerResult = await register(nome, registeredEmail, senha);

    setCarregando(false);

    if (!registerResult.success) {
      setErro(registerResult.message);
      setIsVerifyModalOpen(false);
      return;
    }

    setIsVerifyModalOpen(false);
    navigate("/profile");
  };

  // 3. Reenviar código
  const handleResendCode = async () => {
    await enviarCodigo(registeredEmail);
  };

  return (
      <div className="account-container fade-in">
        <div className="account-card">
          <h2 className="account-title">Criar Conta</h2>
          <p className="account-subtitle">Junte-se à comunidade .alGbra</p>

          {erro && <div className="account-error">{erro}</div>}

          <form onSubmit={handleSubmit} className="account-form">
            <div className="form-group">
              <label>Nome</label>
              <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  required
              />
            </div>

            <div className="form-group">
              <label>E-mail</label>
              <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  required
              />
            </div>

            <div className="form-group">
              <label>Senha</label>
              <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
              />
            </div>

            <div className="form-group">
              <label>Confirmar Senha</label>
              <input
                  type="password"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  placeholder="Repita a senha"
                  required
              />
            </div>

            <button type="submit" className="btn-account" disabled={carregando}>
              {carregando ? "Enviando código..." : "Cadastrar"}
            </button>
          </form>

          <div className="account-divider">
            <span>OU</span>
          </div>

          <div className="d-flex justify-content-center mb-3">
            <GoogleLogin
                onSuccess={handleGoogleCallback}
                onError={() => setErro("Erro ao conectar com o Google.")}
                theme="filled_black"
                shape="pill"
                text="signup_with"
                locale="pt-BR"
            />
          </div>

          <p className="text-center text-secondary small mt-4 mb-0">
            Já possui uma conta?{" "}
            <Link to="/login" className="text-warning text-decoration-none fw-bold">
              Login
            </Link>
          </p>
        </div>

        {/* Modal de verificação de e-mail */}
        <VerifyEmail
            isOpen={isVerifyModalOpen}
            email={registeredEmail}
            onVerify={handleVerifyCode}
            onResend={handleResendCode}
            onChangeEmail={() => setIsVerifyModalOpen(false)}
        />
      </div>
  );
}