import React, { useEffect, useMemo, useState } from "react";
import { Flame, Trophy, Medal, Crown, Search, UserCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/rank.css";

function calcularStreakDeHistorico(historico) {
  if (!Array.isArray(historico) || historico.length === 0) return 0;

  const datasAcertos = historico
      .filter((item) => Boolean(item?.acertou) && item?.desafioDiario?.dataDesafio)
      .map((item) => String(item.desafioDiario.dataDesafio).slice(0, 10));

  if (datasAcertos.length === 0) return 0;

  const unicasOrdenadas = [...new Set(datasAcertos)].sort().reverse();
  let streak = 0;
  let dataEsperada = new Date(`${unicasOrdenadas[0]}T00:00:00`);

  for (const dataStr of unicasOrdenadas) {
    const atual = new Date(`${dataStr}T00:00:00`);
    const diffDias = Math.round((dataEsperada - atual) / (1000 * 60 * 60 * 24));

    if (diffDias === 0) {
      streak += 1;
      dataEsperada.setDate(dataEsperada.getDate() - 1);
    } else if (diffDias === 1) {
      streak += 1;
      dataEsperada = new Date(atual);
      dataEsperada.setDate(dataEsperada.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function AvatarJogador({ nome, fotoUrl, tamanho = 44, classeExtra = "" }) {
  if (fotoUrl) {
    return (
        <img
            src={fotoUrl}
            alt={nome}
            width={tamanho}
            height={tamanho}
            className={`rank-avatar-img ${classeExtra}`}
        />
    );
  }

  return (
      <div
          className={`rank-avatar-fallback ${classeExtra}`}
          style={{ width: tamanho, height: tamanho }}
      >
        <UserCircle size={Math.round(tamanho * 0.68)} />
      </div>
  );
}

export function Rank() {
  const { user, getUsuarios, getHistoricoParticipacoes } = useAuth();
  const [jogadores, setJogadores] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  const streakLocalUsuario = useMemo(() => {
    if (!user?.id) return 0;
    const salvo = localStorage.getItem(`algbra_streak_${user.id}`);
    return salvo ? Number(salvo) || 0 : 0;
  }, [user]);

  useEffect(() => {
    let ativo = true;

    async function carregarRankingReal() {
      setCarregando(true);
      const listaUsuarios = await getUsuarios();

      if (!ativo) return;

      if (!Array.isArray(listaUsuarios) || listaUsuarios.length === 0) {
        if (user?.id) {
          setJogadores([
            {
              id: user.id,
              nome: user.nome || "Você",
              fotoUrl: user.fotoUrl || null,
              streak: streakLocalUsuario,
              isCurrentUser: true,
            },
          ]);
        } else {
          setJogadores([]);
        }
        setCarregando(false);
        return;
      }

      const jogadoresComStreak = await Promise.all(
          listaUsuarios.map(async (u) => {
            const historico = await getHistoricoParticipacoes(u.id);
            const streakCalculado = calcularStreakDeHistorico(historico);
            const ehAtual = user?.id && String(u.id) === String(user.id);

            return {
              id: u.id,
              nome: u.nome || u.email || "Jogador",
              fotoUrl: u.fotoUrl || null,
              streak: ehAtual ? Math.max(streakCalculado, streakLocalUsuario) : streakCalculado,
              isCurrentUser: Boolean(ehAtual),
            };
          })
      );

      if (!ativo) return;
      setJogadores(jogadoresComStreak);
      setCarregando(false);
    }

    carregarRankingReal();
    return () => {
      ativo = false;
    };
  }, [user, streakLocalUsuario, getUsuarios, getHistoricoParticipacoes]);

  const rankingOrdenado = useMemo(() => {
    return [...jogadores]
        .sort((a, b) => (b.streak || 0) - (a.streak || 0))
        .map((jogador, index) => ({
          ...jogador,
          posicao: index + 1,
          streak: jogador.streak || 0,
        }));
  }, [jogadores]);

  const topDez = useMemo(() => rankingOrdenado.slice(0, 10), [rankingOrdenado]);

  const primeiro = topDez[0] || null;
  const segundo = topDez[1] || null;
  const terceiro = topDez[2] || null;

  const minhaEntrada = useMemo(() => {
    if (!user?.id) {
      return {
        posicao: null,
        nome: "Visitante",
        streak: 0,
        fotoUrl: null,
        acima: null,
        decimo: topDez[9] || null,
      };
    }

    const encontrada = rankingOrdenado.find(
        (j) => j.isCurrentUser || String(j.id) === String(user.id)
    );

    if (!encontrada) {
      return {
        posicao: null,
        nome: user.nome || "Você",
        streak: streakLocalUsuario,
        fotoUrl: user.fotoUrl || null,
        acima: null,
        decimo: topDez[9] || null,
      };
    }

    const acima =
        encontrada.posicao > 1 ? rankingOrdenado[encontrada.posicao - 2] : null;

    return {
      ...encontrada,
      acima,
      decimo: topDez[9] || null,
    };
  }, [rankingOrdenado, topDez, streakLocalUsuario, user]);

  const listaInferior = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const baseLista = topDez.slice(3);

    if (!termo) return baseLista;

    return rankingOrdenado.filter((j) =>
        (j.nome || "").toLowerCase().includes(termo)
    );
  }, [busca, rankingOrdenado, topDez]);

  const renderMensagemDistancia = () => {
    if (!user?.id) {
      return "Faça login e jogue o Desafio Diário para entrar no ranking de ofensiva.";
    }
    if (minhaEntrada.posicao === 1) {
      return "Você está no topo absoluto da ofensiva do alGbra!";
    }
    if (minhaEntrada.acima) {
      const diff = Math.max(1, minhaEntrada.acima.streak - minhaEntrada.streak + 1);
      return `Faltam ${diff} ${diff === 1 ? "dia" : "dias"} de ofensiva para ultrapassar ${minhaEntrada.acima.nome} (${minhaEntrada.acima.posicao}º lugar).`;
    }
    if (minhaEntrada.decimo) {
      const diff = Math.max(1, minhaEntrada.decimo.streak - minhaEntrada.streak + 1);
      return `Faltam ${diff} ${diff === 1 ? "dia" : "dias"} de ofensiva para entrar no Top 10.`;
    }
    return "Continue jogando o Desafio Diário todos os dias para subir no ranking.";
  };

  return (
      <div className="rank-page fade-in">
        <div className="rank-container">
          <div className="rank-header-banner">
            <div className="rank-title-group">
              <Trophy size={26} className="rank-title-icon" />
              <div>
                <h1 className="rank-title">RANKING DE OFENSIVA</h1>
                <p className="rank-subtitle">
                  Maiores sequências ativas no Desafio Diário
                </p>
              </div>
            </div>
          </div>

          {carregando ? (
              <div className="rank-loading">Carregando ranking...</div>
          ) : (
              <>
                <section className="rank-podium-section" aria-label="Pódio Top 3">
                  <div className="rank-podium-slot second">
                    {segundo ? (
                        <div className="rank-podium-card silver">
                          <div className="rank-podium-badge silver">
                            <Medal size={16} />
                            <span>2º</span>
                          </div>
                          <AvatarJogador
                              nome={segundo.nome}
                              fotoUrl={segundo.fotoUrl}
                              tamanho={64}
                              classeExtra="podium-avatar"
                          />
                          <span className="rank-podium-name">{segundo.nome}</span>
                          <div className="rank-streak-pill">
                            <Flame size={15} className="rank-flame" />
                            <span>
                        {segundo.streak} {segundo.streak === 1 ? "dia" : "dias"}
                      </span>
                          </div>
                          <div className="rank-pedestal silver">2º</div>
                        </div>
                    ) : (
                        <div className="rank-podium-card empty">2º lugar livre</div>
                    )}
                  </div>

                  <div className="rank-podium-slot first">
                    {primeiro ? (
                        <div className="rank-podium-card gold">
                          <div className="rank-crown-wrap">
                            <Crown size={24} className="rank-crown-icon" />
                          </div>
                          <div className="rank-podium-badge gold">
                            <Trophy size={17} />
                            <span>1º</span>
                          </div>
                          <AvatarJogador
                              nome={primeiro.nome}
                              fotoUrl={primeiro.fotoUrl}
                              tamanho={78}
                              classeExtra="podium-avatar gold-ring"
                          />
                          <span className="rank-podium-name gold-text">
                      {primeiro.nome}
                    </span>
                          <div className="rank-streak-pill gold-pill">
                            <Flame size={16} className="rank-flame" />
                            <span>
                        {primeiro.streak} {primeiro.streak === 1 ? "dia" : "dias"}
                      </span>
                          </div>
                          <div className="rank-pedestal gold">1º</div>
                        </div>
                    ) : (
                        <div className="rank-podium-card empty">1º lugar livre</div>
                    )}
                  </div>

                  <div className="rank-podium-slot third">
                    {terceiro ? (
                        <div className="rank-podium-card bronze">
                          <div className="rank-podium-badge bronze">
                            <Medal size={16} />
                            <span>3º</span>
                          </div>
                          <AvatarJogador
                              nome={terceiro.nome}
                              fotoUrl={terceiro.fotoUrl}
                              tamanho={60}
                              classeExtra="podium-avatar"
                          />
                          <span className="rank-podium-name">{terceiro.nome}</span>
                          <div className="rank-streak-pill">
                            <Flame size={15} className="rank-flame" />
                            <span>
                        {terceiro.streak} {terceiro.streak === 1 ? "dia" : "dias"}
                      </span>
                          </div>
                          <div className="rank-pedestal bronze">3º</div>
                        </div>
                    ) : (
                        <div className="rank-podium-card empty">3º lugar livre</div>
                    )}
                  </div>
                </section>

                <section className="rank-user-status-bar" aria-label="Sua posição no ranking">
                  <div className="rank-user-left">
                    <AvatarJogador
                        nome={minhaEntrada.nome}
                        fotoUrl={minhaEntrada.fotoUrl}
                        tamanho={48}
                        classeExtra="user-status-avatar"
                    />
                    <div className="rank-user-rank-box">
                  <span className="rank-user-rank-number">
                    {minhaEntrada.posicao ? `${minhaEntrada.posicao}º` : "—"}
                  </span>
                      <span className="rank-user-rank-label">SUA POSIÇÃO</span>
                    </div>
                    <div className="rank-user-info">
                      <div className="rank-user-streak-line">
                        <Flame size={17} className="rank-flame" />
                        <strong>
                          {minhaEntrada.streak}{" "}
                          {minhaEntrada.streak === 1 ? "Dia de Ofensiva" : "Dias de Ofensiva"}
                        </strong>
                      </div>
                      <p className="rank-user-hint">{renderMensagemDistancia()}</p>
                    </div>
                  </div>
                </section>

                <section className="rank-list-section" aria-label="Classificação do 4º ao 10º">
                  <div className="rank-search-row">
                    <div className="rank-search-box">
                      <Search size={17} className="rank-search-icon" />
                      <input
                          type="text"
                          value={busca}
                          onChange={(e) => setBusca(e.target.value)}
                          placeholder="buscar jogador..."
                          className="rank-search-input"
                      />
                    </div>
                    <span className="rank-top-label">
                  {busca.trim() ? "Resultados da busca" : "4º ao 10º lugar"}
                </span>
                  </div>

                  <div className="rank-rows-list">
                    {listaInferior.length === 0 ? (
                        <div className="rank-empty-list">
                          Nenhum jogador encontrado nessa faixa.
                        </div>
                    ) : (
                        listaInferior.map((jogador) => {
                          const ehVoce =
                              jogador.isCurrentUser ||
                              (user?.id && String(jogador.id) === String(user.id));

                          return (
                              <div
                                  key={jogador.id ?? jogador.nome}
                                  className={`rank-row-card ${ehVoce ? "is-you" : ""}`}
                              >
                                <div className="rank-row-left">
                                  <span className="rank-row-pos">{jogador.posicao}</span>
                                  <AvatarJogador
                                      nome={jogador.nome}
                                      fotoUrl={jogador.fotoUrl}
                                      tamanho={40}
                                      classeExtra="row-avatar"
                                  />
                                  <span className="rank-row-name">
                            {jogador.nome}
                                    {ehVoce && <span className="rank-you-tag">você</span>}
                          </span>
                                </div>

                                <div className="rank-row-streak">
                                  <Flame size={15} className="rank-flame" />
                                  <span>
                            {jogador.streak}{" "}
                                    {jogador.streak === 1 ? "dia" : "dias"}
                          </span>
                                </div>
                              </div>
                          );
                        })
                    )}
                  </div>
                </section>
              </>
          )}
        </div>
      </div>
  );
}