import { Field } from "../components/ui.jsx";
import { currency, getPrimaryImage } from "../utils/formatters.js";

export default function AnunciarPage({ app }) {
  const {
    editingItemId,
    myItems,
    itemMessage,
    itemError,
    categoriesData,
    handleItemSubmit,
    itemForm,
    onChange,
    setItemForm,
    itemFormImages,
    handleItemImageChange,
    removeItemImage,
    cancelEdit,
    handleEditItem,
    handleItemAvailabilityToggle,
    handleDeleteItem
  } = app;

  return (
    <>
      <section className="announce-topbar">
        <div className="announce-topbar-copy">
          <span className="hero-chip">Seus anuncios</span>
          <h2>{editingItemId ? "Edicao rapida do anuncio" : "Publique um item sem desperdiçar espaco"}</h2>
          <p>Uma tela mais compacta, direta e com informacao suficiente para publicar rapido.</p>
        </div>
        <div className="announce-topbar-stats">
          <div className="announce-mini-stat">
            <strong>{myItems.length}</strong>
            <span>itens ativos</span>
          </div>
          <div className="announce-mini-stat">
            <strong>{myItems.filter((item) => item.imageUrl).length}</strong>
            <span>com foto</span>
          </div>
          <div className="announce-mini-stat">
            <strong>{currency(myItems[0]?.dailyPrice || 0)}</strong>
            <span>valor base</span>
          </div>
        </div>
      </section>

      <div className="aviso aviso-blue mb-20">
        <span className="aviso-icon">i</span>
        <span>Anunciar e gratis. A plataforma so cobra taxa quando houver locacao.</span>
      </div>
      {itemMessage ? <div className="aviso aviso-green mb-20">{itemMessage}</div> : null}
      {itemError ? <div className="aviso aviso-orange mb-20">{itemError}</div> : null}

      <section className="announce-compact-layout">
        <div className="card card-pad announce-form-card">
          <div className="announce-form-head">
            <div>
              <span className="announce-kicker">Formulario</span>
              <h3>{editingItemId ? "Atualize os dados do item" : "Novo anuncio"}</h3>
            </div>
            <div className="announce-form-badge">{editingItemId ? "Edicao" : "Publicacao"}</div>
          </div>
          <form className="stack-16" onSubmit={handleItemSubmit}>
            <div className="announce-grid">
              <div className="announce-main-fields">
                <Field label="Nome do item">
                  <input
                    className="form-input"
                    name="title"
                    value={itemForm.title}
                    onChange={onChange(setItemForm)}
                    placeholder="Ex.: Furadeira Bosch com maleta"
                  />
                </Field>
                <div className="dual-grid">
                  <Field label="Categoria">
                    <select className="form-select" name="categoryId" value={itemForm.categoryId} onChange={onChange(setItemForm)}>
                      <option value="">Escolha uma categoria</option>
                      {categoriesData.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Estado do item">
                    <input
                      className="form-input"
                      name="conditionNote"
                      value={itemForm.conditionNote}
                      onChange={onChange(setItemForm)}
                      placeholder="Pouco uso, revisado..."
                    />
                  </Field>
                </div>
                <Field label="Descricao">
                  <textarea
                    className="form-textarea announce-textarea"
                    name="description"
                    value={itemForm.description}
                    onChange={onChange(setItemForm)}
                    placeholder="Descreva o item, acessorios e combinados da locacao."
                  />
                </Field>
                <div className="dual-grid">
                  <Field label="Preco por dia">
                    <input
                      className="form-input"
                      name="dailyPrice"
                      value={itemForm.dailyPrice}
                      onChange={onChange(setItemForm)}
                      placeholder="25,00"
                    />
                  </Field>
                  <Field label="Valor mensal">
                    <input
                      className="form-input"
                      name="depositAmount"
                      value={itemForm.depositAmount}
                      onChange={onChange(setItemForm)}
                      placeholder="100,00"
                    />
                  </Field>
                </div>
              </div>

              <aside className="announce-side-column">
                <label className="upload-box upload-box-compact upload-box-clickable">
                  <input
                    className="file-input-native"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleItemImageChange}
                  />
                  {itemFormImages.length ? (
                    <div className="upload-preview-gallery">
                      <div className="upload-preview-copy">
                        <strong>Preview das fotos</strong>
                        <span>A primeira imagem vira a capa principal do anuncio.</span>
                      </div>
                      <div className="upload-preview-grid">
                        {itemFormImages.map((imageUrl, index) => (
                          <div className="upload-preview-tile" key={`${imageUrl.slice(0, 24)}-${index}`}>
                            <img src={imageUrl} alt={`${itemForm.title || "Preview do item"} ${index + 1}`} />
                            <button
                              type="button"
                              className="upload-preview-remove"
                              onClick={() => removeItemImage(index)}
                            >
                              x
                            </button>
                            <span className="upload-preview-index">{index === 0 ? "Capa" : `Foto ${index + 1}`}</span>
                          </div>
                        ))}
                      </div>
                      <div className="upload-preview-footer">
                        <span>{itemFormImages.length}/5 fotos adicionadas</span>
                        <span>Clique para adicionar mais</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="u-icon">+</div>
                      <p>
                        <strong>Adicione fotos</strong>
                      </p>
                      <p className="upload-sub">Selecione ate 5 imagens para deixar o anuncio mais completo.</p>
                    </>
                  )}
                </label>
                <div className="announce-tip-card">
                  <strong>Dicas rapidas</strong>
                  <span>Use titulo especifico, preco objetivo e uma descricao curta do estado do item.</span>
                </div>
              </aside>
            </div>

            <div className="announce-actions">
              <button type="submit" className="btn btn-green btn-big">
                {editingItemId ? "Salvar alteracoes" : "Publicar meu item"}
              </button>
              {editingItemId ? (
                <button type="button" className="btn btn-outline" onClick={cancelEdit}>
                  Cancelar edicao
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </section>

      <div className="sec-title">Seus itens</div>
      <div className="announce-owned-grid-wrap">
        <div className="announce-owned-grid">
          {!myItems.length ? (
            <div className="empty-state card">Voce ainda nao anunciou nenhum item.</div>
          ) : (
            myItems.map((item) => {
              const primaryImage = getPrimaryImage(item.imageUrl);

              return (
                <article className="announce-owned-card" key={`my-${item.id}`}>
                  <div className={`announce-owned-preview ${primaryImage ? "" : "announce-owned-preview-fallback"}`.trim()}>
                    {primaryImage ? (
                      <img src={primaryImage} alt={item.title} />
                    ) : (
                      <div className="announce-owned-preview-empty">
                        <span>Sem foto</span>
                      </div>
                    )}
                  </div>

                  <div className="announce-owned-top">
                    <div className="announce-owned-icon">{(item.title || "I").trim().charAt(0).toUpperCase()}</div>
                    <div className="announce-owned-copy">
                      <div className="item-name">{item.title}</div>
                      <div className="item-owner">{item.category || "Sem categoria"} - {item.conditionNote || "Sem observacoes"}</div>
                    </div>
                    <div className="item-price">
                      {currency(item.dailyPrice)}
                      <small>por dia</small>
                    </div>
                  </div>

                  <div className="mini-actions">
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
                      {item.status === "available" || !item.status ? "Indisponivel" : "Reativar"}
                    </button>
                    <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>
                      Remover
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
