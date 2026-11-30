import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("@alGbra:user");
      const token = localStorage.getItem("@alGbra:token");

      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
      }
    } catch {
      localStorage.removeItem("@alGbra:user");
      localStorage.removeItem("@alGbra:token");
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, senha) => {
    try {
      const response = await fetch("http://localhost:8080/api/usuarios/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.mensagem || "Credenciais inválidas");
      }

      const usuarioLogado = await response.json();
      localStorage.setItem("@alGbra:token", "token-session");
      localStorage.setItem("@alGbra:user", JSON.stringify(usuarioLogado));

      setUser(usuarioLogado);
      navigate("/profile");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const register = async (nome, email, senha) => {
    try {
      const response = await fetch("http://localhost:8080/api/usuarios/cadastrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.mensagem || "Erro ao realizar cadastro");
      }

      return await login(email, senha);
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const handleGoogleCallback = async (credentialResponse) => {
    try {
      const tokenGoogle = credentialResponse.credential;
      const response = await fetch("http://localhost:8080/api/usuarios/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenGoogle }),
      });

      if (!response.ok) throw new Error("Falha na autenticação via Google no servidor");

      const usuarioLogado = await response.json();
      localStorage.setItem("@alGbra:token", tokenGoogle);
      localStorage.setItem("@alGbra:user", JSON.stringify(usuarioLogado));

      setUser(usuarioLogado);
      navigate("/profile");
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const atualizarNome = async (userId, novoNome) => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(`http://localhost:8080/api/usuarios/${userId}/nome`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token && token !== "token-session" && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ nome: novoNome }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Erro ao alterar nome.");
      }

      const usuarioAtualizado = data.usuario?.id
          ? data.usuario
          : { ...user, nome: novoNome };

      localStorage.setItem("@alGbra:user", JSON.stringify(usuarioAtualizado));
      setUser(usuarioAtualizado);

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const atualizarFotoPerfil = async (userId, imagemFile) => {
    try {
      const formData = new FormData();
      formData.append("imagem", imagemFile);

      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(`http://localhost:8080/api/usuarios/${userId}/foto`, {
        method: "POST",
        headers: { ...(token && token !== "token-session" && { Authorization: `Bearer ${token}` }) },
        body: formData,
      });

      if (!response.ok) throw new Error("Erro ao enviar imagem de perfil.");

      const usuarioAtualizado = await response.json();
      localStorage.setItem("@alGbra:user", JSON.stringify(usuarioAtualizado));
      setUser(usuarioAtualizado);

      return { success: true };
    } catch (error) {
      console.error(error);
      return { success: false, message: error.message };
    }
  };

  const excluirConta = async (userId) => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(`http://localhost:8080/api/usuarios/${userId}`, {
        method: "DELETE",
        headers: { ...(token && token !== "token-session" && { Authorization: `Bearer ${token}` }) },
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Erro ao excluir conta.");
      }

      localStorage.removeItem("@alGbra:token");
      localStorage.removeItem("@alGbra:user");
      setUser(null);
      navigate("/login");

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const alterarSenha = async (email, novaSenha) => {
    try {
      const response = await fetch("http://localhost:8080/api/usuarios/alterarSenha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, novaSenha }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Erro ao alterar senha.");
      }

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const logout = () => {
    localStorage.removeItem("@alGbra:token");
    localStorage.removeItem("@alGbra:user");
    setUser(null);
    navigate("/login");
  };

  const getFormulaById = async (id) => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(`http://localhost:8080/api/formulas/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (!response.ok) throw new Error("Erro ao carregar dados da fórmula");
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  const getFormulas = async () => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch("http://localhost:8080/api/formulas", {
        method: "GET",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (!response.ok) throw new Error("Erro ao listar fórmulas");
      return await response.json();
    } catch (error) {
      console.error("Erro ao carregar fórmulas:", error);
      return [];
    }
  };

  const getDailyFormula = async () => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch("http://localhost:8080/api/daily/dayliChallenge", {
        method: "GET",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (!response.ok) throw new Error("Erro ao carregar fórmula do dia");
      return await response.json();
    } catch (error) {
      console.error("Erro ao buscar fórmula diária:", error);
      return null;
    }
  };

  const registrarParticipacao = async (usuarioId, acertou) => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(
          `http://localhost:8080/api/daily/registrar?usuarioId=${usuarioId}&acertou=${acertou}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
          }
      );
      if (!response.ok) throw new Error("Erro ao registrar participação");
      return await response.json();
    } catch (error) {
      console.error("Erro ao registrar participação diária:", error);
      return null;
    }
  };

  const getHistoricoParticipacoes = async (usuarioId) => {
    try {
      const token = localStorage.getItem("@alGbra:token");
      const response = await fetch(`http://localhost:8080/api/daily/historico/${usuarioId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      });
      if (!response.ok) throw new Error("Erro ao obter histórico do usuário");
      return await response.json();
    } catch (error) {
      console.error("Erro ao carregar histórico de participações:", error);
      return [];
    }
  };

  const enviarCodigo = async (email) => {
    try {
      const response = await fetch("http://localhost:8080/api/verify/enviarCodigo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Erro ao enviar código de verificação.");
      }

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const verificarCodigo = async (email, codigo) => {
    try {
      const response = await fetch("http://localhost:8080/api/verify/verificarCodigo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, codigo }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Código inválido ou expirado.");
      }

      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // --- GERENCIAMENTO DE MATÉRIAS (ADMIN) ---
  const getMateriasAdmin = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/materias/admin/listar");
      if (!response.ok) throw new Error("Erro ao carregar matérias");
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const criarMateria = async (nome) => {
    try {
      const response = await fetch("http://localhost:8080/api/materias/admin/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao criar matéria");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const atualizarMateria = async (id, nome) => {
    try {
      const response = await fetch(`http://localhost:8080/api/materias/admin/atualizar/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao atualizar matéria");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const deletarMateria = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/materias/admin/deletar/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao excluir matéria");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // --- GERENCIAMENTO DE CONTEÚDOS (ADMIN) ---
  const getConteudosAdmin = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/conteudos/admin/listar");
      if (!response.ok) throw new Error("Erro ao carregar conteúdos");
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const criarConteudo = async (nome, materiaId) => {
    try {
      const response = await fetch("http://localhost:8080/api/conteudos/admin/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, materiaId }),
      });
      const data = await response.json();
      if (!response.ok || data.success === false) throw new Error(data.message || "Erro ao criar conteúdo");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const atualizarConteudo = async (id, nome, materiaId) => {
    try {
      const response = await fetch(`http://localhost:8080/api/conteudos/admin/atualizar/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, materiaId }),
      });
      const data = await response.json();
      if (!response.ok || data.success === false) throw new Error(data.message || "Erro ao atualizar conteúdo");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const deletarConteudo = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/conteudos/admin/deletar/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Erro ao excluir conteúdo");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // --- GERENCIAMENTO DE FÓRMULAS (ADMIN) ---
  const getFormulasAdmin = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/formulas/admin/listar");
      if (!response.ok) throw new Error("Erro ao carregar fórmulas");
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const criarFormula = async (formData) => {
    try {
      const response = await fetch("http://localhost:8080/api/formulas/admin/criar", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok || data.success === false) throw new Error(data.message || "Erro ao criar fórmula");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const atualizarFormula = async (id, formData) => {
    try {
      const response = await fetch(`http://localhost:8080/api/formulas/admin/atualizar/${id}`, {
        method: "PUT",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok || data.success === false) throw new Error(data.message || "Erro ao atualizar fórmula");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const deletarFormula = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/formulas/admin/deletar/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Erro ao excluir fórmula");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  // --- LISTAGEM DE USUÁRIOS ---
  const getUsuarios = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/usuarios", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Erro ao listar usuários");
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const alternarAdminUsuario = async (id, isAdmin) => {
    try {
      const response = await fetch(`http://localhost:8080/api/usuarios/${id}/admin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAdmin }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Erro ao atualizar permissão");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  const deletarUsuarioAdmin = async (id) => {
    try {
      const response = await fetch(`http://localhost:8080/api/usuarios/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Erro ao excluir usuário");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  };

  return (
      <AuthContext.Provider
          value={{
            user,
            loading,
            login,
            register,
            handleGoogleCallback,
            atualizarNome,
            atualizarFotoPerfil,
            alterarSenha,
            excluirConta,
            logout,
            getFormulaById,
            getFormulas,
            getDailyFormula,
            registrarParticipacao,
            getHistoricoParticipacoes,
            enviarCodigo,
            verificarCodigo,
            getMateriasAdmin,
            criarMateria,
            atualizarMateria,
            deletarMateria,
            getConteudosAdmin,
            criarConteudo,
            atualizarConteudo,
            deletarConteudo,
            getFormulasAdmin,
            criarFormula,
            atualizarFormula,
            deletarFormula,
            getUsuarios,
            alternarAdminUsuario,
            deletarUsuarioAdmin,
          }}
      >
        {children}
      </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);