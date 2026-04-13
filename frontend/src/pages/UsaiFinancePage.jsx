import { useMemo, useState } from "react";
import { currency, formatDateBR, formatDateRangeBR, rentalLabel } from "../utils/formatters.js";

function sumBy(entries, selector) {
  return entries.reduce((total, entry) => total + Number(selector(entry) || 0), 0);
}

function monthLabel(value) {
  if (!value) return "Sem periodo";
  return value.replace(".", "").replace(/(^\w)/, (letter) => letter.toUpperCase());
}

function payoutLabel(entry) {
  if (entry.payoutStatus === "paid") return "Concluido";
  if (entry.payoutStatus === "rejected") return "Negado";
  if (entry.status === "completed") return "Pendente";
  if (["paid", "pickup_pending", "active"].includes(entry.status)) return "Em custodia";
  if (entry.status === "approved") return "Aprovado";
  if (entry.status === "rejected") return "Rejeitado";
  return rentalLabel(entry.status);
}

function payoutClass(entry) {
  if (entry.payoutStatus === "paid") return "status-concl";
  if (entry.payoutStatus === "rejected") return "status-rejeit";
  if (entry.status === "completed") return "status-pend";
  if (["paid", "pickup_pending", "active"].includes(entry.status)) return "status-aprov";
  if (entry.status === "rejected") return "status-rejeit";
  return "status-neutral";
}

function dotClass(entry) {
  if (entry.payoutStatus === "paid") return "dot-concl";
  if (entry.payoutStatus === "rejected") return "dot-rejeit";
  if (entry.status === "completed") return "dot-pend";
  if (["paid", "pickup_pending", "active"].includes(entry.status)) return "dot-aprov";
  if (entry.status === "rejected") return "dot-rejeit";
  return "dot-neutral";
}

function initialsFor(name) {
  return (name || "UF")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0])
    .join("")
    .toUpperCase();
}

function entryReferenceDate(entry) {
  return (
    entry.payoutPaidAt ||
    entry.paymentReceivedAt ||
    entry.endDate ||
    entry.startDate ||
    entry.createdAt ||
    ""
  );
}

function sameDay(reference, filter) {
  if (!filter) return true;
  if (!reference) return false;
  return String(reference).slice(0, 10) === filter;
}

function sortEntries(entries, mode) {
  const cloned = [...entries];

  cloned.sort((left, right) => {
    if (mode === "maior") {
      return Number(right.netAmount || 0) - Number(left.netAmount || 0);
    }

    if (mode === "menor") {
      return Number(left.netAmount || 0) - Number(right.netAmount || 0);
    }

    const leftTime = new Date(entryReferenceDate(left) || 0).getTime();
    const rightTime = new Date(entryReferenceDate(right) || 0).getTime();

    if (mode === "antigos") return leftTime - rightTime;
    return rightTime - leftTime;
  });

  return cloned;
}

