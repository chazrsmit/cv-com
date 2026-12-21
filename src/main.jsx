import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { projects, extra, contact, about } from "./projects";
import "./style.css";


function Filters() {
  const paper = [250, 248, 243];
  const tones = {
    muted: [203, 152, 123],
    active: [184, 115, 80],
  };

  return (
    <svg className="filters" aria-hidden="true">
      <defs>
        {Object.entries(tones).map(([tone, ink]) => (
          <filter
            key={tone}
            id={`threshold-${tone}`}
            colorInterpolationFilters="sRGB"
          >
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0 0.12 0.32 0.65 0.88 1" />
              <feFuncG type="table" tableValues="0 0.12 0.32 0.65 0.88 1" />
              <feFuncB type="table" tableValues="0 0.12 0.32 0.65 0.88 1" />
            </feComponentTransfer>
            <feComponentTransfer>
              {["R", "G", "B"].map((channel, i) => {
                const Tag = `feFunc${channel}`;
                return (
                  <Tag
                    key={channel}
                    type="linear"
                    slope={(paper[i] - ink[i]) / 255}
                    intercept={ink[i] / 255}
                  />
                );
              })}
            </feComponentTransfer>
          </filter>
        ))}
      </defs>
    </svg>
  );
}



function Picture({ image, className = "", isThumbnail = false }) {
  const fullPath = image.src
    .replace(/^\/+/, "")
    .replace(/\.(png|jpe?g)$/i, ".webp");

  const thumbnailPath = fullPath.replace(
    /([^/]+)$/,
    "thumbnails/$1"
  );

  const src = isThumbnail ? thumbnailPath : fullPath;

  return (
    <img
      className={`picture ${className}`}
      src={import.meta.env.BASE_URL + src}
      alt={image.alt || ""}
      loading="eager"
      decoding="async"
    />
  );
}


function RichText({ text = "", onModal }) {
  const pattern = /(<span>[\s\S]*?<\/span>|\[[^\]\n]+\]\([^)\n]+\))/g;
  return text.split(pattern).map((part, i) => {
    if (part.startsWith("<span>")) {
      return <span key={i}>{part.slice(6, -7)}</span>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith("modal:")) {
        return <button key={i} type="button" className="info-link" onClick={(event) => onModal?.(href.slice(6), event.currentTarget)}>{label}</button>;
      }
      if (/^https?:\/\//i.test(href)) {
        return <a className="description-link" key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
      }
    }
    return part;
  });
}


function InfoWindow({ info, onClose }) {
  const panel = useRef(null);
  const closeButton = useRef(null);
  const drag = useRef(null);
  const [position, setPosition] = useState(null);

  function clamp(x, y) {
    const rect = panel.current.getBoundingClientRect();
    return {
      x: Math.max(8, Math.min(x, window.innerWidth - rect.width - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - rect.height - 8)),
    };
  }

  useEffect(() => {
    closeButton.current?.focus();
    function escape(event) {
      if (event.key === "Escape") onClose();
    }
    function resize() {
      setPosition((previous) => previous ? clamp(previous.x, previous.y) : null);
    }
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", resize);
    };
  }, [onClose]);

    //   Click anywhere to close the modal
    useEffect(() => {
    function handleOutsideClick(event) {
        if (
        panel.current &&
        !panel.current.contains(event.target)
        ) {
        onClose();
        }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
        document.removeEventListener("pointerdown", handleOutsideClick);
    };
    }, [onClose]);

  function startDrag(event) {
    if (window.innerWidth < 768 || event.button !== 0 || event.target.closest("button")) return;
    const rect = panel.current.getBoundingClientRect();
    drag.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
    setPosition(clamp(rect.left, rect.top));
  }

  function moveDrag(event) {
    if (!drag.current) return;
    setPosition(clamp(event.clientX - drag.current.x, event.clientY - drag.current.y));
  }

  return (
    <section
      ref={panel}
      className={`info-window ${info.general ? "general-window" : "project-window"}`}
      role="dialog"
      aria-labelledby="info-window-title"
      style={position ? { left: position.x, top: position.y, transform: "none" } : undefined}
    >
      <header className="info-window-header" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}>
        <h2 id="info-window-title">{info.title}</h2>
        <button ref={closeButton} type="button" className="info-close" aria-label="Close additional information" onClick={onClose} />
      </header>
      <div className="info-window-body">
        <RichText text={info.description} />

        {info.tools?.length > 0 && (
            <div className="about-tools">
            {info.tools.map((tool, index) => (
                <React.Fragment key={index}>
                {index > 0 && (
                    <span className="tool-separator"> • </span>
                )}
                <span className="tool-item">{tool}</span>
                </React.Fragment>
            ))}
            </div>
        )}
        </div>
    </section>
  );
}


