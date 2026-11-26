export function About() {
  return (
    <div className="container py-5 fade-in">
      <div className="about-wrapper mx-auto">
        <section className="about-section mb-5">
          <h1 className="about-title text-center mb-5">Sobre o Projeto</h1>

          <div className="about-content-container">
            <div className="about-text-content">
              <p>
                O <strong>alGbra</strong> é uma plataforma web desenvolvida para centralizar e facilitar a consulta de fórmulas das ciências exatas, organizadas de forma estruturada por matérias e conteúdos específicos. O objetivo principal é oferecer um ambiente rápido, intuitivo e acessível para estudantes e entusiastas revisarem conceitos fundamentais.
              </p>

              <p>
                Além do catálogo detalhado — que reúne descrições, contexto histórico, variáveis envolvidas e videoaulas de apoio —, o sistema conta com um <strong>Desafio Diário</strong> interativo. Essa funcionalidade utiliza mecânicas de dedução lógica para estimular a memorização ativa e o raciocínio analítico sobre as propriedades de cada fórmula.
              </p>

              <p>
                Projetado sob uma arquitetura Full-Stack moderna, o sistema integra uma interface responsiva em React com uma API RESTful robusta em Spring Boot, garantindo escalabilidade, controle de acesso e gerenciamento dinâmico de todo o acervo educacional.
              </p>
            </div>
          </div>
        </section>

        <section className="tech-stack-section text-center">
          <h2 className="tech-stack-title mb-4">Tecnologias Utilizadas</h2>

          <div className="tech-stack-card">
            <div className="tech-column">
              <h3 className="tech-column-title">Front-End</h3>
              <div className="tech-badges-group">
                <span className="tech-badge">React</span>
                <span className="tech-badge">Vite</span>
                <span className="tech-badge">Bootstrap</span>
                <span className="tech-badge">HTML5</span>
                <span className="tech-badge">CSS3</span>
                <span className="tech-badge">JavaScript</span>
                <span className="tech-badge">JSON</span>
              </div>
            </div>

            <div className="tech-divider"></div>

            <div className="tech-column">
              <h3 className="tech-column-title">Back-End</h3>
              <div className="tech-badges-group">
                <span className="tech-badge">Java - Spring Boot</span>
                <span className="tech-badge">MySQL</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}