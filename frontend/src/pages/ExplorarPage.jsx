import { useEffect, useMemo, useState } from "react";
import { Field } from "../components/ui.jsx";
import {
  badgeClass,
  currency,
  formatDateBR,
  getPrimaryImage,
  initials,
  itemStatusLabel,
  parseImageUrls,
  sameId
} from "../utils/formatters.js";

export default function ExplorarPage({ app }) {
  const [categoryQuery, setCategoryQuery] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const {
    categoryOptions,
    selectedCategory,
    setSelectedCategory,
    filteredItems,
    itemUsageMap,
    searchTerm,
    setSearchTerm,
    currentUser,
    openChatForItem,
    openPhotoViewer
  } = app;

  useEffect(() => {
    setCategoryQuery(selectedCategory === "Geral" ? "" : selectedCategory);
  }, [selectedCategory]);

  const filteredCategoryOptions = useMemo(() => {
    const term = categoryQuery.trim().toLowerCase();

    if (!term) {
      return categoryOptions;
    }

    return categoryOptions.filter((category) =>
      category.name.toLowerCase().includes(term)
    );
  }, [categoryOptions, categoryQuery]);

  function selectCategory(categoryName) {
    setSelectedCategory(categoryName);
    setCategoryQuery(categoryName === "Geral" ? "" : categoryName);
    setCategoryOpen(false);
  }

  return (
    <>
      <section className="explore-hero">
        <div className="explore-hero-copy">
          <span className="hero-chip">Vitrine do condominio</span>
          <h2>Encontre rapido o que voce precisa sem sair do predio</h2>
          <p>
            Explore anuncios dos moradores, filtre por categoria e compare as
            melhores opcoes para o seu uso.
          </p>
        </div>
        <div className="explore-search-card">
          <Field>
            <input
              className="form-input explore-search-input"
              placeholder="O que voce precisa?"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </Field>
          <div className="explore-summary">
            <div>
              <strong>{filteredItems.length}</strong>
              <span>resultados</span>
            </div>
            <div>
              <strong>{selectedCategory}</strong>
              <span>categoria ativa</span>
            </div>
          </div>
        </div>
      </section>

      <div className="sec-title">Categorias</div>
      <div className="category-picker">
        <div className="category-picker-bar">
          <Field>
            <input
              className="form-input category-picker-input"
              placeholder="Pesquisar categoria"
              value={categoryQuery}
              onFocus={() => setCategoryOpen(true)}
              onChange={(event) => {
                setCategoryQuery(event.target.value);
                setCategoryOpen(true);
              }}
            />
          </Field>
          <button
            type="button"
            className="category-picker-current"
            onClick={() => selectCategory("Geral")}
          >
            <span>Categoria ativa</span>
            <strong>{selectedCategory}</strong>
          </button>
        </div>
        {categoryOpen ? (
          <div className="category-picker-results">
            {filteredCategoryOptions.length ? (
              filteredCategoryOptions.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`category-picker-option ${selectedCategory === category.name ? "is-active" : ""}`}
                  onClick={() => selectCategory(category.name)}
                >
                  <div>
                    <strong>{category.name}</strong>
                    <span>{category.count} itens</span>
                  </div>
                  {selectedCategory === category.name ? <em>selecionada</em> : null}
                </button>
              ))
            ) : (
              <div className="category-picker-empty">
                Nenhuma categoria encontrada com esse termo.
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="explore-results-head">
        <div>
          <div className="sec-title no-top">Itens disponiveis</div>
          <p>
            {filteredItems.length
              ? `Mostrando ${filteredItems.length} itens em ${selectedCategory}.`
              : `Nenhum item encontrado em ${selectedCategory}.`}
          </p>
        </div>
      </div>

      {!filteredItems.length ? (
        <div className="card empty-explore-state">
          <div className="empty-state-illustration">📦</div>
          <h3>Nenhum item encontrado para este filtro.</h3>
          <p>Tente trocar a categoria ou buscar por outro termo.</p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSelectedCategory("Geral");
              setSearchTerm("");
            }}
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="explore-grid">
          {filteredItems.map((item) => {
            const usage = itemUsageMap[Number(item.id)];
            const isMine = sameId(item.ownerId, currentUser?.id);
            const displayStatus = usage ? "active" : item.status || "available";
            const isUnavailable = !isMine && (Boolean(usage) || (item.status && item.status !== "available"));
            const imageGallery = parseImageUrls(item.imageUrl);
            const extraImages = imageGallery.slice(1, 5);

            return (
              <article className="explore-item-card" key={item.id}>
                <button
                  type="button"
                  className={`explore-item-media ${imageGallery.length > 1 ? "is-clickable" : ""}`}
                  onClick={imageGallery.length > 1 ? () => openPhotoViewer(item.title, imageGallery, 0) : undefined}
                  disabled={imageGallery.length <= 1}
                >
                  <img
                    src={
                      getPrimaryImage(item.imageUrl) ||
                      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={item.title}
                  />
                  <span className={`badge ${badgeClass(displayStatus)} floating-badge`}>
                    {usage ? "Em uso" : itemStatusLabel(displayStatus)}
                  </span>
                  {imageGallery.length > 1 ? (
                    <div className="explore-media-gallery">
                      <div className="explore-media-count">{imageGallery.length} fotos</div>
                      <div className="explore-media-gallery-actions">
                        <div className="explore-media-thumbs">
                          {extraImages.map((imageUrl, index) => (
                            <span className="explore-media-thumb" key={`${item.id}-thumb-${index}`}>
                              <img src={imageUrl} alt={`${item.title} foto ${index + 2}`} />
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </button>
                <div className="explore-item-body">
                  <div className="explore-item-topline">
                    <span className="badge badge-blue">{item.category || "Sem categoria"}</span>
                    <strong>{currency(item.dailyPrice)}/dia</strong>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description || "Sem descricao detalhada."}</p>
                  <div className="explore-item-meta-slot">
                    {usage ? (
                      <div className="explore-item-usage-note">
                        Em uso ate {formatDateBR(usage.endDate)}
                      </div>
                    ) : null}
                  </div>
                  <div className="explore-owner">
                    <div className="owner-avatar">{initials(item.ownerName)}</div>
                    <div>
                      <strong>{item.ownerName}</strong>
                      <span>{item.apartment}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-blue btn-full"
                    disabled={isUnavailable}
                    onClick={() => openChatForItem(item)}
                  >
                    {isMine
                      ? "Seu anuncio"
                      : usage
                        ? `Em uso ate ${formatDateBR(usage.endDate)}`
                        : item.status && item.status !== "available"
                          ? "Indisponivel no momento"
                          : "Ver disponibilidade"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
