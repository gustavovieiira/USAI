import { BigButton } from "../components/ui.jsx";
import { currency } from "../utils/formatters.js";

export default function InicioPage({ app }) {
  const { isManagement, setPage, currentUser, items, earnings, myActiveRentals } = app;

  return (
    <>
      <section className="home-hero">
        <div className="home-hero-main">
          <span className="hero-chip">Operacao do condominio</span>
          <h2>
            {isManagement
              ? "Gerencie acessos, anuncios e alugueis do predio em um unico lugar"
              : "Alugue e anuncie itens entre vizinhos com mais praticidade"}
          </h2>
          <p>
            {isManagement
              ? "O painel administrativo centraliza moradores, itens publicados e a operacao da plataforma dentro do seu condominio."
              : "Veja oportunidades perto de voce, anuncie itens parados e acompanhe tudo sem sair do aplicativo do predio."}
          </p>
          <div className="home-hero-actions">
            <button
              type="button"
              className="btn btn-blue"
              onClick={() => setPage(isManagement ? "gestao" : "explorar")}
            >
              {isManagement ? "Abrir painel do sindico" : "Explorar itens"}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setPage("anunciar")}>
              Publicar novo item
            </button>
          </div>
        </div>
        <div className="home-hero-side">
          <div className="hero-side-card">
            <span>Perfil atual</span>
            <strong>{isManagement ? "Gestao do condominio" : "Morador ativo"}</strong>
          </div>
          <div className="hero-side-card">
            <span>Condominio</span>
            <strong>{currentUser?.condominiumName}</strong>
          </div>
        </div>
      </section>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-num">{items.length}</div>
          <div className="stat-lbl">Itens do condominio</div>
        </div>
        <div className="stat-box">
          <div className="stat-num stat-green">{currency(earnings)}</div>
          <div className="stat-lbl">Seus ganhos</div>
        </div>
        <div className="stat-box">
          <div className="stat-num stat-orange">{myActiveRentals.length}</div>
          <div className="stat-lbl">Locacoes ativas</div>
        </div>
      </div>
      <div className="sec-title">O que voce quer fazer?</div>
      <div className="home-action-grid">
        <BigButton
          icon="🔍"
          title="Explorar itens"
          sub="Veja o que esta disponivel entre os moradores"
          onClick={() => setPage("explorar")}
        />
        <BigButton
          icon="📦"
          title="Anunciar item"
          sub="Coloque um item ocioso para aluguel"
          onClick={() => setPage("anunciar")}
        />
        <BigButton
          icon="📋"
          title="Meus alugueis"
          sub="Acompanhe pedidos, aprovacoes e entregas"
          onClick={() => setPage("alugueis")}
        />
        {isManagement ? (
          <BigButton
            icon="🛡"
            title="Painel do sindico"
            sub="Gerencie moradores e acessos do condominio"
            onClick={() => setPage("gestao")}
          />
        ) : null}
      </div>
    </>
  );
}