function Details({ project, index = 0, onModal, mobile = false, onNavigate }) {
  const [expanded, setExpanded] = useState(null);
  const additional = project.modals?.[expanded];
  const image = project.images?.[index];
  const touchStart = useRef(null);
  const skills = project.skills || [];
  const description = project.description?.trim().replace(/^ +/gm, "") || "";
  const linkIndex = description.search(/\[[^\]\n]+\]\(modal:/);
  const before = linkIndex < 0 ? description : description.slice(0, linkIndex).trimEnd();
  const after = linkIndex < 0 ? "" : description.slice(linkIndex);
  const handleModal = (id, trigger) => mobile ? setExpanded(previous => previous === id ? null : id) : onModal(project, id, trigger);
  return (
    <div className="details">
      <h2>{project.title}</h2>
      <div className="project-meta">
        {project.dates && <div className="project-dates">{project.dates}</div>}
        {project.role && <span className="contact-role project-role">{project.role}</span>}
      </div>
      <div className="description">
        <RichText text={before} onModal={handleModal} />
        {skills.length > 0 && <div className="skills-recap">{skills.join(" • ")}</div>}
        {after && <div className="additional-links"><RichText text={after} onModal={handleModal} /></div>}
      </div>
      {mobile && additional && (
        <section className="inline-info">
          <h3>{additional.title}</h3>
          <RichText text={additional.description} onModal={id => setExpanded(id)} />
        </section>
      )}
      {image && (
        <figure className="project-figure">
          <div className="image-swipe" onTouchStart={event => {
            if (mobile) touchStart.current = [event.touches[0].clientX, event.touches[0].clientY];
          }} onTouchCancel={() => { touchStart.current = null; }} onTouchEnd={event => {
            if (!mobile || !touchStart.current) return;
            const [x, y] = touchStart.current;
            touchStart.current = null;
            const dx = event.changedTouches[0].clientX - x;
            const dy = event.changedTouches[0].clientY - y;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) onNavigate?.(dx < 0 ? 1 : -1);
          }}>
            {mobile ? (
            <Picture image={image} className="large" />
            ) : (
            <button
                type="button"
                className="image-next"
                aria-label="View next image"
                onClick={() => onNavigate?.(1)}
            >
                <Picture image={image} className="large" />
            </button>
            )}
          </div>
          <figcaption className="image-caption">
            <RichText text={image.caption || ""} />
          </figcaption>
        </figure>
      )}
    </div>
  );
}


function Contact() {
  return (
    <footer>
      <span className="contact-name">{contact.name} ○ <span className="contact-role">communications officer</span></span>
      <a href={`mailto:${contact.email}`}>{contact.email}</a>
      <a href={`https://${contact.website}`} target="_blank" rel="noopener noreferrer">{contact.website}</a>
      <a href="https://www.instagram.com/char__smit/" target="_blank" rel="noopener noreferrer">
        {contact.instagram}
      </a>
    </footer>
  );
}

