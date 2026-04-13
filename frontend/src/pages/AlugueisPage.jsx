import {
  badgeClass,
  currency,
  formatDateRangeBR,
  getPrimaryImage,
  itemStatusLabel,
  rentalLabel,
  sameId
} from "../utils/formatters.js";

export default function AlugueisPage({ app }) {
  const {
    rentalMessage,
    rentalError,
    rentals,
    currentUser,
    rentalDashboard,
    rentalViewOptions,
    rentalView,
    setRentalView,
    filteredRentals,
    handleRentalStatusChange,
    handleRentalPaymentRequest,
    myItems,
    setPage,
    handleEditItem,
    handleItemAvailabilityToggle,
    handleDeleteItem
  } = app;

  const rentalsAsRenter = rentals.filter(
    (rental) =>
      sameId(rental.renterId, currentUser?.id) &&
      !["completed", "cancelled", "rejected"].includes(rental.status)
  );
  const renterRentalHistory = rentals.filter(
    (rental) => sameId(rental.renterId, currentUser?.id) && rental.status === "completed"
  );
  const ownerRentalHistory = rentals.filter(
    (rental) => sameId(rental.ownerId, currentUser?.id) && rental.status === "completed"
  );

  return (
    <>
      {rentalMessage ? <div className="aviso aviso-green mb-20">{rentalMessage}</div> : null}
      {rentalError ? <div className="aviso aviso-orange mb-20">{rentalError}</div> : null}

      <section className="rentals-hero">
        <div className="rentals-hero-main">
          <span className="hero-chip">Controle operacional</span>
          <h2>Pedidos, aprovacoes e devolucoes em um so lugar</h2>
          <p>Veja o que voce recebeu, o que pediu e quais locacoes exigem acao agora.</p>
        </div>
        <div className="rentals-kpi-grid">
          <div className="rentals-kpi-card">
            <strong>{rentalDashboard.pending}</strong>
            <span>aguardando aprovacao</span>
          </div>
          <div className="rentals-kpi-card">
            <strong>{rentalDashboard.active}</strong>
            <span>locacoes ativas</span>
          </div>
          <div className="rentals-kpi-card">
            <strong>{rentalDashboard.mineBorrowed}</strong>
            <span>pedidos em aberto</span>
          </div>
          <div className="rentals-kpi-card rentals-kpi-accent">
            <strong>{currency(rentalDashboard.completedValue)}</strong>
            <span>ganhos concluidos</span>
          </div>
        </div>
      </section>

      <div className="rentals-filter-row">
        {rentalViewOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            className={`rentals-filter-pill ${rentalView === option.key ? "active" : ""}`}
            onClick={() => setRentalView(option.key)}
          >
            <span>{option.label}</span>
            <strong>{option.count}</strong>
          </button>
        ))}
      </div>

      {!filteredRentals.length ? (
        <div className="empty-explore-state rentals-empty-state">
          <div className="empty-state-illustration">📋</div>
          <h3>Nenhuma locacao nesta etapa</h3>
          <p>Quando houver pedidos ou alugueis ativos, o acompanhamento vai aparecer aqui com status e proximas acoes.</p>
        </div>
      ) : (
        <div className="rentals-board">
          {filteredRentals.map((rental) => {
            const isOwner = sameId(rental.ownerId, currentUser?.id);
            const isRenter = sameId(rental.renterId, currentUser?.id);
            const receivableAmount =
              Number(rental.totalAmount || 0) - Number(rental.platformFee || 0);
            const timelineSteps = [
              { key: "requested", label: "Solicitado" },
              { key: "approved", label: "Aprovado" },
              { key: "paid", label: "Pago" },
              { key: "pickup_pending", label: "Aguardando retirada" },
              { key: "active", label: "Em uso" },
              { key: "completed", label: "Concluido" }
            ];
            const currentStep = timelineSteps.findIndex((step) => step.key === rental.status);

            return (
              <article className="rentals-card" key={rental.id}>
                <div className="rentals-card-head">
                  <div className="rentals-item-mark">📦</div>
                  <div className="rentals-card-title">
                    <h3>{rental.itemTitle}</h3>
                    <p>{isOwner ? `Pedido recebido de ${rental.renterName}` : `Item de ${rental.ownerName}`}</p>
                  </div>
                  <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                </div>

                <div className="rentals-card-meta">
                  <div><span>Periodo</span><strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong></div>
                  <div><span>Total</span><strong>{currency(rental.totalAmount)}</strong></div>
                  <div><span>Taxa</span><strong>{currency(rental.platformFee)}</strong></div>
                  <div>
                    <span>{isOwner ? "Valor a receber" : "Papel"}</span>
                    <strong>{isOwner ? currency(receivableAmount) : "Voce utiliza"}</strong>
                  </div>
                </div>

                <div className="rentals-people-row">
                  <div className="rentals-person-chip">
                    <span>Dono</span>
                    <strong>{rental.ownerName}</strong>
                  </div>
                  <div className="rentals-person-chip">
                    <span>Locatario</span>
                    <strong>{rental.renterName}</strong>
                  </div>
                </div>

                <div className="rentals-timeline">
                  {timelineSteps.map((step, index) => {
                    const done = currentStep >= index || (rental.status === "completed" && index <= 3);

                    return (
                      <div key={step.key} className={`rentals-step ${done ? "done" : ""}`}>
                        <div className="rentals-step-dot" />
                        <span>{step.label}</span>
                      </div>
                    );
                  })}
                </div>

                {isOwner && rental.status === "paid" ? (
                  <div className="aviso aviso-blue rentals-inline-alert">
                    <span className="aviso-icon">i</span>
                    <span>Pagamento confirmado pelo locatario. Agora voce pode deixar a locacao aguardando retirada.</span>
                  </div>
                ) : null}

                {isRenter && rental.status === "paid" ? (
                  <div className="aviso aviso-green rentals-inline-alert">
                    <span className="aviso-icon">i</span>
                    <span>Pagamento realizado com sucesso. Aguarde o dono liberar a retirada do item.</span>
                  </div>
                ) : null}

                <div className="rentals-action-grid">
                  {isOwner && rental.status === "requested" ? (
                    <button type="button" className="btn btn-green" onClick={() => handleRentalStatusChange(rental.id, "approved")}>
                      Aprovar pedido
                    </button>
                  ) : null}
                  {isOwner && rental.status === "requested" ? (
                    <button type="button" className="btn btn-danger" onClick={() => handleRentalStatusChange(rental.id, "rejected")}>
                      Recusar
                    </button>
                  ) : null}
                  {isOwner && rental.status === "approved" ? (
                    <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "active")}>
                      Marcar retirada
                    </button>
                  ) : null}
                  {isOwner && rental.status === "active" ? (
                    <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "completed")}>
                      Confirmar devolucao
                    </button>
                  ) : null}
                  {isRenter && rental.status === "approved" ? (
                    <button type="button" className="btn btn-green" onClick={() => handleRentalPaymentRequest(rental)}>
                      Realizar pagamento
                    </button>
                  ) : null}
                  {isOwner && rental.status === "paid" ? (
                    <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "pickup_pending")}>
                      Aguardar retirada
                    </button>
                  ) : null}
                  {isOwner && rental.status === "pickup_pending" ? (
                    <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "active")}>
                      Marcar em uso
                    </button>
                  ) : null}
                  {(isOwner || isRenter) && ["requested", "approved"].includes(rental.status) ? (
                    <button type="button" className="btn btn-outline" onClick={() => handleRentalStatusChange(rental.id, "cancelled")}>
                      Cancelar
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="rentals-assets-section">
        <div className="rentals-assets-head">
          <div>
            <span className="profile-section-kicker">Gestao pessoal</span>
            <h3>Organize o que voce publica e o que voce aluga</h3>
            <p>Separe rapidamente seus anuncios dos itens que voce pegou com outros moradores.</p>
          </div>
        </div>

        <div className="rentals-assets-grid">
          <div className="rentals-assets-column">
            <section className="rentals-subpanel">
              <div className="rentals-assets-title-row">
                <div>
                  <h4>Itens que publiquei</h4>
                  <p>Edite, ajuste valores ou exclua os itens que outros moradores podem alugar.</p>
                </div>
                <div className="rentals-assets-title-actions">
                  <span className="rentals-count-chip">{myItems.length} itens</span>
                  <button type="button" className="btn btn-blue btn-mini" onClick={() => setPage("anunciar")}>
                    Novo item
                  </button>
                </div>
              </div>

              <div className="rentals-subpanel-body">
                {!myItems.length ? (
                  <div className="rentals-asset-empty">
                    Voce ainda nao publicou nenhum item para locacao no condominio.
                  </div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {myItems.map((item) => (
                      <article className="rentals-item-manage-card" key={`manage-item-${item.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb">
                              {getPrimaryImage(item.imageUrl) ? <img src={getPrimaryImage(item.imageUrl)} alt={item.title} /> : <span>📦</span>}
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{item.title}</strong>
                              <span>{item.category || "Sem categoria"} - {item.conditionNote || "Sem observacoes"}</span>
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(item.status || "available")}`}>
                            {itemStatusLabel(item.status || "available")}
                          </span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Valor por dia</span>
                            <strong>{currency(item.dailyPrice)}</strong>
                          </div>
                          <div>
                            <span>Valor mensal</span>
                            <strong>{currency(item.depositAmount)}</strong>
                          </div>
                        </div>
                        <div className="rentals-inline-actions">
                          <button type="button" className="btn btn-outline btn-mini" onClick={() => handleEditItem(item)}>
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-mini"
                            onClick={() =>
                              handleItemAvailabilityToggle(
                                item,
                                item.status === "available" || !item.status ? "unavailable" : "available"
                              )
                            }
                          >
                            {item.status === "available" || !item.status ? "Marcar indisponivel" : "Reativar item"}
                          </button>
                          <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>
                            Excluir
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="rentals-subpanel rentals-history-block">
              <div className="rentals-assets-title-row rentals-subsection-head">
                <div>
                  <h4>Historico dos meus itens alugados</h4>
                  <p>Depois da devolucao, os alugueis concluidos ficam registrados aqui.</p>
                </div>
                <span className="rentals-count-chip">{ownerRentalHistory.length} concluidos</span>
              </div>

              <div className="rentals-subpanel-body">
                {!ownerRentalHistory.length ? (
                  <div className="rentals-asset-empty">
                    Quando um morador devolver um item seu e a locacao for concluida, ela vai aparecer neste historico.
                  </div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {ownerRentalHistory.map((rental) => (
                      <article className="rentals-item-manage-card history" key={`owner-history-${rental.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb history">
                              <span>📘</span>
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{rental.itemTitle}</strong>
                              <span>Alugado para {rental.renterName}</span>
                              {rental.itemDeletedAt ? <small className="history-flag">Anuncio removido</small> : null}
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Periodo</span>
                            <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                          </div>
                          <div>
                            <span>Valor recebido</span>
                            <strong>{currency(Number(rental.totalAmount || 0) - Number(rental.platformFee || 0))}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="rentals-assets-column">
            <section className="rentals-subpanel">
              <div className="rentals-assets-title-row">
                <div>
                  <h4>Itens que estou alugando</h4>
                  <p>Veja os itens pedidos por voce, com status, dono e proximos passos.</p>
                </div>
                <span className="rentals-count-chip">{rentalsAsRenter.length} itens</span>
              </div>

              <div className="rentals-subpanel-body">
                {!rentalsAsRenter.length ? (
                  <div className="rentals-asset-empty">
                    Nenhum item alugado por voce ainda. Quando fizer um pedido, ele vai aparecer aqui.
                  </div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {rentalsAsRenter.map((rental) => (
                      <article className="rentals-item-manage-card borrowed" key={`borrowed-item-${rental.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb borrowed">
                              <span>🤝</span>
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{rental.itemTitle}</strong>
                              <span>Com {rental.ownerName}</span>
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Periodo</span>
                            <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                          </div>
                          <div>
                            <span>Total</span>
                            <strong>{currency(rental.totalAmount)}</strong>
                          </div>
                        </div>
                        <div className="rentals-inline-actions">
                          <button type="button" className="btn btn-outline btn-mini" onClick={() => setRentalView("meus")}>
                            Ver no painel
                          </button>
                          {rental.status === "approved" ? (
                            <button
                              type="button"
                              className="btn btn-green btn-mini"
                              onClick={() => handleRentalPaymentRequest(rental)}
                            >
                              Pagar agora
                            </button>
                          ) : null}
                          {rental.status === "paid" ? (
                            <span className="rentals-inline-note">Pagamento enviado. Aguarde a retirada.</span>
                          ) : null}
                          {["requested", "approved"].includes(rental.status) ? (
                            <button
                              type="button"
                              className="btn btn-danger btn-mini"
                              onClick={() => handleRentalStatusChange(rental.id, "cancelled")}
                            >
                              Cancelar
                            </button>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="rentals-subpanel rentals-history-block">
              <div className="rentals-assets-title-row rentals-subsection-head">
                <div>
                  <h4>Historico do que eu aluguei</h4>
                  <p>Quando a devolucao for concluida, o item sai do painel atual e fica salvo aqui.</p>
                </div>
                <span className="rentals-count-chip">{renterRentalHistory.length} concluidos</span>
              </div>

              <div className="rentals-subpanel-body">
                {!renterRentalHistory.length ? (
                  <div className="rentals-asset-empty">Seus alugueis concluidos vao aparecer aqui como historico.</div>
                ) : (
                  <div className="rentals-asset-card-grid">
                    {renterRentalHistory.map((rental) => (
                      <article className="rentals-item-manage-card history" key={`renter-history-${rental.id}`}>
                        <div className="rentals-item-manage-head">
                          <div className="rentals-item-manage-main">
                            <div className="rentals-item-thumb history">
                              <span>🧾</span>
                            </div>
                            <div className="rentals-item-manage-copy">
                              <strong>{rental.itemTitle}</strong>
                              <span>Item de {rental.ownerName}</span>
                              {rental.itemDeletedAt ? <small className="history-flag">Anuncio removido</small> : null}
                            </div>
                          </div>
                          <span className={`badge ${badgeClass(rental.status)}`}>{rentalLabel(rental.status)}</span>
                        </div>
                        <div className="rentals-item-manage-meta">
                          <div>
                            <span>Periodo</span>
                            <strong>{formatDateRangeBR(rental.startDate, rental.endDate)}</strong>
                          </div>
                          <div>
                            <span>Total pago</span>
                            <strong>{currency(rental.totalAmount)}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
