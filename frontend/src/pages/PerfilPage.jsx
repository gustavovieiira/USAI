import { RowButton } from "../components/ui.jsx";
import { currency, initials, userRoleLabel } from "../utils/formatters.js";

export default function PerfilPage({ app }) {
  const {
    currentUser,
    profileMetrics,
    myItems,
    rentals,
    isManagement,
    isPlatformAdmin,
    financeSummary,
    financeEntries,
    setPage,
    handleLogout
  } = app;

  if (isPlatformAdmin) {
    return (
      <section className="profile-layout">
        <div className="profile-main-column">
          <div className="profile-identity-card">
            <div className="profile-identity-top">
              <div className="perfil-av profile-av-large">{initials(currentUser?.fullName)}</div>
              <div className="profile-head-copy">
                <span className="hero-chip">Operacao financeira USAI</span>
                <div className="perfil-nome">{currentUser?.fullName}</div>
                <div className="perfil-apt">Usuario {currentUser?.username || "usai"}</div>
                <div className="perfil-apt">Painel administrativo da plataforma</div>
                <div className="perfil-sub">
                  Perfil exclusivo da USAI para acompanhar recebimentos, repasses e o fluxo de
                  caixa das locacoes da plataforma.
                </div>
              </div>
            </div>

            <div className="profile-metric-grid">
              <div className="profile-metric-card">
                <strong>{currency(financeSummary.totalReceived)}</strong>
                <span>recebido pela USAI</span>
              </div>
              <div className="profile-metric-card">
                <strong>{currency(financeSummary.pendingPayoutAmount)}</strong>
                <span>repasses pendentes</span>
              </div>
              <div className="profile-metric-card">
                <strong>{financeSummary.pendingPayoutCount}</strong>
                <span>donos aguardando</span>
              </div>
              <div className="profile-metric-card profile-metric-accent">
                <strong>{currency(financeSummary.platformRevenue)}</strong>
                <span>receita da plataforma</span>
              </div>
            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Conta USAI</span>
                <h3>Dados do operador financeiro</h3>
              </div>
            </div>
            <div className="profile-info-grid">
              <div><span>Login</span><strong>{currentUser?.username || "usai"}</strong></div>
              <div><span>E-mail</span><strong>{currentUser?.email || "Nao informado"}</strong></div>
              <div><span>Perfil</span><strong>{userRoleLabel(currentUser?.role)}</strong></div>
              <div><span>Operacoes</span><strong>{financeEntries.length} movimentacoes</strong></div>
            </div>
          </div>
        </div>

        <aside className="profile-side-column">
          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Atividade</span>
                <h3>Resumo rapido</h3>
              </div>
            </div>
            <div className="profile-activity-list">
              <div className="profile-activity-item">
                <strong>{currency(financeSummary.amountInCustody)}</strong>
                <span>valor ainda em custodia</span>
              </div>
              <div className="profile-activity-item">
                <strong>{currency(financeSummary.completedPayoutAmount)}</strong>
                <span>repasses ja realizados</span>
              </div>
              <div className="profile-activity-item">
                <strong>{financeSummary.completedPayoutCount}</strong>
                <span>liquidacoes confirmadas</span>
              </div>
            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Acoes rapidas</span>
                <h3>Operacao da USAI</h3>
              </div>
            </div>
            <div className="profile-action-stack">
              <RowButton icon="💸" label="Abrir painel financeiro" onClick={() => setPage("financeiro")} />
              <RowButton icon="🚪" label="Encerrar sessao" onClick={handleLogout} />
            </div>
          </div>
        </aside>
      </section>
    );
  }

  return (
    <>
      <section className="profile-layout">
        <div className="profile-main-column">
          <div className="profile-identity-card">
            <div className="profile-identity-top">
              <div className="perfil-av profile-av-large">{initials(currentUser?.fullName)}</div>
              <div className="profile-head-copy">
                <span className="hero-chip">
                  {currentUser?.role === "admin"
                    ? "Sindico administrador"
                    : currentUser?.role === "manager"
                      ? "Gestor auxiliar"
                      : "Morador verificado"}
                </span>
                <div className="perfil-nome">{currentUser?.fullName}</div>
                <div className="perfil-apt">Apartamento {currentUser?.apartment}</div>
                <div className="perfil-apt">{currentUser?.condominiumName}</div>
                <div className="stars">★★★★★</div>
                <div className="perfil-sub">
                  Perfil {currentUser?.role} ativo na plataforma com acesso liberado no condominio.
                </div>
              </div>
            </div>

            <div className="profile-metric-grid">
              <div className="profile-metric-card">
                <strong>{profileMetrics.listedItems}</strong>
                <span>itens anunciados</span>
              </div>
              <div className="profile-metric-card">
                <strong>{profileMetrics.rentedTimes}</strong>
                <span>locacoes concluidas</span>
              </div>
              <div className="profile-metric-card">
                <strong>{profileMetrics.activeRequests}</strong>
                <span>pedidos em andamento</span>
              </div>
              <div className="profile-metric-card profile-metric-accent">
                <strong>{currency(profileMetrics.completedRevenue)}</strong>
                <span>ganhos acumulados</span>
              </div>
            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Conta</span>
                <h3>Dados do seu acesso</h3>
              </div>
            </div>
            <div className="profile-info-grid">
              <div><span>E-mail</span><strong>{currentUser?.email || "Nao informado"}</strong></div>
              <div><span>Telefone</span><strong>{currentUser?.phone || "Nao informado"}</strong></div>
              <div><span>Apartamento</span><strong>{currentUser?.apartment}</strong></div>
              <div><span>Condominio</span><strong>{currentUser?.condominiumName}</strong></div>
            </div>
          </div>
        </div>

        <aside className="profile-side-column">
          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Atividade</span>
                <h3>Resumo rapido</h3>
              </div>
            </div>
            <div className="profile-activity-list">
              <div className="profile-activity-item">
                <strong>{profileMetrics.pendingActions}</strong>
                <span>pedidos aguardando sua resposta</span>
              </div>
              <div className="profile-activity-item">
                <strong>{myItems.length ? myItems[0].title : "Nenhum item ainda"}</strong>
                <span>ultimo item em destaque</span>
              </div>
              <div className="profile-activity-item">
                <strong>{rentals.length}</strong>
                <span>movimentacoes totais na sua conta</span>
              </div>
            </div>
          </div>

          <div className="profile-section-card">
            <div className="profile-section-head">
              <div>
                <span className="profile-section-kicker">Acoes rapidas</span>
                <h3>O que voce quer fazer agora</h3>
              </div>
            </div>
            <div className="profile-action-stack">
              <RowButton icon="📦" label="Gerenciar meus itens" onClick={() => setPage("anunciar")} />
              <RowButton icon="📋" label="Ver minhas locacoes" onClick={() => setPage("alugueis")} />
              {isManagement ? <RowButton icon="🛡️" label="Abrir painel do sindico" onClick={() => setPage("gestao")} /> : null}
              <RowButton icon="🚪" label="Encerrar sessao" onClick={handleLogout} />
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
