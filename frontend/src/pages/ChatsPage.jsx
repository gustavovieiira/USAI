import { Field } from "../components/ui.jsx";
import { badgeClass, initials, sameId } from "../utils/formatters.js";

export default function ChatsPage({ app }) {
  const {
    selectedChat,
    selectedChatItem,
    currentUser,
    chatThreads,
    filteredChatThreads,
    selectedChatId,
    setSelectedChatId,
    pendingChatThreadId,
    setPendingChatThreadId,
    setChatDraft,
    chatSearchTerm,
    setChatSearchTerm,
    handleDeleteChatThread,
    chatMessages,
    chatMessageListRef,
    chatRentalOpen,
    setChatRentalOpen,
    handleRentalSubmit,
    rentalForms,
    onRentalChange,
    selectedChatRentalItems,
    chatDraft,
    handleSendChatMessage,
    setPage
  } = app;

  const canRequestRental =
    selectedChat &&
    !sameId(selectedChat.ownerId, currentUser?.id) &&
    selectedChatRentalItems.length > 0;

  return (
    <>
      <section className="chat-hero">
        <div className="chat-hero-main">
          <span className="hero-chip">Conversas do condominio</span>
          <h2>Converse com o morador antes de combinar a locacao</h2>
          <p>
            Use o chat para confirmar disponibilidade, tirar duvidas e alinhar
            retirada ou devolucao do item.
          </p>
        </div>
        <div className="chat-hero-side">
          <div className="hero-side-card">
            <span>Conversas abertas</span>
            <strong>{chatThreads.length}</strong>
          </div>
          <div className="hero-side-card">
            <span>Chat ativo</span>
            <strong>
              {selectedChat
                ? sameId(selectedChat.ownerId, currentUser?.id)
                  ? selectedChat.requesterName
                  : selectedChat.ownerName
                : "Selecione uma conversa"}
            </strong>
          </div>
        </div>
      </section>

      <section className="chat-layout">
        <aside className="chat-sidebar">
          <div className="chat-sidebar-head">
            <h3>Conversas</h3>
            <span>{chatThreads.length}</span>
          </div>
          <input
            className="form-input chat-search-input"
            value={chatSearchTerm}
            onChange={(event) => setChatSearchTerm(event.target.value)}
            placeholder="Buscar morador, item ou apartamento"
          />
          {!chatThreads.length ? (
            <div className="chat-empty-search">
              Nenhuma conversa iniciada ainda. Abra a vitrine e clique em "Ver disponibilidade".
            </div>
          ) : !filteredChatThreads.length ? (
            <div className="chat-empty-search">Nenhuma conversa encontrada para esse filtro.</div>
          ) : (
            <div className="chat-thread-list">
              {filteredChatThreads.map((conversation) => {
                const counterpart = sameId(conversation.ownerId, currentUser?.id)
                  ? {
                      name: conversation.requesterName,
                      apartment: conversation.requesterApartment
                    }
                  : {
                      name: conversation.ownerName,
                      apartment: conversation.ownerApartment
                    };

                return (
                  <div
                    key={conversation.id}
                    className={`chat-thread-card ${sameId(selectedChatId, conversation.id) ? "active" : ""}`}
                  >
                    <div className="chat-thread-top">
                      <button
                        type="button"
                        className="chat-thread-main"
                        onClick={() => {
                          setSelectedChatId(conversation.id);
                          setPendingChatThreadId(null);
                          setChatDraft("");
                        }}
                      >
                        <div className="owner-avatar">{initials(counterpart.name)}</div>
                        <div>
                          <strong>{counterpart.name}</strong>
                          <span>{counterpart.apartment}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        className="chat-delete-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDeleteChatThread(conversation.id);
                        }}
                        aria-label={`Apagar conversa com ${counterpart.name}`}
                        title="Apagar conversa"
                      >
                        x
                      </button>
                    </div>
                    <button
                      type="button"
                      className="chat-thread-body"
                      onClick={() => {
                        setSelectedChatId(conversation.id);
                        setPendingChatThreadId(null);
                        setChatDraft("");
                      }}
                    >
                      <div className="chat-thread-item">
                        {conversation.itemTitle || "Conversa geral"}
                      </div>
                      <p>{conversation.lastMessage || "Conversa iniciada"}</p>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {!chatThreads.length ? (
          <div className="empty-explore-state">
            <div className="empty-state-illustration">💬</div>
            <h3>Nenhuma conversa iniciada ainda</h3>
            <p>
              Abra a vitrine de itens e clique em "Ver disponibilidade" para
              iniciar uma conversa com o morador.
            </p>
            <button type="button" className="btn btn-blue" onClick={() => setPage("explorar")}>
              Explorar itens
            </button>
          </div>
        ) : (
          <div className="chat-panel">
            {selectedChat ? (
              <>
                <div className="chat-panel-head">
                  {(() => {
                    const counterpart = sameId(selectedChat.ownerId, currentUser?.id)
                      ? {
                          name: selectedChat.requesterName,
                          apartment: selectedChat.requesterApartment
                        }
                      : {
                          name: selectedChat.ownerName,
                          apartment: selectedChat.ownerApartment
                        };

                    return (
                      <div className="chat-panel-context">
                        <div className="owner-avatar">{initials(counterpart.name)}</div>
                        <div>
                          <h3>{counterpart.name}</h3>
                          <p>{counterpart.apartment}</p>
                          {selectedChat.itemTitle ? (
                            <p className="chat-context-line">
                              Conversa atual sobre {selectedChat.itemTitle}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    );
                  })()}
                  <span className="badge badge-blue">
                    {sameId(selectedChat.ownerId, currentUser?.id)
                      ? selectedChat.requesterApartment || "Apartamento nao informado"
                      : selectedChat.ownerApartment || "Apartamento nao informado"}
                  </span>
                </div>

                <div className="chat-message-list" ref={chatMessageListRef}>
                  {chatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`chat-bubble ${sameId(message.senderId, currentUser?.id) ? "outgoing" : "incoming"}`}
                    >
                      <span>{message.body}</span>
                    </div>
                  ))}
                </div>

                <div className="chat-composer">
                  {selectedChat && !sameId(selectedChat.ownerId, currentUser?.id) ? (
                    <div className="chat-rental-card">
                      <div className="chat-rental-copy">
                        <strong>Gostou do item?</strong>
                        <span>
                          {canRequestRental
                            ? "Resolva tudo nesta mesma conversa e escolha qual item deseja solicitar."
                            : "Este morador nao tem itens disponiveis para novas locacoes neste momento."}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-mini"
                        disabled={!canRequestRental}
                        onClick={() => setChatRentalOpen((current) => !current)}
                      >
                        {chatRentalOpen ? "Fechar pedido" : "Solicitar locacao"}
                      </button>
                    </div>
                  ) : null}

                  {chatRentalOpen && selectedChat ? (
                    <form className="chat-rental-form" onSubmit={(event) => handleRentalSubmit(event, selectedChat.id)}>
                      <Field label="Escolha o item">
                        <select
                          className="form-input"
                          value={rentalForms[selectedChat.id]?.itemId || (selectedChat.itemId ? String(selectedChat.itemId) : "")}
                          onChange={(event) => onRentalChange(selectedChat.id, "itemId", event.target.value)}
                        >
                          <option value="">Selecione um item</option>
                          {selectedChatRentalItems.map((item) => (
                            <option key={item.id} value={String(item.id)}>
                              {item.title} - {item.apartment || item.ownerApartment || "Apartamento nao informado"}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <div className="dual-grid">
                        <Field label="Data de inicio">
                          <input
                            className="form-input"
                            type="date"
                            value={rentalForms[selectedChat.id]?.startDate || ""}
                            onChange={(event) => onRentalChange(selectedChat.id, "startDate", event.target.value)}
                          />
                        </Field>
                        <Field label="Data de fim">
                          <input
                            className="form-input"
                            type="date"
                            value={rentalForms[selectedChat.id]?.endDate || ""}
                            onChange={(event) => onRentalChange(selectedChat.id, "endDate", event.target.value)}
                          />
                        </Field>
                      </div>
                      <Field label="Observacoes para retirada">
                        <textarea
                          className="form-textarea chat-rental-textarea"
                          value={rentalForms[selectedChat.id]?.pickupNotes || ""}
                          onChange={(event) => onRentalChange(selectedChat.id, "pickupNotes", event.target.value)}
                          placeholder="Ex.: posso retirar hoje a noite na portaria."
                        />
                      </Field>
                      <button type="submit" className="btn btn-green">
                        Enviar solicitacao de locacao
                      </button>
                    </form>
                  ) : null}

                  <textarea
                    className="form-textarea chat-textarea"
                    value={chatDraft}
                    onChange={(event) => setChatDraft(event.target.value)}
                    placeholder="Escreva sobre disponibilidade, retirada ou combinados da locacao"
                  />
                  <div className="chat-composer-actions">
                    <button type="button" className="btn btn-outline" onClick={() => setPage("explorar")}>
                      Voltar para vitrine
                    </button>
                    <button type="button" className="btn btn-blue" onClick={handleSendChatMessage}>
                      Enviar mensagem
                    </button>
                  </div>
                </div>
              </>
            ) : pendingChatThreadId ? (
              <div className="empty-explore-state">
                <div className="empty-state-illustration">💬</div>
                <h3>Abrindo conversa</h3>
                <p>Estamos carregando o chat do morador para voce.</p>
              </div>
            ) : (
              <div className="empty-explore-state">
                <div className="empty-state-illustration">💬</div>
                <h3>Escolha uma conversa</h3>
                <p>Selecione uma conversa ao lado para falar com o morador sobre o item.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
