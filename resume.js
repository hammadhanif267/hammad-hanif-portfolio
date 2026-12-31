(() => {
  const root = document.getElementById("resume");
  const DRAFT_KEY = "hammadPortfolioAdminDraftV3";

  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  const safeUrl = (v) => {
    try {
      const u = new URL(String(v || ""), location.origin);
      return ["http:", "https:", "mailto:", "tel:"].includes(u.protocol)
        ? u.href
        : "#";
    } catch (_) {
      return "#";
    }
  };

  const draftMode = new URLSearchParams(location.search).get("draft") === "1";

  const contactLink = (href, icon, label) =>
    href
      ? `<a href="${esc(safeUrl(href))}"
            target="${/^https?:/i.test(href) ? "_blank" : "_self"}"
            rel="noopener noreferrer">
            <i class="${icon}" aria-hidden="true"></i>
            <span>${esc(label)}</span>
         </a>`
      : "";

  function render(d) {
    const p = d.profile || {};
    const projects = d.projects || [];
    const education = d.education || [];
    const certifications = d.certifications || [];
    const skills = d.skills || [];
    const experience = d.experience || [];
    const languages = d.languages || [];

    const contacts = [
      contactLink(
        p.email ? `mailto:${p.email}` : "",
        "fa-solid fa-envelope",
        p.email || "Email",
      ),
      contactLink(p.github, "fa-brands fa-github", "GitHub"),
      contactLink(p.linkedin, "fa-brands fa-linkedin", "LinkedIn"),
      contactLink(p.website, "fa-solid fa-globe", "Portfolio"),
      contactLink(
        p.phone ? `tel:${String(p.phone).replace(/[^+\d]/g, "")}` : "",
        "fa-solid fa-phone",
        p.phone || "Phone",
      ),
      contactLink(
        p.location
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.location)}`
          : "",
        "fa-solid fa-location-dot",
        p.location || "Location",
      ),
    ]
      .filter(Boolean)
      .join('<span class="contact-separator">|</span>');

    root.innerHTML = `
      ${
        draftMode
          ? `<div class="draft-note">
             <i class="fa-solid fa-pen-to-square"></i>
             Draft preview — these changes are not live until you publish them.
           </div>`
          : ""
      }

      <header class="resume-head">
        <h1>${esc(p.name || "Hammad Hanif")}</h1>
        <div class="resume-title">
          ${esc(p.title || "Full Stack Developer")}
        </div>
        <nav class="contact" aria-label="CV contact details">
          ${contacts}
        </nav>
      </header>

      ${
        p.summary
          ? `
        <section class="resume-section">
          <h2>Summary</h2>
          <p>${esc(p.summary)}</p>
        </section>
      `
          : ""
      }

      ${
        education.length || certifications.length
          ? `
        <section class="resume-section">
          <h2>Education &amp; Certifications</h2>

          ${education
            .map(
              (x) => `
            <p class="resume-item">
              <b>${esc(x.degree)}</b>
              ${x.institution ? ` — ${esc(x.institution)}` : ""}
              ${x.period ? ` — ${esc(x.period)}` : ""}
              ${x.description ? `<br>${esc(x.description)}` : ""}
            </p>
          `,
            )
            .join("")}

          ${certifications
            .map(
              (x) => `
            <p class="resume-item">
              <b>${esc(x.name)}</b>
              ${x.issuer ? ` — ${esc(x.issuer)}` : ""}
              ${x.description ? ` — ${esc(x.description)}` : ""}
            </p>
          `,
            )
            .join("")}
        </section>
      `
          : ""
      }

      ${
        skills.length
          ? `
        <section class="resume-section">
          <h2>Technical Skills</h2>
          <ul class="resume-list">
            ${skills
              .map(
                (x) => `
              <li class="resume-item">
                <b>${esc(x.category)}:</b>
                ${(x.tags || []).map(esc).join(", ")}
              </li>
            `,
              )
              .join("")}
          </ul>
        </section>
      `
          : ""
      }

      ${
        experience.length
          ? `
        <section class="resume-section">
          <h2>Experience</h2>

          ${experience
            .map(
              (x) => `
            <div class="resume-item">
              <p>
                <b>
                  ${esc(x.role)}
                  ${x.company ? ` — ${esc(x.company)}` : ""}
                </b>
                ${x.location ? ` — ${esc(x.location)}` : ""}
                ${x.period ? ` — ${esc(x.period)}` : ""}
              </p>

              ${
                x.description
                  ? `
                <ul class="resume-list">
                  <li>${esc(x.description)}</li>
                </ul>
              `
                  : ""
              }
            </div>
          `,
            )
            .join("")}
        </section>
      `
          : ""
      }

      ${
        projects.length
          ? `
        <section class="resume-section projects-section">
          <h2>Projects</h2>

          <ul class="resume-list">
            ${projects
              .map(
                (x) => `
              <li class="resume-item project-item">
                <b>${esc(x.title)}:</b>
                ${esc(x.description)}
                ${
                  x.category
                    ? ` <span class="muted">${esc(x.category)}</span>`
                    : ""
                }
              </li>
            `,
              )
              .join("")}
          </ul>
        </section>
      `
          : ""
      }

      ${
        languages.length
          ? `
        <section class="resume-section">
          <h2>Languages</h2>

          ${languages
            .map(
              (x) => `
            <p class="resume-item">
              <b>${esc(x.name)}:</b>
              ${esc(x.level)}
            </p>
          `,
            )
            .join("")}
        </section>
      `
          : ""
      }

      <footer>
        ${draftMode ? "Draft preview" : "Updated portfolio CV"}
        · ${new Date().getFullYear()}
      </footer>
    `;
  }

  async function load() {
    if (draftMode) {
      try {
        const draft = localStorage.getItem(DRAFT_KEY);

        if (draft) {
          render(JSON.parse(draft));
          return;
        }
      } catch (_) {
        // Fall through to published data.
      }
    }

    const response = await fetch("/portfolio-data.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(
        "Unable to load the latest CV. Please check your connection and try again.",
      );
    }

    const data = await response.json();
    render(data);
  }

  // PDF PAGE BREAK FIX
  function addPdfPrintStyles() {
    const style = document.createElement("style");

    style.id = "cv-pdf-pagebreak-fix";

    style.textContent = `
      #resume {
        background: #ffffff !important;
      }

      #resume .resume-section h2 {
        break-after: avoid !important;
        page-break-after: avoid !important;
      }

      #resume .resume-item,
      #resume .resume-list li,
      #resume .project-item {
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #resume .resume-section {
        break-inside: auto !important;
        page-break-inside: auto !important;
      }

      #resume .resume-list {
        break-inside: auto !important;
        page-break-inside: auto !important;
      }

      #resume .resume-list li {
        display: list-item;
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }

      #resume h1,
      #resume h2,
      #resume h3 {
        break-after: avoid !important;
        page-break-after: avoid !important;
      }

      #resume footer {
        break-inside: avoid !important;
        page-break-inside: avoid !important;
      }
    `;

    document.head.appendChild(style);

    return style;
  }

  const downloadButton = document.getElementById("downloadCvBtn");

  if (downloadButton) {
    downloadButton.addEventListener("click", async () => {
      const original = downloadButton.innerHTML;

      downloadButton.disabled = true;

      downloadButton.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Preparing PDF…';

      let pdfStyles = null;

      try {
        if (typeof window.html2pdf === "function") {
          pdfStyles = addPdfPrintStyles();

          const options = {
            margin: [12, 15, 15, 15],

            filename: "Hammad_Hanif_CV.pdf",

            image: {
              type: "jpeg",
              quality: 0.98,
            },

            html2canvas: {
              scale: 2,
              useCORS: true,
              backgroundColor: "#ffffff",
              logging: false,
              windowWidth: root.scrollWidth,
            },

            jsPDF: {
              unit: "mm",
              format: "a4",
              orientation: "portrait",
            },

            pagebreak: {
              mode: ["css", "legacy"],
              avoid: [
                ".resume-item",
                ".project-item",
                ".resume-list li",
                ".resume-section h2",
                "footer",
              ],
            },
          };

          await window.html2pdf().set(options).from(root).save();
        } else {
          const previousTitle = document.title;

          document.title = "Hammad_Hanif_CV";

          window.print();

          document.title = previousTitle;
        }
      } catch (error) {
        console.error("CV download failed:", error);

        const previousTitle = document.title;

        document.title = "Hammad_Hanif_CV";

        window.print();

        document.title = previousTitle;
      } finally {
        if (pdfStyles) {
          pdfStyles.remove();
        }

        downloadButton.disabled = false;
        downloadButton.innerHTML = original;
      }
    });
  }

  load().catch((error) => {
    root.innerHTML = `
      <div class="resume-error">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <h1>CV unavailable</h1>
        <p>${esc(error.message)}</p>
        <button onclick="location.reload()">
          Try again
        </button>
      </div>
    `;
  });
})();
