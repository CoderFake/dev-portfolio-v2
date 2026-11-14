import React, { useCallback, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, ExternalLink } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import RollingText from "../common/components/RollingText";

export default function ContactSection() {
  const { content } = useLanguage();
  const meta = content?.meta || {};
  const contact = content?.scenes?.contact || {};
  const socials = contact.socials || [];
  const cleanPhone = (meta.phone || "").replace(/\s+/g, "");
  const emailStr = meta.email || "";
  const emailChars = Array.from(emailStr);
  const atIndex = emailStr.indexOf("@");

  const [copied, setCopied] = useState(false);

  const handleCopyEmail = useCallback(async () => {
    if (!emailStr) return;
    try {
      await navigator.clipboard?.writeText(emailStr);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${emailStr}`;
    }
  }, [emailStr]);

  return (
    <section
      data-scene-index="6"
      className="usta-section stage-scene contact-section"
    >
      <div className="usta-container contact-center-wrap">
        <div className="contact-hero-box">
          {contact.kicker && (
            <div className="contact-kicker stage-block">
              <span className="contact-kicker-dot" aria-hidden="true" />
              <span>{contact.kicker}</span>
            </div>
          )}

          {emailStr && (
            <h2 className="contact-giant-email">
              <span className="tx-anamorphic-flare" aria-hidden="true" />
              <a
                href={`mailto:${emailStr}`}
                className="email-link-kinetic"
                data-cursor="190"
                aria-label={emailStr}
              >
                {emailChars.map((ch, idx) => {
                  const toneCls =
                    idx === atIndex
                      ? "is-at-sym"
                      : atIndex >= 0 && idx > atIndex
                      ? "is-domain-sym"
                      : "is-user-sym";
                  return (
                    <span
                      key={idx}
                      className="email-char-mask"
                      aria-hidden="true"
                    >
                      <span
                        className={`email-char ${toneCls}`}
                        data-zip={idx % 2 === 0 ? "top" : "bot"}
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
                <span className="email-cyber-underline" aria-hidden="true" />
              </a>
            </h2>
          )}

          <div className="contact-quick-pills stage-block">
            {meta.cvUrl && contact.cvLabel && (
              <a
                href={meta.cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="usta-btn-primary contact-cta-solid roll-trigger"
                data-cursor="95"
              >
                <Download size={15} />
                <RollingText text={contact.cvLabel} />
              </a>
            )}

            {meta.phone && (
              <a
                href={`tel:${cleanPhone}`}
                className="usta-btn-ghost contact-cta-obsidian roll-trigger"
                data-cursor="95"
              >
                <RollingText text={meta.phone} />
                <ArrowUpRight size={15} className="btn-icon-shift" />
              </a>
            )}

            {emailStr && contact.copyEmailLabel && (
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`usta-btn-ghost contact-cta-obsidian contact-copy-btn ${
                  copied ? "is-copied" : ""
                }`}
                data-cursor="90"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>
                  {copied ? contact.copiedEmailLabel : contact.copyEmailLabel}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <footer className="usta-footer">
        <div
          className="usta-container footer-grid fx-card-stage"
          data-card-fx="horizon-extrude"
        >
          <div className="footer-col fx-card card-horizon">
            {contact.footerLocationTitle && (
              <h4>{contact.footerLocationTitle}</h4>
            )}
            {contact.footerLocationName && (
              <p>
                <strong>{contact.footerLocationName}</strong>
              </p>
            )}
            {meta.location && <p>{meta.location}</p>}
          </div>

          <div className="footer-col fx-card card-horizon">
            {contact.footerDirectTitle && <h4>{contact.footerDirectTitle}</h4>}
            {emailStr && (
              <p>
                <a
                  href={`mailto:${emailStr}`}
                  className="roll-trigger"
                  data-cursor="70"
                >
                  <RollingText text={emailStr} />
                </a>
              </p>
            )}
            {meta.phone && (
              <p>
                <a
                  href={`tel:${cleanPhone}`}
                  className="roll-trigger"
                  data-cursor="70"
                >
                  <RollingText text={meta.phone} />
                </a>
              </p>
            )}
          </div>

          <div className="footer-col fx-card card-horizon">
            {contact.footerSocialTitle && <h4>{contact.footerSocialTitle}</h4>}
            {socials.length > 0 && (
              <div className="footer-links-inline">
                {socials.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="roll-trigger"
                    data-cursor="75"
                  >
                    <RollingText text={item.name} />
                    <ExternalLink size={12} />
                  </a>
                ))}
              </div>
            )}
            {contact.copyright && (
              <p className="copyright-line">{contact.copyright}</p>
            )}
          </div>
        </div>
      </footer>
    </section>
  );
}
