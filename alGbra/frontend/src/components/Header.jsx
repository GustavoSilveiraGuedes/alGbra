import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sigma, UserCircle, Flame, Gamepad2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function obterDataParticipacao(item) {
  return item?.desafioDiario?.dataDesafio || item?.dataDesafio || item?.data || null;
}

function calcularStreak(historico) {
  if (!Array.isArray(historico) || historico.length === 0) return 0;

  const statusMap = new Map();
  historico.forEach((p) => {
    const dateStr = obterDataParticipacao(p);
    if (dateStr) {
      const acertou = p.acertou === 1 || p.acertou === true;
      statusMap.set(dateStr, acertou ? "win" : "loss");
    }
  });

  let streak = 0;
  const checkDate = new Date();
  checkDate.setHours(0, 0, 0, 0);
  const hojeKey = checkDate.toISOString().split("T")[0];

  while (true) {
    const dateKey = checkDate.toISOString().split("T")[0];
    const status = statusMap.get(dateKey);

    if (status === "win") {
      streak++;
    } else if (dateKey !== hojeKey || status === "loss") {
      break;
    }

    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

export function Header() {
  const { user, getHistoricoParticipacoes } = useAuth();
  const navigate = useNavigate();
  const [streakCount, setStreakCount] = useState(0);

  const carregarStreak = useCallback(async () => {
    if (!user?.id || typeof getHistoricoParticipacoes !== "function") {
      setStreakCount(0);
      return;
    }

    const historico = await getHistoricoParticipacoes(user.id);
    setStreakCount(calcularStreak(historico));
  }, [user, getHistoricoParticipacoes]);

  useEffect(() => {
    carregarStreak();
  }, [carregarStreak]);

  const handleUserClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate("/profile");
    } else {
      navigate("/login");
    }
  };

  const avatarUrl = user?.fotoUrl;

  return (
      <header className="main-header">
        <nav className="main-nav">
          <Link to="/" className="nav-logo-desktop" title="Início">
            <Sigma size={32} />
          </Link>

          <div className="nav-center-links">
            <Link to="/" className="nav-link-mobile-home">Início</Link>

            <Link to="/dailyChallenge" className="nav-btn-challenge" title="Desafio Diário">
              <Gamepad2 size={24} />
            </Link>

            <a href="#" onClick={handleUserClick} className="nav-user-mobile">
              {avatarUrl ? (
                  <img src={avatarUrl} alt={user?.nome || "Perfil"} className="nav-avatar-img" />
              ) : (
                  <UserCircle size={30} />
              )}
            </a>

            <div
                className={`nav-streak-badge ${streakCount > 0 ? "active" : "inactive"}`}
                title={streakCount > 0 ? "Sua ofensiva está ativa!" : "Ofensiva apagada. Faça o desafio hoje!"}
            >
              <Flame size={20} className={`streak-icon ${streakCount === 0 ? "inactive-icon" : ""}`} />
              <span className="streak-count">{streakCount}</span>
            </div>

            <Link to="/rank" className="nav-link-rank">Rank</Link>
          </div>

          <a href="#" onClick={handleUserClick} className="nav-user-desktop">
            {avatarUrl ? (
                <img src={avatarUrl} alt={user?.nome || "Perfil"} className="nav-avatar-img" />
            ) : (
                <UserCircle size={32} />
            )}
          </a>
        </nav>
      </header>
  );
}