"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaWhatsapp, FaInstagram, FaFacebookF, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { IoCallOutline, IoCheckmark, IoClose, IoMenu, IoAdd, IoLockClosed } from "react-icons/io5";
import GroundsForm from "./GroundsForm";
import IMG from "../images";
import "./grounds.css";

const PHONE = "+971555769195";

const SOCIALS = [
  { icon: FaInstagram, url: "https://www.instagram.com/dnk_re/", label: "Instagram" },
  { icon: FaFacebookF, url: "https://www.facebook.com/dnkrealestate1/", label: "Facebook" },
  { icon: FaLinkedinIn, url: "https://www.linkedin.com/company/dnkrealestate/", label: "LinkedIn" },
  { icon: FaYoutube, url: "https://www.youtube.com/channel/UCKH7d3Sx2dkfb4pEXXaMpFA", label: "YouTube" },
];

const waLink = (t) => `https://wa.me/${PHONE}?text=${encodeURIComponent(t.whatsappText)}`;

// Remembers that this visitor already registered, so table prices stay visible.
const UNLOCK_KEY = "the-grounds-prices-unlocked";

// CRM property value for each price table row, in row order.
const ROW_PROPERTIES = [
  "3-Bedroom Townhouse",
  "4-Bedroom Townhouse",
  "4-Bedroom Semi-Detached Villa",
  "3-Bedroom Independent Villa",
  "4-Bedroom Independent Villa",
];

// Keeps Latin prices and figures in reading order inside Arabic text.
const Num = ({ children }) => <bdi>{children}</bdi>;

function Head({ eyebrow, title, text }) {
  return (
    <div className="g-head">
      <p className="g-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {text && <p className="g-lead">{text}</p>}
    </div>
  );
}

