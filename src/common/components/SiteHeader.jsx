import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import RollingText from "./RollingText";

export default function SiteHeader({ loaded, onNavigate }) {
  const { lang, toggleLanguage, availableLocales, content } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const meta = content?.meta || {};
  const ui = content?.ui || {};
  const navItems = ui.nav || [];
  const homeHash = navItems[0]?.hash || "#home";
  const contactHash = navItems[navItems.length - 1]?.hash || "#contacts";

  useEffect(() => {
    if (!menuOpen || !dropdownRef.current) return;
    const items = dropdownRef.current.querySelectorAll("li");
    gsap.fromTo(
      dropdownRef.current,
      { autoAlpha: 0, y: -12, scale: 0.96, filter: "blur(8px)" },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 0.32,
        ease: "expo.out",
      }
    );
    gsap.fromTo(
      items,
      { autoAlpha: 0, x: 14 },
      {
        autoAlpha: 1,
        x: 0,
        duration: 0.34,
        stagger: 0.04,
        ease: "power3.out",
      }
    );
  }, [menuOpen]);

  const handleLinkClick = (e, hash) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(hash);
  };

  return (
    <header className={`usta-header ${loaded ? "is-visible" : ""}`}>
      <nav className="usta-container header-inner">
        <a
          href={homeHash}
          className="brand-logo"
          data-cursor="140"
          onClick={(e) => handleLinkClick(e, homeHash)}
        >
          <img src={meta.favicon} alt="" width="30" height="30" className="brand-mark portfolio-logo" draggable={false} />
          <RollingText text={meta.wordmark} className="brand-solid" />
          {meta.wordmarkAccent && (
            <span className="brand-dot">{meta.wordmarkAccent}</span>
          )}
        </a>

        <div className="header-right">
          {ui.talkLabel && (
            <a
              href={contactHash}
              className="header-link hide-sm roll-trigger"
              data-cursor="90"
              onClick={(e) => handleLinkClick(e, contactHash)}
            >
              <RollingText text={ui.talkLabel} />
            </a>
          )}

          {meta.cvUrl && ui.cvShortLabel && (
            <a
              href={meta.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="header-link hide-sm roll-trigger"
              data-cursor="90"
            >
              <RollingText text={ui.cvShortLabel} />
            </a>
          )}

          {availableLocales.length > 1 && (
            <button
              type="button"
              className="lang-pill"
              data-cursor="80"
              onClick={toggleLanguage}
              aria-label={ui.switchLangAria}
            >
              {availableLocales.map((code, idx) => (
                <React.Fragment key={code}>
                  {idx > 0 && <span className="sep">/</span>}
                  <span className={lang === code ? "active" : ""}>
                    {code.toUpperCase()}
                  </span>
                </React.Fragment>
              ))}
            </button>
          )}

          {navItems.length > 0 && (
            <div className="menu-wrapper">
              <button
                type="button"
                className="menu-trigger"
                data-cursor="80"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={ui.toggleMenuAria}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {menuOpen && (
                <ul ref={dropdownRef} className="header-dropdown">
                  {navItems.map((item) => (
                    <li key={item.hash}>
                      <a
                        href={item.hash}
                        className="roll-trigger"
                        data-cursor="80"
                        onClick={(e) => handleLinkClick(e, item.hash)}
                      >
                        <RollingText text={item.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