export default function UsaiFinancePage({ app }) {
  const {
    financeSummary,
    financeEntries,
    financeReport,
    financeMessage,
    financeError,
    clearFinanceMessage,
    clearFinanceError,
    handleMarkPayoutPaid,
    handleRejectPayout,
    handleFinanceRefresh
  } = app;

  const [activeFilter, setActiveFilter] = useState("todos");
  const [activeTab, setActiveTab] = useState("saques");
  const [payoutDateFilter, setPayoutDateFilter] = useState("");
  const [payoutSort, setPayoutSort] = useState("recentes");
  const [activityDateFilter, setActivityDateFilter] = useState("");
  const [activitySort, setActivitySort] = useState("recentes");
  const [historyDateFilter, setHistoryDateFilter] = useState("");
  const [historySort, setHistorySort] = useState("recentes");

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      }).format(new Date()),
    []
  );

  const pendingPayouts = useMemo(
    () =>
      financeEntries.filter(
        (entry) => entry.status === "completed" && entry.payoutStatus === "pending"
      ),
    [financeEntries]
  );

  const custodyEntries = useMemo(
    () =>
      financeEntries.filter((entry) =>
        ["paid", "pickup_pending", "active"].includes(entry.status)
      ),
    [financeEntries]
  );

  const completedPayouts = useMemo(
    () => financeEntries.filter((entry) => entry.payoutStatus === "paid"),
    [financeEntries]
  );

  const rejectedPayouts = useMemo(
    () => financeEntries.filter((entry) => entry.payoutStatus === "rejected"),
    [financeEntries]
  );

  const visiblePayouts = useMemo(() => {
    let base = financeEntries;

    if (activeFilter === "pendente") base = pendingPayouts;
    if (activeFilter === "custodia") base = custodyEntries;
    if (activeFilter === "concluido") base = completedPayouts;
    if (activeFilter === "rejeitado") base = rejectedPayouts;

    return sortEntries(
      base.filter((entry) => sameDay(entryReferenceDate(entry), payoutDateFilter)),
      payoutSort
    );
  }, [
    activeFilter,
    completedPayouts,
    custodyEntries,
    financeEntries,
    payoutDateFilter,
    payoutSort,
    pendingPayouts,
    rejectedPayouts
  ]);

  const activityEntries = useMemo(
    () =>
      sortEntries(
        financeEntries.filter((entry) => sameDay(entryReferenceDate(entry), activityDateFilter)),
        activitySort
      ).slice(0, 8),
    [activityDateFilter, activitySort, financeEntries]
  );

  const chartBars = useMemo(() => {
    const rows = financeReport.slice(-6);
    const maxValue = Math.max(
      1,
      ...rows.map((entry) =>
        Math.max(Number(entry.receivedAmount || 0), Number(entry.paidOutAmount || 0))
      )
    );

    return rows.map((entry) => ({
      ...entry,
      shortLabel: monthLabel(entry.label).slice(0, 3),
      receivedHeight: `${Math.max((Number(entry.receivedAmount || 0) / maxValue) * 100, 8)}%`,
      payoutHeight: `${Math.max((Number(entry.paidOutAmount || 0) / maxValue) * 100, 8)}%`
    }));
  }, [financeReport]);

  const monthlyPaid = useMemo(
    () => sumBy(completedPayouts, (entry) => entry.netAmount),
    [completedPayouts]
  );

  const topRecipients = useMemo(() => {
    const recipients = new Map();

    for (const entry of financeEntries) {
      const current = recipients.get(entry.ownerName) || {
        ownerName: entry.ownerName,
        condominiumName: entry.condominiumName || "Sem condominio",
        volume: 0,
        pending: 0,
        rentals: 0
      };

      current.volume += Number(entry.netAmount || 0);
      current.pending +=
        entry.status === "completed" && entry.payoutStatus === "pending"
          ? Number(entry.netAmount || 0)
          : 0;
      current.rentals += 1;
      recipients.set(entry.ownerName, current);
    }

    return Array.from(recipients.values())
      .sort((left, right) => right.volume - left.volume)
      .slice(0, 6);
  }, [financeEntries]);

  const filteredCompletedPayouts = useMemo(
    () =>
      sortEntries(
        completedPayouts.filter((entry) => sameDay(entryReferenceDate(entry), historyDateFilter)),
        historySort
      ),
    [completedPayouts, historyDateFilter, historySort]
  );

  const totalRowsLabel = `${visiblePayouts.length} ${
    visiblePayouts.length === 1 ? "registro" : "registros"
  }`;

  return (
    <section className="finance-console-page">
      {financeMessage ? (
        <div className="aviso aviso-green mb-20 finance-alert">
          <span>{financeMessage}</span>
          <button type="button" className="finance-alert-close" onClick={clearFinanceMessage}>
            ×
          </button>
        </div>
      ) : null}
      {financeError ? (
        <div className="aviso aviso-orange mb-20 finance-alert">
          <span>{financeError}</span>
          <button type="button" className="finance-alert-close" onClick={clearFinanceError}>
            ×
          </button>
        </div>
      ) : null}

      <div className="finance-console-topbar">
        <div className="finance-console-topbar-left finance-console-topbar-brandonly">
          <div className="logo finance-console-logo-wordmark">
            <span className="logo-u">U</span>
            <span className="logo-word">saí</span>
          </div>
          <div>
            <div className="finance-console-brandline">
              <span className="finance-console-brand">Financeiro USAI</span>
            </div>
            <div className="finance-console-sub">Controle financeiro da plataforma e dos repasses</div>
          </div>
        </div>

        <div className="finance-console-topbar-right">
          <span className="finance-console-date">Hoje, {todayLabel}</span>
          <button type="button" className="finance-console-ghost-btn" onClick={handleFinanceRefresh}>
            Atualizar
          </button>
        </div>
      </div>

      <div className="finance-console-section">
        <div className="finance-console-metrics">
          <article className="finance-console-metric">
            <div className="finance-console-metric-label">Volume total do mes</div>
            <div className="finance-console-metric-value">{currency(financeSummary.totalReceived)}</div>
            <div className="finance-console-metric-sub metric-up">Entradas confirmadas da operacao</div>
          </article>

          <article className="finance-console-metric">
            <div className="finance-console-metric-label">Repasses pendentes</div>
            <div className="finance-console-metric-value">{pendingPayouts.length}</div>
            <div className="finance-console-metric-sub metric-warn">
              {currency(financeSummary.pendingPayoutAmount)} aguardando liberacao
            </div>
          </article>

          <article className="finance-console-metric">
            <div className="finance-console-metric-label">Repasses pagos</div>
            <div className="finance-console-metric-value">{currency(monthlyPaid)}</div>
            <div className="finance-console-metric-sub metric-up">
              {financeSummary.completedPayoutCount} repasses marcados
            </div>
          </article>

          <article className="finance-console-metric">
            <div className="finance-console-metric-label">Taxa da plataforma</div>
            <div className="finance-console-metric-value">{currency(financeSummary.platformRevenue)}</div>
            <div className="finance-console-metric-sub">Receita acumulada da USAI</div>
          </article>
        </div>

        <div className="finance-console-two-col">
          <article className="finance-console-card finance-console-card-fixed">
            <div className="finance-console-card-title">Volume mensal (R$)</div>
            <div className="finance-console-legend">
              <span className="legend-item">
                <i className="legend-sq legend-green" />
                Alugueis
              </span>
              <span className="legend-item">
                <i className="legend-sq legend-blue" />
                Repasses
              </span>
            </div>

            <div className="finance-console-chart">
              {chartBars.length ? (
                chartBars.map((entry) => (
                  <div key={`chart-${entry.label}`} className="finance-console-chart-col">
                    <div className="finance-console-chart-track">
                      <span
                        className="finance-console-chart-bar rent"
                        style={{ height: entry.receivedHeight }}
                        title={`Recebido ${currency(entry.receivedAmount)}`}
                      />
                      <span
                        className="finance-console-chart-bar payout"
                        style={{ height: entry.payoutHeight }}
                        title={`Repassado ${currency(entry.paidOutAmount)}`}
                      />
                    </div>
                    <span>{entry.shortLabel}</span>
                  </div>
                ))
              ) : (
                <div className="finance-console-empty">Sem dados suficientes para o grafico.</div>
              )}
            </div>
          </article>

          <article className="finance-console-card finance-console-card-fixed">
            <div className="finance-console-card-headline">
              <div>
                <div className="finance-console-card-title">Atividade recente</div>
                <div className="finance-console-card-note">Ultimas movimentacoes financeiras da plataforma.</div>
              </div>
            </div>

            <div className="finance-console-toolbar">
              <input
                type="date"
                className="finance-console-field"
                value={activityDateFilter}
                onChange={(event) => setActivityDateFilter(event.target.value)}
              />
              <select
                className="finance-console-field"
                value={activitySort}
                onChange={(event) => setActivitySort(event.target.value)}
              >
                <option value="recentes">Mais recentes</option>
                <option value="antigos">Mais antigos</option>
                <option value="maior">Maior valor</option>
                <option value="menor">Menor valor</option>
              </select>
            </div>

            <div className="finance-console-scroll-panel finance-console-activity-scroll">
              {activityEntries.length ? (
                <ul className="finance-console-activity-list">
                  {activityEntries.map((entry, index) => (
                    <li key={`activity-${entry.id}-${index}`} className="finance-console-activity-item">
                      <div className={`finance-console-activity-avatar tone-${index % 6}`}>
                        {initialsFor(entry.ownerName)}
                      </div>
                      <div className="finance-console-activity-text">
                        <div className="finance-console-activity-main">
                          {entry.ownerName} - {entry.itemTitle}
                        </div>
                        <div className="finance-console-activity-time">
                          {payoutLabel(entry)} em {formatDateBR(entryReferenceDate(entry))}
                        </div>
                      </div>
                      <div className="finance-console-activity-value">{currency(entry.netAmount)}</div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="finance-console-empty">Nao ha movimentacoes para os filtros selecionados.</div>
              )}
            </div>
          </article>
        </div>

        <div className="finance-console-card">
          <div className="finance-console-card-headline">
            <div>
              <div className="finance-console-card-title">Solicitacoes de saque</div>
              <div className="finance-console-card-note">
                Gerencie pedidos de repasse, valores sob custodia e comprovacoes de pagamento.
              </div>
            </div>
            <div className="finance-console-total-label">{totalRowsLabel}</div>
          </div>

          <div className="finance-console-toolbar finance-console-toolbar-wide">
            <div className="finance-console-filterbar">
              <button
                type="button"
                className={`finance-console-filter ${activeFilter === "todos" ? "active" : ""}`}
                onClick={() => setActiveFilter("todos")}
              >
                Todos
              </button>
              <button
                type="button"
                className={`finance-console-filter ${activeFilter === "pendente" ? "active" : ""}`}
                onClick={() => setActiveFilter("pendente")}
              >
                Pendentes
              </button>
              <button
                type="button"
                className={`finance-console-filter ${activeFilter === "custodia" ? "active" : ""}`}
                onClick={() => setActiveFilter("custodia")}
              >
                Em custodia
              </button>
              <button
                type="button"
                className={`finance-console-filter ${activeFilter === "concluido" ? "active" : ""}`}
                onClick={() => setActiveFilter("concluido")}
              >
                Concluidos
              </button>
              <button
                type="button"
                className={`finance-console-filter ${activeFilter === "rejeitado" ? "active" : ""}`}
                onClick={() => setActiveFilter("rejeitado")}
              >
                Negados
              </button>
            </div>

            <div className="finance-console-toolbar-group">
              <input
                type="date"
                className="finance-console-field"
                value={payoutDateFilter}
                onChange={(event) => setPayoutDateFilter(event.target.value)}
              />
              <select
                className="finance-console-field"
                value={payoutSort}
                onChange={(event) => setPayoutSort(event.target.value)}
              >
                <option value="recentes">Mais recentes</option>
                <option value="antigos">Mais antigos</option>
                <option value="maior">Maior valor</option>
                <option value="menor">Menor valor</option>
              </select>
            </div>
          </div>

          <div className="finance-console-table-wrap finance-console-table-scroll">
            <table className="finance-console-table">
              <thead>
                <tr>
                  <th>Recebedor</th>
                  <th>Item</th>
                  <th>Liquido</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {visiblePayouts.length ? (
                  visiblePayouts.map((entry, index) => (
                    <tr key={`finance-row-${entry.id}`}>
                      <td>
                        <div className="finance-console-user-cell">
                          <div className={`finance-console-user-av tone-${index % 6}`}>
                            {initialsFor(entry.ownerName)}
                          </div>
                          <div>
                            <div className="finance-console-user-name">{entry.ownerName}</div>
                            <div className="finance-console-user-sub">
                              {entry.condominiumName || "Sem condominio"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="finance-console-cell-main">{entry.itemTitle}</div>
                        <div className="finance-console-cell-sub">
                          {formatDateRangeBR(entry.startDate, entry.endDate)}
                        </div>
                      </td>
                      <td>
                        <div className="finance-console-cell-main">{currency(entry.netAmount)}</div>
                        <div className="finance-console-cell-sub">
                          taxa {currency(entry.platformFee)}
                        </div>
                      </td>
                      <td>{formatDateBR(entry.paymentReceivedAt)}</td>
                      <td>
                        <span className={`finance-console-status ${payoutClass(entry)}`}>
                          <i className={`dot ${dotClass(entry)}`} />
                          {payoutLabel(entry)}
                        </span>
                      </td>
                      <td>
                        <div className="finance-console-action-group">
                          {entry.status === "completed" && entry.payoutStatus === "pending" ? (
                            <>
                              <button
                                type="button"
                                className="finance-console-btn btn-green"
                                onClick={() => handleMarkPayoutPaid(entry.id)}
                              >
                                Aprovar
                              </button>
                              <button
                                type="button"
                                className="finance-console-btn btn-danger"
                                onClick={() => handleRejectPayout(entry.id)}
                              >
                                Negar
                              </button>
                            </>
                          ) : (
                            <span className="finance-console-muted">Sem acao</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="finance-console-empty">Nenhum registro encontrado para este filtro.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="finance-console-tabs">
          <button
            type="button"
            className={`finance-console-tab ${activeTab === "saques" ? "active" : ""}`}
            onClick={() => setActiveTab("saques")}
          >
            Repasses
          </button>
          <button
            type="button"
            className={`finance-console-tab ${activeTab === "fluxo" ? "active" : ""}`}
            onClick={() => setActiveTab("fluxo")}
          >
            Fluxo financeiro
          </button>
          <button
            type="button"
            className={`finance-console-tab ${activeTab === "relatorios" ? "active" : ""}`}
            onClick={() => setActiveTab("relatorios")}
          >
            Relatorios
          </button>
        </div>

        {activeTab === "saques" ? (
          <div className="finance-console-two-col">
            <article className="finance-console-card compact finance-console-card-fixed">
              <div className="finance-console-card-headline">
                <div>
                  <div className="finance-console-card-title">Pendencias de repasse</div>
                  <div className="finance-console-card-note">Pedidos aguardando aprovacao da USAI.</div>
                </div>
              </div>

              <div className="finance-console-scroll-panel finance-console-list-scroll">
                {pendingPayouts.length ? (
                  <div className="finance-console-list">
                    {pendingPayouts.map((entry) => (
                      <div key={`pending-${entry.id}`} className="finance-console-list-row finance-console-list-row-rich">
                        <div>
                          <strong>{entry.ownerName}</strong>
                          <span>{entry.itemTitle}</span>
                        </div>
                        <div className="finance-console-list-values">
                          <strong>{currency(entry.netAmount)}</strong>
                          <span>{formatDateBR(entry.endDate)}</span>
                        </div>
                        <div className="finance-console-inline-actions">
                          <button
                            type="button"
                            className="finance-console-btn btn-green"
                            onClick={() => handleMarkPayoutPaid(entry.id)}
                          >
                            Aprovar
                          </button>
                          <button
                            type="button"
                            className="finance-console-btn btn-danger"
                            onClick={() => handleRejectPayout(entry.id)}
                          >
                            Negar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="finance-console-empty">Nao ha repasses aguardando aprovacao no momento.</div>
                )}
              </div>
            </article>

            <article className="finance-console-card compact finance-console-card-fixed">
              <div className="finance-console-card-headline">
                <div>
                  <div className="finance-console-card-title">Repasses realizados</div>
                  <div className="finance-console-card-note">Historico dos valores ja liberados.</div>
                </div>
              </div>

              <div className="finance-console-toolbar">
                <input
                  type="date"
                  className="finance-console-field"
                  value={historyDateFilter}
                  onChange={(event) => setHistoryDateFilter(event.target.value)}
                />
                <select
                  className="finance-console-field"
                  value={historySort}
                  onChange={(event) => setHistorySort(event.target.value)}
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="antigos">Mais antigos</option>
                  <option value="maior">Maior valor</option>
                  <option value="menor">Menor valor</option>
                </select>
              </div>

              <div className="finance-console-scroll-panel finance-console-list-scroll">
                {filteredCompletedPayouts.length ? (
                  <div className="finance-console-list">
                    {filteredCompletedPayouts.map((entry) => (
                      <div key={`done-${entry.id}`} className="finance-console-list-row">
                        <div>
                          <strong>{entry.ownerName}</strong>
                          <span>{formatDateBR(entry.payoutPaidAt || entry.endDate)}</span>
                        </div>
                        <div className="finance-console-list-values">
                          <strong>{currency(entry.netAmount)}</strong>
                          <span>concluido</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="finance-console-empty">Nenhum repasse encontrado para os filtros selecionados.</div>
                )}
              </div>
            </article>
          </div>
        ) : null}

        {activeTab === "fluxo" ? (
          <div className="finance-console-two-col">
            <article className="finance-console-card compact finance-console-card-fixed">
              <div className="finance-console-card-title">Valores em custodia</div>
              <div className="finance-console-scroll-panel finance-console-list-scroll">
                {custodyEntries.length ? (
                  <div className="finance-console-list">
                    {custodyEntries.map((entry) => (
                      <div key={`custody-${entry.id}`} className="finance-console-list-row">
                        <div>
                          <strong>{entry.itemTitle}</strong>
                          <span>
                            {entry.ownerName} - {payoutLabel(entry)}
                          </span>
                        </div>
                        <div className="finance-console-list-values">
                          <strong>{currency(entry.netAmount)}</strong>
                          <span>{formatDateRangeBR(entry.startDate, entry.endDate)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="finance-console-empty">Nao ha valores em custodia neste momento.</div>
                )}
              </div>
            </article>

            <article className="finance-console-card compact finance-console-card-fixed">
              <div className="finance-console-card-title">Top recebedores</div>
              <div className="finance-console-scroll-panel finance-console-list-scroll">
                {topRecipients.length ? (
                  <div className="finance-console-list">
                    {topRecipients.map((entry, index) => (
                      <div key={`top-${entry.ownerName}-${index}`} className="finance-console-list-row rank-row">
                        <div className="finance-console-rank">{index + 1}</div>
                        <div>
                          <strong>{entry.ownerName}</strong>
                          <span>{entry.condominiumName}</span>
                        </div>
                        <div className="finance-console-list-values">
                          <strong>{currency(entry.volume)}</strong>
                          <span>{entry.rentals} locacoes</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="finance-console-empty">Os maiores recebedores aparecerao aqui.</div>
                )}
              </div>
            </article>
          </div>
        ) : null}

        {activeTab === "relatorios" ? (
          <div className="finance-console-scroll-panel finance-console-report-scroll">
            <div className="finance-console-report-grid">
              {financeReport.length ? (
                financeReport.map((entry) => (
                  <article key={`report-${entry.label}`} className="finance-console-report-card">
                    <div className="finance-console-report-title">{monthLabel(entry.label)}</div>
                    <div className="finance-console-report-row">
                      <span>Recebido</span>
                      <strong>{currency(entry.receivedAmount)}</strong>
                    </div>
                    <div className="finance-console-report-row">
                      <span>Repassado</span>
                      <strong>{currency(entry.paidOutAmount)}</strong>
                    </div>
                    <div className="finance-console-report-row">
                      <span>Taxa USAI</span>
                      <strong>{currency(entry.platformRevenue)}</strong>
                    </div>
                  </article>
                ))
              ) : (
                <div className="finance-console-empty">Ainda nao ha relatorios suficientes para exibir.</div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