function Photo({ image, alt, caption, sizes, className = "" }) {
  return (
    <figure className={`g-photo ${className}`}>
      <Image src={IMG[image]} alt={alt} fill sizes={sizes} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Header({ t, open }) {
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = t.nav.map((item) => (
    <a key={item.id} href={`#${item.id}`} onClick={() => setMenu(false)}>{item.name}</a>
  ));

  return (
    <header className={`g-header ${solid || menu ? "is-solid" : ""}`}>
      <div className="g-wrap g-header-in">
        <Link href={t.home} className="g-brand">
          <Image src={IMG.logo} alt="Aldar" width={40} height={40} />
          <span>
            <b lang="en">{t.brand.name}</b>
            <small>{t.brand.by}</small>
          </span>
        </Link>
        <nav className="g-nav">{links}</nav>
        <div className="g-header-cta">
          <a href={`tel:${PHONE}`} className="g-icon-btn" aria-label={t.a11y.call}><IoCallOutline /></a>
          <button className="g-btn g-btn-primary g-btn-sm" onClick={() => open()}>{t.cta.register}</button>
          <button className="g-menu-btn" onClick={() => setMenu((v) => !v)} aria-label={t.a11y.menu} aria-expanded={menu}>
            {menu ? <IoClose /> : <IoMenu />}
          </button>
        </div>
      </div>
      {menu && <nav className="g-menu g-wrap">{links}</nav>}
    </header>
  );
}

function Hero({ t, open, onLead }) {
  const h = t.hero;
  return (
    <section className="g-hero" id="top">
      <div className="g-hero-img">
        <span><Image src={IMG.hero} alt={h.alt} fill priority sizes="132vw" /></span>
      </div>
      <div className="g-wrap g-hero-in">
        <div className="g-hero-copy">
          <p className="g-eyebrow">{h.eyebrow}</p>
          <h1>{h.title}</h1>
          <ul className="g-types">{h.types.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="g-hero-text">{h.text}</p>
          <div className="g-actions">
            <a href="#residences" className="g-btn g-btn-primary">{t.cta.prices}</a>
            <button
              className="g-btn g-btn-ghost"
              onClick={() => open({ title: t.cta.brochure, document: "Brochure", submitLabel: t.cta.brochure })}
            >
              {t.cta.brochure}
            </button>
          </div>
        </div>
        <div className="g-hero-card">
          <h2>{h.formTitle}</h2>
          <p>{h.formText}</p>
          <GroundsForm t={t} compact onSuccess={onLead} />
        </div>
      </div>
    </section>
  );
}

function Facts({ t }) {
  return (
    <section className="g-facts">
      <dl className="g-wrap">
        {t.facts.map((x) => (
          <div key={x.label}>
            <dt>{x.label}</dt>
            <dd><Num>{x.value}</Num></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Overview({ t, open }) {
  const o = t.overview;
  return (
    <section className="g-section" id="overview">
      <div className="g-wrap g-overview">
        <Photo image="vitality" alt={o.alt} caption={o.caption} sizes="(max-width: 900px) 80vw, 380px" className="g-portrait" />
        <div>
          <Head eyebrow={o.eyebrow} title={o.title} text={o.text} />
          <dl className="g-stats">
            {o.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd><Num>{s.value}</Num></dd>
              </div>
            ))}
          </dl>
          <button className="g-btn g-btn-primary" onClick={() => open()}>{t.cta.register}</button>
        </div>
      </div>
    </section>
  );
}

function Homes({ t, open, unlocked }) {
  const h = t.homes;
  const [home, size, plot, units, price] = h.table.head;
  return (
    <section className="g-section g-tint" id="residences">
      <div className="g-wrap">
        <Head eyebrow={h.eyebrow} title={h.title} text={h.text} />
        <div className="g-cards">
          {h.cards.map((c) => (
            <article className="g-card" key={c.name}>
              <Photo image={c.image} alt={c.alt} caption={c.caption} sizes="(max-width: 900px) 100vw, 400px" />
              <div className="g-card-body">
                <p className="g-card-beds">{c.beds}</p>
                <h3>{c.name}</h3>
                <p className="g-card-price"><span>{c.pricePrefix}</span> <Num>{c.price}</Num></p>
                <p className="g-card-size">{c.size}</p>
                <button
                  className="g-btn g-btn-outline g-btn-block"
                  onClick={() => open({ title: c.cta, property: c.property, document: "Price List", submitLabel: c.cta })}
                >
                  {c.cta}
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="g-table-box">
          <table className="g-table">
            <thead>
              <tr>{h.table.head.map((x) => <th key={x} scope="col">{x}</th>)}</tr>
            </thead>
            <tbody>
              {h.table.rows.map((r, i) => (
                <tr key={r.name}>
                  <th scope="row" data-label={home}>{r.name}</th>
                  <td data-label={size}><span>{r.size}</span></td>
                  <td data-label={plot}><span>{r.plot}</span></td>
                  <td data-label={units}><span>{r.units}</span></td>
                  <td data-label={price}>
                    {unlocked ? (
                      <span>{r.prefix} <b><Num>{r.price}</Num></b></span>
                    ) : (
                      <button
                        className="g-lock"
                        aria-label={`${h.unlock}: ${r.name}`}
                        onClick={() => open({ title: h.unlock, property: ROW_PROPERTIES[i], document: "Price List", submitLabel: h.unlock })}
                      >
                        <IoLockClosed aria-hidden="true" />
                        {/* Dummy digits: the real price isn't rendered until unlocked. */}
                        <b aria-hidden="true"><Num>AED 0.00M</Num></b>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="g-under">
          <p>{h.note}</p>
          <button
            className="g-btn g-btn-primary"
            onClick={() => {
              const label = unlocked ? h.cta : h.unlock;
              open({ title: label, document: "Price List", submitLabel: label });
            }}
          >
            {unlocked ? h.cta : h.unlock}
          </button>
        </div>
      </div>
    </section>
  );
}

function Payment({ t, open }) {
  const p = t.payment;
  return (
    <section className="g-section g-dark" id="payment-plan">
      <div className="g-wrap g-payment">
        <div>
          <Head eyebrow={p.eyebrow} title={p.title} text={p.text} />
          <button className="g-btn g-btn-primary" onClick={() => open({ title: p.cta, document: "Payment Plan", submitLabel: p.cta })}>
            {p.cta}
          </button>
        </div>
        <div>
          <div className="g-bar">
            {p.bar.map((b, i) => (
              <div key={b.pct} className={`g-bar-part is-${i}`} style={{ flexGrow: b.pct, flexBasis: 0 }}>
                <strong><Num>{`${b.pct}%`}</Num></strong>
                <b>{b.label}</b>
                <span>{b.sub}</span>
              </div>
            ))}
          </div>
          <p className="g-example-label">{p.exampleLabel}</p>
          <dl className="g-example">
            {p.example.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd><Num>{x.value}</Num></dd>
              </div>
            ))}
          </dl>
          <p className="g-fine">{p.note}</p>
        </div>
      </div>
    </section>
  );
}

function Amenities({ t }) {
  const a = t.amenities;
  return (
    <section className="g-section" id="amenities">
      <div className="g-wrap">
        <Head eyebrow={a.eyebrow} title={a.title} text={a.text} />
        <div className="g-mosaic">
          {a.photos.map((x, i) => (
            <Photo key={x.image} {...x} sizes={i === 0 ? "(max-width: 900px) 100vw, 600px" : "(max-width: 900px) 50vw, 300px"} />
          ))}
        </div>
        <div className="g-groups">
          {a.groups.map((g) => (
            <div key={g.title}>
              <h3>{g.title}</h3>
              <ul>{g.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Interiors({ t, open }) {
  const n = t.interiors;
  return (
    <section className="g-section g-tint" id="gallery">
      <div className="g-wrap">
        <Head eyebrow={n.eyebrow} title={n.title} text={n.text} />
        <div className="g-interiors">
          {n.photos.map((x, i) => (
            <Photo key={x.image} {...x} sizes={i === 0 ? "(max-width: 900px) 100vw, 800px" : "(max-width: 900px) 50vw, 400px"} />
          ))}
        </div>
        <button className="g-btn g-btn-primary" onClick={() => open({ title: n.cta, document: "Floor Plans", submitLabel: n.cta })}>
          {n.cta}
        </button>
      </div>
    </section>
  );
}

function Location({ t, open }) {
  const l = t.location;
  return (
    <section className="g-section g-dark" id="location">
      <div className="g-wrap g-location">
        <div>
          <Head eyebrow={l.eyebrow} title={l.title} text={l.text} />
          <ul className="g-points">
            {l.points.map((x) => (
              <li key={x.name}><span>{x.name}</span><b><Num>{x.tag}</Num></b></li>
            ))}
          </ul>
          <button className="g-btn g-btn-primary" onClick={() => open({ title: l.cta, document: "Location Map", submitLabel: l.cta })}>
            {l.cta}
          </button>
        </div>
        <Photo image="location" alt={l.alt} caption={l.caption} sizes="(max-width: 900px) 100vw, 560px" />
      </div>
    </section>
  );
}

function Faq({ t }) {
  return (
    <section className="g-section" id="faq">
      <div className="g-wrap g-faq">
        <Head eyebrow={t.faq.eyebrow} title={t.faq.title} />
        <div>
          {t.faq.items.map((x, i) => (
            <details key={x.q} open={i === 0}>
              <summary>{x.q}<IoAdd aria-hidden="true" /></summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ t, open, onLead }) {
  const c = t.contact;
  return (
    <section className="g-section g-dark" id="contact">
      <div className="g-wrap g-contact">
        <div>
          <Head eyebrow={c.eyebrow} title={c.title} text={c.text} />
          <ul className="g-checks">
            {c.points.map((x) => <li key={x}><IoCheckmark aria-hidden="true" />{x}</li>)}
          </ul>
          <p className="g-example-label">{t.documentsLabel}</p>
          <div className="g-actions">
            {t.documents.map((d) => (
              <button
                key={d.document}
                className="g-btn g-btn-ghost g-btn-sm"
                onClick={() => open({ title: d.label, document: d.document })}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="g-panel"><GroundsForm t={t} onSuccess={onLead} /></div>
      </div>
    </section>
  );
}

function Footer({ t }) {
  const f = t.footer;
  return (
    <footer className="g-footer">
      <div className="g-wrap">
        <div className="g-footer-top">
          <div>
            <p className="g-footer-brand" lang="en">DNK Real Estate</p>
            <p>{f.text}</p>
            <div className="g-socials">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label}><s.icon /></a>
              ))}
            </div>
          </div>
          <div>
            <p className="g-footer-title">{f.contact}</p>
            <p>{f.address}</p>
            <p><a href={`tel:${PHONE}`} dir="ltr">+971 55 576 9195</a></p>
            <p><a href="mailto:info@dnkre.com">info@dnkre.com</a></p>
            <p><a href={waLink(t)} target="_blank" rel="noopener noreferrer">{t.cta.whatsapp}</a></p>
          </div>
        </div>
        <p className="g-fine" suppressHydrationWarning>&copy; {new Date().getFullYear()} {f.rights}</p>
      </div>
    </footer>
  );
}

function StickyBar({ t, open }) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    // Hidden while the hero or contact form is on screen, so it never covers
    // a form that is already visible.
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
      setHidden(visible.size > 0);
    });
    ["top", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`g-sticky ${hidden ? "is-hidden" : ""}`} inert={hidden}>
      <div>
        <b>{t.sticky.price}</b>
        <span>{t.sticky.sub}</span>
      </div>
      <button className="g-btn g-btn-primary g-btn-sm" onClick={() => open()}>{t.cta.register}</button>
    </div>
  );
}

function Modal({ t, context, onClose, onLead }) {
  const ref = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="g-modal" onClick={onClose}>
      <div
        className="g-modal-box" role="dialog" aria-modal="true" aria-labelledby="g-modal-title"
        tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}
      >
        <button className="g-modal-close" onClick={onClose} aria-label={t.a11y.close}><IoClose /></button>
        <h2 id="g-modal-title">{context.title || t.modal.title}</h2>
        <p>{t.modal.text}</p>
        <GroundsForm
          t={t}
          compact
          defaultProperty={context.property || ""}
          defaultDocument={context.document || ""}
          submitLabel={context.submitLabel}
          onSuccess={() => {
            onLead();
            onClose();
          }}
        />
      </div>
    </div>
  );
}

export default function GroundsLanding({ t }) {
  const [context, setContext] = useState(null);
  const open = useCallback((ctx) => setContext(ctx || {}), []);
  const close = useCallback(() => setContext(null), []);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(UNLOCK_KEY)) setUnlocked(true);
    } catch {
      // Storage blocked: prices just stay locked until the next lead.
    }
  }, []);

  // Any successful lead on the page (hero, popup or contact form) unlocks prices.
  const onLead = useCallback(() => {
    setUnlocked(true);
    try {
      localStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      // Unlocked for this visit only.
    }
  }, []);

  return (
    <div className="grd" dir={t.dir} lang={t.lang}>
      <Header t={t} open={open} />
      <Hero t={t} open={open} onLead={onLead} />
      <Facts t={t} />
      <Overview t={t} open={open} />
      <Homes t={t} open={open} unlocked={unlocked} />
      <Payment t={t} open={open} />
      <Amenities t={t} />
      <Interiors t={t} open={open} />
      <Location t={t} open={open} />
      <Photo image="street" alt={t.band.alt} caption={t.band.caption} sizes="100vw" className="g-band" />
      <Faq t={t} />
      <Contact t={t} open={open} onLead={onLead} />
      <Footer t={t} />
      <a className="g-wa" href={waLink(t)} target="_blank" rel="noopener noreferrer" aria-label={t.a11y.whatsapp}>
        <FaWhatsapp />
      </a>
      <StickyBar t={t} open={open} />
      {context && <Modal t={t} context={context} onClose={close} onLead={onLead} />}
    </div>
  );
}
