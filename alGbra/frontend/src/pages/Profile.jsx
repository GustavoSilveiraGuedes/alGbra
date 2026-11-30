import React, { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { UserCircle, ChevronLeft, ChevronRight, ShieldAlert, BookOpen, Layers, Users, Sigma, Flame, Pencil } from "lucide-react";
import { NewNameModal } from "../components/NewNameModal";
import { NewPasswordModal } from "../components/NewPasswordModal";
import { DeleteAccountModal } from "../components/DeleteAccountModal";
import { AdminCrudModal } from "../components/AdminCrudModal";
import "../styles/account.css";

function normalizarDataItem(item) {
  const rawDate = item?.desafioDiario?.dataDesafio || item?.dataDesafio || item?.data;
  if (!rawDate) return null;
  if (Array.isArray(rawDate)) {
    return `${rawDate[0]}-${String(rawDate[1]).padStart(2, "0")}-${String(rawDate[2]).padStart(2, "0")}`;
  }
  return rawDate.toString().split("T")[0];
}

export function Profile() {
  const { user, logout, getHistoricoParticipacoes, getUsuarios, atualizarFotoPerfil } = useAuth();

  const [participacoes, setParticipacoes] = useState([]);
  const [estatisticasGlobais, setEstatisticasGlobais] = useState({
    vitorias: 0,
    derrotas: 0,
    jogadoresPorDia: {},
  });
  const [hoveredDay, setHoveredDay] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Estados de controle para os modais
  const [isNewNameOpen, setIsNewNameOpen] = useState(false);
  const [isNewPassOpen, setIsNewPassOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [tipoModalAdmin, setTipoModalAdmin] = useState(null); // "materia", "conteudo", "formula", "usuario" ou null

  // Referência para o input de arquivo invisível (upload da foto pelo lápis)
  const fileInputRef = useRef(null);

  const carregarHistorico = useCallback(async () => {
    if (user?.id) {
      const data = await getHistoricoParticipacoes(user.id);
      setParticipacoes(data || []);
    }
  }, [user, getHistoricoParticipacoes]);

  const carregarDadosGlobais = useCallback(async () => {
    if (typeof getUsuarios !== "function") return;

    try {
      const usuarios = await getUsuarios();
      if (!Array.isArray(usuarios) || usuarios.length === 0) return;

      let totalVitoriasGlobal = 0;
      let totalDerrotasGlobal = 0;
      const jogadoresSetPorDia = new Map();

      await Promise.all(
          usuarios.map(async (u) => {
            const historicoUsuario = await getHistoricoParticipacoes(u.id);
            if (!Array.isArray(historicoUsuario)) return;

            historicoUsuario.forEach((p) => {
              const acertou = p.acertou === 1 || p.acertou === true;
              if (acertou) {
                totalVitoriasGlobal += 1;
              } else {
                totalDerrotasGlobal += 1;
              }

              const dateKey = normalizarDataItem(p);
              if (dateKey) {
                if (!jogadoresSetPorDia.has(dateKey)) {
                  jogadoresSetPorDia.set(dateKey, new Set());
                }
                jogadoresSetPorDia.get(dateKey).add(String(u.id));
              }
            });
          })
      );

      const contagemPorDia = {};
      jogadoresSetPorDia.forEach((setIds, dataKey) => {
        contagemPorDia[dataKey] = setIds.size;
      });

      setEstatisticasGlobais({
        vitorias: totalVitoriasGlobal,
        derrotas: totalDerrotasGlobal,
        jogadoresPorDia: contagemPorDia,
      });
    } catch (error) {
      console.error("Erro ao carregar estatísticas globais:", error);
    }
  }, [getUsuarios, getHistoricoParticipacoes]);

  useEffect(() => {
    carregarHistorico();
    carregarDadosGlobais();
  }, [carregarHistorico, carregarDadosGlobais]);

  const statusMap = new Map();
  participacoes.forEach((p) => {
    const dateStr = normalizarDataItem(p);
    if (dateStr) {
      const acertou = p.acertou === 1 || p.acertou === true;
      statusMap.set(dateStr, acertou ? "win" : "loss");
    }
  });

  const calculateStreak = () => {
    let streak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    while (true) {
      const dateKey = checkDate.toISOString().split("T")[0];
      const status = statusMap.get(dateKey);

      if (status === "win") {
        streak++;
      } else {
        const hojeKey = new Date().toISOString().split("T")[0];
        const isToday = dateKey === hojeKey;
        if (!isToday || status === "loss") {
          break;
        }
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }
    return streak;
  };

  const streakAtual = calculateStreak();

  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`algbra_streak_${user.id}`, streakAtual);
      window.dispatchEvent(new Event("streak-updated"));
    }
  }, [streakAtual, user]);

  // Estatísticas individuais do usuário
  const totalPartidas = participacoes.length;
  const vitorias = participacoes.filter((p) => p.acertou === 1 || p.acertou === true).length;
  const derrotas = totalPartidas - vitorias;
  const winRate = totalPartidas > 0 ? Math.round((vitorias / totalPartidas) * 100) : 0;
  const strokeDasharrayWin = `${winRate} ${100 - winRate}`;

  // Estatísticas globais de todos os usuários
  const totalGlobal = estatisticasGlobais.vitorias + estatisticasGlobais.derrotas;
  const globalWinRate = totalGlobal > 0 ? Math.round((estatisticasGlobais.vitorias / totalGlobal) * 100) : 0;
  const strokeDasharrayGlobalWin = `${globalWinRate} ${100 - globalWinRate}`;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const datasHistorico = participacoes
      .map(p => p.desafioDiario?.dataDesafio || p.dataDesafio || p.data)
      .filter(Boolean)
      .map(d => {
        if (Array.isArray(d)) return new Date(d[0], d[1] - 1, d[2]);
        return new Date(d.toString().split("T")[0]);
      });

  const primeiraDataRegistro = datasHistorico.length > 0
      ? new Date(Math.min(...datasHistorico))
      : new Date();

  const canGoPrev = () => {
    const prevMonthDate = new Date(year, month - 1, 1);
    const minLimit = new Date(primeiraDataRegistro.getFullYear(), primeiraDataRegistro.getMonth(), 1);
    return prevMonthDate >= minLimit;
  };

  const prevMonth = () => {
    if (canGoPrev()) {
      setCurrentDate(new Date(year, month - 1, 1));
    }
  };

  const nextMonth = () => {
    const nextMonthDate = new Date(year, month + 1, 1);
    const hoje = new Date();
    if (nextMonthDate <= new Date(hoje.getFullYear(), hoje.getMonth(), 1)) {
      setCurrentDate(nextMonthDate);
    }
  };

  const monthNames = [
    "JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO",
    "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"
  ];

  const daysArray = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  // Função disparada ao selecionar uma imagem no input de arquivo via lápis
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file && user?.id) {
      const result = await atualizarFotoPerfil(user.id, file);
      if (!result.success) {
        alert("Erro ao alterar foto de perfil: " + result.message);
      }
    }
  };

  if (!user) {
    return (
        <div className="account-container fade-in">
          <div className="account-card text-center">
            <p className="text-muted mb-0">Nenhum usuário logado no momento.</p>
          </div>
        </div>
    );
  }

  const avatarUrl = user.fotoUrl;

  return (
      <div className="account-container fade-in">
        <div className="profile-layout-card">

          {/* COLUNA 1: AVATAR, PAINEL ADMIN E GRÁFICO GLOBAL (CANTO INFERIOR ESQUERDO) */}
          <div className="profile-left-col" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            <div>
              <div className="profile-avatar-wrapper" style={{ position: "relative", display: "inline-block" }}>
                {avatarUrl ? (
                    <img src={avatarUrl} alt={user.nome || "Foto de perfil"} className="profile-avatar-img" />
                ) : (
                    <UserCircle size={110} strokeWidth={1.5} className="text-secondary" />
                )}

                <button
                    type="button"
                    onClick={() => fileInputRef.current.click()}
                    title="Alterar foto de perfil"
                    style={{
                      position: "absolute",
                      bottom: "5px",
                      right: "5px",
                      backgroundColor: "#12131a",
                      border: "1px solid #3d3566",
                      borderRadius: "50%",
                      width: "32px",
                      height: "32px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#ff9600",
                      transition: "all 0.2s ease"
                    }}
                >
                  <Pencil size={16} />
                </button>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    style={{ display: "none" }}
                />
              </div>

              {user.isAdmin && (
                  <div className="admin-panel-section fade-in" style={{ width: "100%", marginTop: "24px" }}>
                    <div className="admin-panel-header">
                      <ShieldAlert size={18} color="#d4af37" />
                      <span>Painel de Administração</span>
                    </div>
                    <div className="admin-actions-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
                      <button onClick={() => setTipoModalAdmin("formula")} className="btn-admin-action"><Sigma size={16} /> Fórmulas</button>
                      <button onClick={() => setTipoModalAdmin("conteudo")} className="btn-admin-action"><BookOpen size={16} /> Conteúdos</button>
                      <button onClick={() => setTipoModalAdmin("materia")} className="btn-admin-action"><Layers size={16} /> Matérias</button>
                      <button onClick={() => setTipoModalAdmin("usuario")} className="btn-admin-action"><Users size={16} /> Usuários</button>
                    </div>
                  </div>
              )}
            </div>

            {/* Gráfico Global de Todos os Usuários no Canto Inferior Esquerdo */}
            <div className="stats-chart-card" style={{ width: "100%", marginTop: "24px" }}>
              <h3 className="section-title">Taxa de Vitórias Global</h3>
              <div className="chart-wrapper">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <path className="circle" strokeDasharray={strokeDasharrayGlobalWin} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <text x="18" y="20.35" className="chart-percentage">{globalWinRate}%</text>
                </svg>
                <div className="chart-legend">
                  <p><span className="dot dot-win"></span> Vitórias: <strong>{estatisticasGlobais.vitorias}</strong></p>
                  <p><span className="dot dot-loss"></span> Derrotas: <strong>{estatisticasGlobais.derrotas}</strong></p>
                </div>
              </div>
            </div>
          </div>

          <div className="profile-vertical-divider"></div>

          {/* COLUNA 2: DADOS & AÇÕES */}
          <div className="profile-center-col" style={{ justifyContent: "flex-start" }}>
            <div className="profile-info-group">
              <p><strong>Nome:</strong> <span>{user.nome || "Não informado"}</span></p>
              <p><strong>Email:</strong> <span>{user.email || "Não informado"}</span></p>
              <p><strong>Senha:</strong> <span>••••••••</span></p>
            </div>

            <div className="profile-actions-group">
              <button onClick={() => setIsNewNameOpen(true)} className="btn-profile-outline">Alterar nome</button>
              <button onClick={() => setIsNewPassOpen(true)} className="btn-profile-outline">Alterar senha</button>
              <button onClick={() => setIsDeleteModalOpen(true)} className="btn-profile-danger">Excluir conta</button>
              <button onClick={logout} className="btn-profile-solid">Sair da conta</button>
            </div>
          </div>

          <div className="profile-vertical-divider"></div>

          {/* COLUNA 3: ESTATÍSTICAS, STREAK E CALENDÁRIO */}
          <div className="profile-right-col">

            <div className={`streak-badge-card ${streakAtual === 0 ? "inactive" : "active"}`}>
              <Flame size={22} className={`streak-icon ${streakAtual === 0 ? "inactive-icon" : ""}`} />
              <span className="streak-count">{streakAtual} {streakAtual === 1 ? "Dia de Ofensiva" : "Dias de Ofensiva"}</span>
            </div>

            <div className="stats-chart-card">
              <h3 className="section-title">Taxa de Vitórias</h3>
              <div className="chart-wrapper">
                <svg viewBox="0 0 36 36" className="circular-chart">
                  {/* Fundo Vermelho (Derrotas / Base) */}
                  <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  {/* Círculo de Vitórias por cima */}
                  <path className="circle" strokeDasharray={strokeDasharrayWin} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  <text x="18" y="20.35" className="chart-percentage">{winRate}%</text>
                </svg>
                <div className="chart-legend">
                  <p><span className="dot dot-win"></span> Vitórias: <strong>{vitorias}</strong></p>
                  <p><span className="dot dot-loss"></span> Derrotas: <strong>{derrotas}</strong></p>
                </div>
              </div>
            </div>

            <div className="calendar-card" style={{ position: "relative" }}>
              <div className="calendar-header">
                <button
                    onClick={prevMonth}
                    disabled={!canGoPrev()}
                    className={`btn-cal-arrow ${!canGoPrev() ? "disabled" : ""}`}
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="calendar-month-title">{monthNames[month]} DE {year}</span>
                <button onClick={nextMonth} className="btn-cal-arrow"><ChevronRight size={18} /></button>
              </div>

              <div className="calendar-weekdays">
                <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
              </div>

              <div className="calendar-days-grid">
                {daysArray.map((day, idx) => {
                  if (day === null) {
                    return <div key={`empty-${idx}`} className="cal-day empty"></div>;
                  }

                  const monthFormatted = String(month + 1).padStart(2, "0");
                  const dayFormatted = String(day).padStart(2, "0");
                  const dateKey = `${year}-${monthFormatted}-${dayFormatted}`;
                  const dayStatus = statusMap.get(dateKey);
                  const qtdJogadores = estatisticasGlobais.jogadoresPorDia[dateKey] || 0;
                  const textoTooltip = `${dayFormatted}/${monthFormatted} • ${qtdJogadores} ${qtdJogadores === 1 ? "jogador" : "jogadores"}`;

                  return (
                      <div
                          key={dateKey}
                          className={`cal-day ${dayStatus ? dayStatus : ""}`}
                          title={textoTooltip}
                          onMouseEnter={() => setHoveredDay({ dateKey, dayFormatted, monthFormatted, qtdJogadores })}
                          onMouseLeave={() => setHoveredDay(null)}
                          style={{ position: "relative" }}
                      >
                        <span>{day}</span>
                        {hoveredDay?.dateKey === dateKey && (
                            <div
                                style={{
                                  position: "absolute",
                                  bottom: "calc(100% + 6px)",
                                  left: "50%",
                                  transform: "translateX(-50%)",
                                  backgroundColor: "#12131a",
                                  border: "1px solid #8b7beb",
                                  color: "#f8f9fa",
                                  padding: "4px 8px",
                                  borderRadius: "6px",
                                  fontSize: "0.72rem",
                                  fontFamily: "var(--font-code)",
                                  whiteSpace: "nowrap",
                                  zIndex: 50,
                                  pointerEvents: "none",
                                  boxShadow: "0 6px 16px rgba(0, 0, 0, 0.75)",
                                }}
                            >
                              {qtdJogadores} {qtdJogadores === 1 ? "jogador" : "jogadores"}
                            </div>
                        )}
                      </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

        {/* Modal de alteração de nome */}
        <NewNameModal
            isOpen={isNewNameOpen}
            user={user}
            onClose={() => setIsNewNameOpen(false)}
        />

        {/* Modal de digitação da nova senha */}
        <NewPasswordModal
            isOpen={isNewPassOpen}
            email={user.email}
            onClose={() => setIsNewPassOpen(false)}
        />

        {/* Modal de exclusão de conta */}
        <DeleteAccountModal
            isOpen={isDeleteModalOpen}
            user={user}
            onClose={() => setIsDeleteModalOpen(false)}
        />

        {/* Modal genérico de gerenciamento Admin (Matérias, Conteúdos, Fórmulas e Usuários) */}
        <AdminCrudModal
            isOpen={tipoModalAdmin !== null}
            tipo={tipoModalAdmin}
            onClose={() => setTipoModalAdmin(null)}
        />
      </div>
  );
}