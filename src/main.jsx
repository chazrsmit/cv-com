import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { projects, extra, contact } from "./projects";
import "./style.css";

// SVG filters: map grayscale tones to orange and off-white.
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

// Reusable image component.
function Picture({ image, className = "" }) {
  return (
    <img
      className={`picture ${className}`}
      src={import.meta.env.BASE_URL + image.src.replace(/^\/+/, "")}
      alt={image.alt || ""}
    />
  );
}

// Project description, selected image and its caption.
function Details({ project, index = 0 }) {
  const image = project.images?.[index];
  const description = project.description || "";

  return (
    <div className="details">
      <h2>{project.title}</h2>
      <p>
        {description.split(/(<span>[\s\S]*?<\/span>)/g).map((part, i) =>
          part.startsWith("<span>") ? (
            <span key={i}>{part.slice(6, -7)}</span>
          ) : (
            part
          )
        )}
      </p>
      {image && (
        <figure className="project-figure">
          <Picture image={image} className="large" />
          {image.caption && (
            <figcaption className="image-caption">
              {image.caption}
            </figcaption>
          )}
        </figure>
      )}
    </div>
  );
}

// Contact information.
function Contact() {
  return (
    <footer>
      <span>{contact.name}</span>
      <a href={`mailto:${contact.email}`}>{contact.email}</a>
      <a href={`https://${contact.website}`}>{contact.website}</a>
      <a href="https://www.instagram.com/char__smit/">
        {contact.instagram}
      </a>
    </footer>
  );
}

function App() {
  const [selection, setSelection] = useState(null);
  const [open, setOpen] = useState(null);
  const [mobileImages, setMobileImages] = useState({});

  const active = selection?.id === "extra"
    ? extra
    : projects.find((project) => project.id === selection?.id) || projects[0];

  function selectImage(projectId, index) {
    setSelection({ id: projectId, index });
    setMobileImages((previous) => ({ ...previous, [projectId]: index }));
    setOpen(projectId);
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
        <section className="index" aria-label="Projects">
          {projects.map((project, i) => (
            <article className="project" key={project.id}>
              <button
                className="project-name mobile-name"
                aria-expanded={open === project.id}
                onClick={() => toggleProject(project.id)}
              >
                ({i + 1}) {project.title}
              </button>

              <div className="thumbnails">
                {project.images.map((image, j) => {
                  const isSelected = selection?.id === project.id && selection.index === j;
                  const isHighlighted = (!selection && j === 0) || isSelected;

                  return (
                    <button
                      key={j}
                      className={`thumbnail ${isHighlighted ? "active" : ""}`}
                      aria-label={`View ${project.title}, image ${j + 1}`}
                      aria-pressed={isSelected}
                      onClick={() => selectImage(project.id, j)}
                    >
                      <Picture image={image} />
                    </button>
                  );
                })}
              </div>

              <button
                className="project-name desktop-name"
                onClick={() => setSelection({ id: project.id, index: 0 })}
              >
                ({i + 1}) {project.title}
              </button>

              {open === project.id && (
                <div className="mobile-details">
                  <Details project={project} index={mobileImages[project.id] || 0} />
                </div>
              )}
            </article>
          ))}

          <button className="project-name extra" onClick={selectExtra}>
            (extra)
          </button>

          {open === "extra" && (
            <div className="mobile-details">
              <Details project={extra} />
            </div>
          )}
        </section>

        <section className="right" aria-live="polite">
          <Details project={active} index={selection?.index || 0} />
        </section>

        <Contact />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
