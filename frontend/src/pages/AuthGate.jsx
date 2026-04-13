import { Field } from "../components/ui.jsx";

export default function AuthGate({ app }) {
  const {
    authMessage,
    authError,
    handleLoginSubmit,
    loginForm,
    onChange,
    setLoginForm
  } = app;

  return (
    <div className="auth-gate-shell">
      <div className="auth-brand-card">
        <div className="logo auth-logo">
          <span className="logo-u">U</span>
          <span className="logo-word">sai</span>
        </div>
        <div className="hero-chip">Plataforma para condominios</div>
        <h1>Voce nao precisa ter, so precisa usar.</h1>
        <p>
          Alugue itens do seu condominio, como ferramentas, equipamentos,
          roupas, brinquedos e muito mais. Ganhe renda com o que esta parado
          e economize evitando compras desnecessarias.
        </p>
        <div className="auth-feature-list auth-feature-grid">
          <div className="feature-pill">Anuncios entre vizinhos</div>
          <div className="feature-pill">Gestao do condominio</div>
          <div className="feature-pill">Operacao organizada</div>
          <div className="feature-pill">Experiencia premium</div>
        </div>
        <div className="auth-brand-footer">
          <div className="auth-brand-proof">
            <strong>Privado para o predio</strong>
            <span>mais confianca nas locacoes internas</span>
          </div>
          <div className="auth-brand-proof">
            <strong>Pronto para operacao</strong>
            <span>visual de produto para apresentar e vender</span>
          </div>
        </div>
      </div>

      <div className="card card-pad auth-gate-card">
        <div className="login-badge">Acessar plataforma</div>
        <div className="auth-card-headline">
          <h2>Entre na sua conta</h2>
          <p>Continue sua operacao dentro do condominio.</p>
        </div>

        {authMessage ? <div className="aviso aviso-green">{authMessage}</div> : null}
        {authError ? <div className="aviso aviso-orange">{authError}</div> : null}

        <form className="stack-16" onSubmit={handleLoginSubmit}>
          <Field label="Login ou e-mail">
            <input
              className="form-input auth-input"
              type="text"
              name="email"
              value={loginForm.email}
              onChange={onChange(setLoginForm)}
              placeholder="usai ou seuemail@condominio.com"
            />
          </Field>
          <Field label="Senha">
            <input
              className="form-input auth-input"
              type="password"
              name="password"
              value={loginForm.password}
              onChange={onChange(setLoginForm)}
              placeholder="Digite sua senha"
            />
          </Field>
          <button type="submit" className="btn btn-blue btn-full btn-big">
            Entrar na plataforma
          </button>
        </form>
      </div>
    </div>
  );
}
