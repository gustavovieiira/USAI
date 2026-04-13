export function Field({ label, children }) {
  return (
    <div className="form-group">
      {label ? <label className="form-label">{label}</label> : null}
      {children}
    </div>
  );
}

export function BigButton({ icon, title, sub, onClick }) {
  return (
    <button className="big-btn" type="button" onClick={onClick}>
      <span className="bb-icon">{icon}</span>
      <div>
        <div className="bb-title">{title}</div>
        <div className="bb-sub">{sub}</div>
      </div>
      <span className="bb-arrow">&gt;</span>
    </button>
  );
}

export function RowButton({ icon, label, onClick }) {
  return (
    <button type="button" className="item-row row-button" onClick={onClick}>
      <div className="item-emoji small">{icon}</div>
      <div className="item-info">
        <div className="item-name small">{label}</div>
      </div>
      <div className="bb-arrow">&gt;</div>
    </button>
  );
}