function App() {
  const [info, setInfo] = useState(() => ({ ...about, general: true }));
  const triggerRef = useRef(null);

  function openInfo(project, id, trigger) {
    const content = project.modals?.[id];
    if (!content) return;
    triggerRef.current = trigger;
    setInfo(content);
  }

  const closeInfo = React.useCallback(() => {
    setInfo(null);
    triggerRef.current?.focus();
  }, []);

  const [selection, setSelection] = useState(null);
  const [open, setOpen] = useState(null);
  const [mobileImages, setMobileImages] = useState({});

  const active = selection?.id === "extra"
    ? extra
    : projects.find((project) => project.id === selection?.id) || projects[0];

  function selectImage(projectId, index) {
    setSelection({ id: projectId, index });
    setMobileImages((previous) => ({ ...previous, [projectId]: index }));
    setOpen(previous => window.innerWidth < 768 && previous === projectId && (mobileImages[projectId] || 0) === index ? null : projectId);
  }

  function navigate(project, index, direction) {
    const count = project.images?.length || 0;
    if (!count) return;
    const next = (index + direction + count) % count;
    setSelection({ id: project.id, index: next });
    setMobileImages(previous => ({ ...previous, [project.id]: next }));
  }

  function toggleProject(projectId) {
    setOpen((previous) => previous === projectId ? null : projectId);
  }

  function selectExtra() {
    setSelection({ id: "extra", index: 0 });
    toggleProject("extra");
  }

  return (
    <>
      <Filters />
      <main className="layout">
        <button ref={element => { if (element && !triggerRef.current) triggerRef.current = element; }} className="about-plus" type="button" aria-label="About Charlotte Smit" onClick={event => {
          triggerRef.current = event.currentTarget;
          setInfo({ ...about, general: true });
        }} />
        <section className="index" aria-label="Projects">
          {projects.map((project, i) => (
            <article className="project" key={project.id}>
              <div className="thumbnails">
                {project.images.map((image, j) => {
                  const isSelected = selection?.id === project.id && selection.index === j;
                  const isHighlighted = (!selection && j === 0) || isSelected;

                  return (
                    <button
                      key={j}
                      className={`thumbnail ${isHighlighted ? "active" : ""} ${isSelected ? "desktop-selected" : ""} ${open === project.id && (mobileImages[project.id] || 0) === j ? "mobile-selected" : ""}`}
                      aria-label={`View ${project.title}, image ${j + 1}`}
                      aria-pressed={isSelected}
                      onClick={() => selectImage(project.id, j)}
                    >
                      <Picture image={image} isThumbnail />
                    </button>
                  );
                })}
              </div>

              <button
                className={`project-name mobile-name ${open === project.id ? "is-open" : ""}`}
                aria-expanded={open === project.id}
                onClick={() => toggleProject(project.id)}
              >
                ({i + 1}) {project.title}
              </button>

              <button
                className="project-name desktop-name"
                onClick={() => setSelection({ id: project.id, index: 0 })}
              >
                ({i + 1}) {project.title}
              </button>

              {open === project.id && (
                <div className="mobile-details">
                  <Details mobile onModal={openInfo} project={project} index={mobileImages[project.id] || 0} onNavigate={direction => navigate(project, mobileImages[project.id] || 0, direction)} />
                </div>
              )}
            </article>
          ))}

          <button className={`project-name extra ${open === "extra" ? "is-open" : ""}`} onClick={selectExtra}>
            (extra info)
          </button>

          {open === "extra" && (
            <div className="mobile-details">
              <Details mobile onModal={openInfo} project={extra} />
            </div>
          )}
        </section>

        <section className="right" aria-live="polite">
          <Details key={active.id} onModal={openInfo} project={active} index={selection?.index || 0} onNavigate={direction => navigate(active, selection?.index || 0, direction)} />
        </section>

        <Contact />
      </main>
      {info && <InfoWindow key={info.general ? "about" : info.title} info={info} onClose={closeInfo} />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
