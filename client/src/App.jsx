import './App.css'

const setupItems = [
  { label: 'Frontend', value: 'React + Vite', tag: 'Ready' },
  { label: 'Backend', value: 'Express API', tag: 'Ready' },
  { label: 'Database', value: 'MongoDB', tag: 'Next step' },
]

function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendWise home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>spendwise</span>
        </a>
        <span className="milestone-pill">Milestone 1 <span>of 5</span></span>
      </header>

      <main className="main-content">
        <section className="intro">
          <p className="eyebrow"><span className="eyebrow-line" /> PERSONAL FINANCE, MADE CLEARER</p>
          <h1>Know where your money <span>goes.</span></h1>
          <p className="intro-copy">
            SpendWise is your simple space to record expenses and understand your spending.
            We’re setting up the foundation first.
          </p>
          <div className="feature-preview">
            <span className="preview-icon" aria-hidden="true">↗</span>
            <span>Small steps today. A clearer picture tomorrow.</span>
          </div>
        </section>

        <aside className="setup-card" aria-labelledby="setup-title">
          <div className="card-topline">
            <div>
              <p className="card-label">YOUR WORKSPACE</p>
              <h2 id="setup-title">Project setup</h2>
            </div>
            <span className="setup-icon" aria-hidden="true">✓</span>
          </div>

          <div className="setup-list">
            {setupItems.map((item) => (
              <div className="setup-row" key={item.label}>
                <div className="setup-row-copy">
                  <span className="service-indicator" data-ready={item.tag === 'Ready'} />
                  <span className="service-label">{item.label}</span>
                  <span className="service-value">{item.value}</span>
                </div>
                <span className={`service-tag ${item.tag === 'Ready' ? 'is-ready' : ''}`}>
                  {item.tag}
                </span>
              </div>
            ))}
          </div>

          <div className="card-footer">
            <span className="footer-sparkle" aria-hidden="true">✳</span>
            <p><strong>Up next</strong><br />Connect MongoDB and build the expense API.</p>
          </div>
        </aside>
      </main>

      <footer className="page-footer">
        <span>SpendWise</span>
        <span>Built one milestone at a time</span>
      </footer>
    </div>
  )
}

export default App
