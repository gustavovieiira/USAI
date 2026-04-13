import { Field } from "../components/ui.jsx";
import {
  badgeClass,
  currency,
  initials,
  itemStatusLabel,
  userRoleLabel
} from "../utils/formatters.js";

export default function GestaoPage({ app }) {
  const {
    setAdminComposerOpen,
    adminComposerOpen,
    resetManagedUserComposer,
    currentUser,
    managedUsers,
    adminMessage,
    adminError,
    itemMessage,
    itemError,
    editingManagedUserId,
    handleCreateManagedUser,
    adminUserForm,
    onChange,
    setAdminUserForm,
    filteredManagedUsers,
    adminSearchTerm,
    setAdminSearchTerm,
    startEditingManagedUser,
    handleManagedUserStatus,
    handleDeleteManagedUser,
    filteredModeratedItems,
    adminItemSearchTerm,
    setAdminItemSearchTerm,
    moderatedItems,
    handleItemAvailabilityToggle,
    handleDeleteItem
  } = app;

  return (
    <>
      <section className="management-hero">
        <div className="management-hero-main">
          <span className="hero-chip">Painel do sindico</span>
          <h2>Controle acessos e organize quem entra na plataforma</h2>
          <p>Um painel mais limpo para criar moradores, acompanhar perfis e manter a operacao do condominio organizada.</p>
          <div className="management-hero-actions">
            <button
              type="button"
              className="btn btn-blue"
              onClick={() => {
                if (adminComposerOpen) {
                  resetManagedUserComposer();
                } else {
                  setAdminComposerOpen(true);
                }
              }}
            >
              {adminComposerOpen ? "Fechar cadastro" : "Criar usuario"}
            </button>
          </div>
        </div>
        <div className="management-hero-side">
          <div className="hero-side-card">
            <span>Usuarios totais</span>
            <strong>{managedUsers.length}</strong>
          </div>
          <div className="hero-side-card">
            <span>Acessos ativos</span>
            <strong>{managedUsers.filter((user) => user.status === "active").length}</strong>
          </div>
          <div className="hero-side-card">
            <span>Moradores</span>
            <strong>{managedUsers.filter((user) => user.role === "resident").length}</strong>
          </div>
        </div>
      </section>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-num">{managedUsers.length}</div>
          <div className="stat-lbl">Usuarios cadastrados</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{managedUsers.filter((user) => user.status === "active").length}</div>
          <div className="stat-lbl">Acessos ativos</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{managedUsers.filter((user) => user.role === "resident").length}</div>
          <div className="stat-lbl">Moradores</div>
        </div>
      </div>
      <div className="aviso aviso-blue mb-20">
        <span className="aviso-icon">🛡</span>
        <span>Aqui o sindico controla os acessos do condominio. Moradores entram apenas com login, depois de criados por voce.</span>
      </div>
      {adminMessage ? <div className="aviso aviso-green mb-20">{adminMessage}</div> : null}
      {adminError ? <div className="aviso aviso-orange mb-20">{adminError}</div> : null}
      {itemMessage ? <div className="aviso aviso-green mb-20">{itemMessage}</div> : null}
      {itemError ? <div className="aviso aviso-orange mb-20">{itemError}</div> : null}

      {adminComposerOpen ? (
        <div className="card card-pad management-composer">
          <div className="management-composer-head">
            <div>
              <span className="profile-section-kicker">{editingManagedUserId ? "Editar acesso" : "Novo acesso"}</span>
              <h3>{editingManagedUserId ? "Editar usuario do condominio" : "Criar usuario do condominio"}</h3>
            </div>
            <button type="button" className="btn btn-outline" onClick={resetManagedUserComposer}>
              Cancelar
            </button>
          </div>
          <form className="stack-16" onSubmit={handleCreateManagedUser}>
            <div className="management-form-grid">
              <Field label="Nome completo">
                <input className="form-input" name="fullName" value={adminUserForm.fullName} onChange={onChange(setAdminUserForm)} placeholder="Ex.: Mariana Costa" />
              </Field>
              <Field label="E-mail">
                <input className="form-input" type="email" name="email" value={adminUserForm.email} onChange={onChange(setAdminUserForm)} placeholder="morador@condominio.com" />
              </Field>
              <Field label="Apartamento">
                <input className="form-input" name="apartment" value={adminUserForm.apartment} onChange={onChange(setAdminUserForm)} placeholder="Bloco A - 102" />
              </Field>
              <Field label="Telefone">
                <input className="form-input" name="phone" value={adminUserForm.phone} onChange={onChange(setAdminUserForm)} placeholder="(11) 99999-9999" />
              </Field>
              <Field label={editingManagedUserId ? "Nova senha (opcional)" : "Senha inicial"}>
                <input
                  className="form-input"
                  type="password"
                  name="password"
                  value={adminUserForm.password}
                  onChange={onChange(setAdminUserForm)}
                  placeholder={editingManagedUserId ? "Preencha apenas se quiser trocar" : "Senha provisoria"}
                />
              </Field>
              <Field label="Perfil">
                <select className="form-select" name="role" value={adminUserForm.role} onChange={onChange(setAdminUserForm)}>
                  <option value="resident">Morador</option>
                  {currentUser?.role === "admin" ? <option value="manager">Gestor auxiliar</option> : null}
                </select>
              </Field>
            </div>
            <div className="management-composer-actions">
              <button type="submit" className="btn btn-green btn-big">
                {editingManagedUserId ? "Salvar alteracoes" : "Criar usuario"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <section className="management-directory">
        <div className="management-directory-head">
          <div>
            <div className="sec-title management-directory-title">Usuarios do condominio</div>
            <p className="management-directory-sub">
              Busque rapidamente por nome, bloco, apartamento ou e-mail para localizar um acesso.
            </p>
          </div>
          <div className="management-directory-search">
            <input
              className="form-input management-filter-input"
              value={adminSearchTerm}
              onChange={(event) => setAdminSearchTerm(event.target.value)}
              placeholder="Buscar por nome, bloco, apartamento ou e-mail"
            />
          </div>
        </div>
        {filteredManagedUsers.length ? (
          <div className="management-directory-summary">
            <span>{filteredManagedUsers.length} resultado(s)</span>
            <span>{filteredManagedUsers.filter((user) => user.status === "active").length} ativo(s)</span>
          </div>
        ) : null}
      </section>
      {!managedUsers.length ? (
        <div className="empty-explore-state management-empty-state">
          <div className="empty-state-illustration">👥</div>
          <h3>Nenhum usuario cadastrado ainda</h3>
          <p>Crie o primeiro acesso para comecar a operacao do condominio.</p>
        </div>
      ) : !filteredManagedUsers.length ? (
        <div className="empty-explore-state management-empty-state">
          <div className="empty-state-illustration">🔎</div>
          <h3>Nenhum usuario encontrado</h3>
          <p>Tente buscar pelo nome do morador, bloco ou numero do apartamento.</p>
        </div>
      ) : (
        <div className="management-user-list">
          <div className="management-user-list-head">
            <span>Morador</span>
            <span>Local</span>
            <span>Contato</span>
            <span>Perfil</span>
            <span>Status</span>
            <span>Acoes</span>
          </div>
          {filteredManagedUsers.map((user) => (
            <article className="management-user-row" key={user.id}>
              <div className="management-user-primary">
                <div className="item-emoji small management-user-avatar">{initials(user.fullName)}</div>
                <div className="management-user-copy">
                  <div className="item-name">{user.fullName}</div>
                  <div className="item-owner">ID #{user.id}</div>
                </div>
              </div>
              <div className="management-user-cell">
                <strong>{user.apartment}</strong>
                <span>Apartamento</span>
              </div>
              <div className="management-user-cell">
                <strong>{user.email}</strong>
                <span>{user.phone || "Sem telefone"}</span>
              </div>
              <div className="management-user-cell">
                <strong>{userRoleLabel(user.role)}</strong>
                <span>Acesso do usuario</span>
              </div>
              <div className="management-user-cell management-user-status">
                <span className={`badge ${badgeClass(user.status)}`}>{user.status}</span>
              </div>
              <div className="management-user-actions">
                <button type="button" className="btn btn-outline btn-mini" onClick={() => startEditingManagedUser(user)}>
                  Editar
                </button>
                <button type="button" className="btn btn-outline btn-mini" onClick={() => handleManagedUserStatus(user.id, "active")}>
                  Ativar
                </button>
                <button type="button" className="btn btn-danger btn-mini" onClick={() => handleManagedUserStatus(user.id, "blocked")}>
                  Bloquear
                </button>
                <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteManagedUser(user.id)}>
                  Excluir
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="management-directory management-items-directory">
        <div className="management-directory-head">
          <div>
            <div className="sec-title management-directory-title">Anuncios dos moradores</div>
            <p className="management-directory-sub">
              Modere a vitrine do condominio para tirar do ar ou excluir anuncios fora do contexto da plataforma.
            </p>
          </div>
          <div className="management-directory-search">
            <input
              className="form-input management-filter-input"
              value={adminItemSearchTerm}
              onChange={(event) => setAdminItemSearchTerm(event.target.value)}
              placeholder="Buscar por item, morador, categoria ou apartamento"
            />
          </div>
        </div>
        {filteredModeratedItems.length ? (
          <div className="management-directory-summary">
            <span>{filteredModeratedItems.length} anuncio(s)</span>
            <span>{filteredModeratedItems.filter((item) => item.status === "available").length} disponivel(is)</span>
          </div>
        ) : null}
      </section>

      {!moderatedItems.length ? (
        <div className="empty-explore-state management-empty-state">
          <div className="empty-state-illustration">📦</div>
          <h3>Nenhum anuncio de morador para moderar</h3>
          <p>Quando os moradores publicarem itens, o controle administrativo vai aparecer aqui.</p>
        </div>
      ) : !filteredModeratedItems.length ? (
        <div className="empty-explore-state management-empty-state">
          <div className="empty-state-illustration">🔎</div>
          <h3>Nenhum anuncio encontrado</h3>
          <p>Tente buscar pelo nome do item, morador, categoria ou apartamento.</p>
        </div>
      ) : (
        <div className="management-user-list management-item-list">
          <div className="management-user-list-head management-item-list-head">
            <span>Anuncio</span>
            <span>Morador</span>
            <span>Categoria</span>
            <span>Preco</span>
            <span>Status</span>
            <span>Acoes</span>
          </div>
          {filteredModeratedItems.map((item) => (
            <article className="management-user-row management-item-row" key={`moderation-${item.id}`}>
              <div className="management-user-primary">
                <div className="item-emoji small management-user-avatar">📦</div>
                <div className="management-user-copy">
                  <div className="item-name">{item.title}</div>
                  <div className="item-owner">{item.description}</div>
                </div>
              </div>
              <div className="management-user-cell">
                <strong>{item.ownerName}</strong>
                <span>{item.apartment}</span>
              </div>
              <div className="management-user-cell">
                <strong>{item.category || "Sem categoria"}</strong>
                <span>{item.conditionNote || "Sem observacao"}</span>
              </div>
              <div className="management-user-cell">
                <strong>{currency(item.dailyPrice)}</strong>
                <span>por dia</span>
              </div>
              <div className="management-user-cell management-user-status">
                <span className={`badge ${badgeClass(item.status)}`}>{itemStatusLabel(item.status)}</span>
              </div>
              <div className="management-user-actions">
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
                  {item.status === "available" || !item.status ? "Tirar do ar" : "Reativar"}
                </button>
                <button type="button" className="btn btn-danger btn-mini" onClick={() => handleDeleteItem(item.id)}>
                  Excluir
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
