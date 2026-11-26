/**
 * Cinematic Footer — Minimal, dark, branded.
 */
export default function CinemaFooter() {
  return (
    <footer
      className="relative w-full py-20 px-6 border-t"
      style={{ zIndex: 2, background: 'var(--bg-deep)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Giant wordmark */}
        <div className="mb-16">
          <h2
            className="text-6xl sm:text-8xl lg:text-[120px] font-light tracking-tighter leading-none"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text-dim)' }}
          >
            CHRONO
            <br />
            <span style={{ color: 'var(--accent-cyan)', opacity: 0.3 }}>MATRIX</span>
          </h2>
        </div>

        {/* Footer grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 mb-16">
          <div>
            <h4 className="text-[11px] tracking-[0.3em] uppercase font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>
              Product
            </h4>
            <ul className="flex flex-col gap-2.5">
              {['Features', 'Pricing', 'Changelog', 'Roadmap'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-[14px] transition-colors duration-200 hover:text-white" style={{ color: 'var(--text-secondary)' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] tracking-[0.3em] uppercase font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>
              Resources
            </h4>
            <ul className="flex flex-col gap-2.5">
              {['Documentation', 'API Reference', 'Blog', 'Community'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-[14px] transition-colors duration-200 hover:text-white" style={{ color: 'var(--text-secondary)' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] tracking-[0.3em] uppercase font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>
              Company
            </h4>
            <ul className="flex flex-col gap-2.5">
              {['About', 'Careers', 'Press', 'Contact'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-[14px] transition-colors duration-200 hover:text-white" style={{ color: 'var(--text-secondary)' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] tracking-[0.3em] uppercase font-semibold mb-4" style={{ color: 'var(--text-muted)' }}>
              Connect
            </h4>
            <ul className="flex flex-col gap-2.5">
              {['GitHub', 'Twitter', 'Discord', 'LinkedIn'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-[14px] transition-colors duration-200 hover:text-white" style={{ color: 'var(--text-secondary)' }}>
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
            © 2026 Chrono Matrix. Built with obsessive focus.
          </p>
          <div className="flex items-center gap-6">
            {['Privacy', 'Terms', 'Security'].map((item) => (
              <a key={item} href="#" className="text-[12px] transition-colors duration-200 hover:text-white" style={{ color: 'var(--text-muted)' }}>
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
