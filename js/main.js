"use strict";

(() => {
  const storageKey = "foodieland.v1";
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(`${storageKey}.${key}`));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  let storageAvailable = true;
  const write = (key, value) => {
    try {
      localStorage.setItem(`${storageKey}.${key}`, JSON.stringify(value));
      return true;
    } catch {
      storageAvailable = false;
      return false;
    }
  };
  const savedValue = read("saved", []);
  const saved = new Set(
    Array.isArray(savedValue)
      ? savedValue.filter((value) => typeof value === "string")
      : [],
  );
  const toastElement = document.querySelector("#feedbackToast");
  const notify = (message) => {
    document.querySelector("#feedbackText").textContent = message;
    if (window.bootstrap) {
      bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3000 }).show();
    }
  };

  const syncFavorites = () => {
    document.querySelectorAll("[data-favorite]").forEach((button) => {
      const active = saved.has(button.dataset.favorite);
      button.setAttribute("aria-pressed", String(active));
      const label = button
        .getAttribute("aria-label")
        .replace(/^(Save|Unsave) /, "");
      button.setAttribute(
        "aria-label",
        `${active ? "Unsave" : "Save"} ${label}`,
      );
    });
    document.querySelectorAll("[data-saved-count]").forEach((count) => {
      count.textContent = String(saved.size);
    });
  };
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.favorite;
      const wasSaved = saved.has(id);
      if (wasSaved) saved.delete(id);
      else saved.add(id);
      write("saved", [...saved]);
      syncFavorites();
      if (typeof filterRecipes === "function") filterRecipes();
      notify(
        `${wasSaved ? "Recipe removed from your saved recipes." : "Recipe saved."}${storageAvailable ? "" : " Browser storage is unavailable; this change lasts until you leave the page."}`,
      );
    });
  });
  syncFavorites();

  const recipeSearch = document.querySelector("[data-recipe-search]");
  let filterRecipes;
  if (recipeSearch) {
    const input = recipeSearch.querySelector("input");
    const cards = [...document.querySelectorAll("[data-recipe-card]")];
    const filterButtons = [
      ...document.querySelectorAll("[data-category-filter]"),
    ];
    const savedButton = document.querySelector("[data-saved-filter]");
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category") || "all";
    let category = filterButtons.some(
      (button) => button.dataset.categoryFilter === requestedCategory,
    )
      ? requestedCategory
      : "all";
    let onlySaved = params.get("saved") === "true";
    input.value = params.get("q") || "";

    filterRecipes = () => {
      const query = input.value.trim().toLowerCase();
      const terms = query.split(/\s+/).filter(Boolean);
      let count = 0;
      cards.forEach((card) => {
        const categoryMatches =
          category === "all" ||
          card.dataset.category === category ||
          (category === "chocolate" && card.dataset.recipeId === "chocolate");
        const queryMatches = terms.every((term) =>
          card.dataset.search.includes(term),
        );
        const savedMatches = !onlySaved || saved.has(card.dataset.recipeId);
        const visible = categoryMatches && queryMatches && savedMatches;
        card.hidden = !visible;
        if (visible) count += 1;
      });
      filterButtons.forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.categoryFilter === category),
        ),
      );
      savedButton.setAttribute("aria-pressed", String(onlySaved));
      document.querySelector("[data-recipe-count]").textContent =
        `${count} ${count === 1 ? "recipe" : "recipes"}${onlySaved ? " saved" : " to explore"}`;
      document.querySelector("[data-recipes-empty]").hidden = count > 0;
    };
    recipeSearch.addEventListener("submit", (event) => {
      event.preventDefault();
      filterRecipes();
    });
    input.addEventListener("input", filterRecipes);
    filterButtons.forEach((button) =>
      button.addEventListener("click", () => {
        category = button.dataset.categoryFilter;
        filterRecipes();
      }),
    );
    savedButton.addEventListener("click", () => {
      onlySaved = !onlySaved;
      filterRecipes();
    });
    document
      .querySelector("[data-reset-recipes]")
      .addEventListener("click", () => {
        input.value = "";
        category = "all";
        onlySaved = false;
        filterRecipes();
        input.focus();
      });
    filterRecipes();
  }

  const blogSearch = document.querySelector("[data-blog-search]");
  if (blogSearch) {
    const input = blogSearch.querySelector("input");
    const cards = [...document.querySelectorAll("[data-blog-card]")];
    const pagination = document.querySelector("[data-blog-pagination]");
    const pageSize = 3;
    let currentPage = 1;
    const renderArticles = (moveFocus = false) => {
      const terms = input.value
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);
      const matches = cards.filter((card) =>
        terms.every((term) => card.dataset.search.includes(term)),
      );
      const pageCount = Math.ceil(matches.length / pageSize);
      currentPage = Math.min(currentPage, pageCount || 1);
      cards.forEach((card) => {
        card.hidden = true;
      });
      matches
        .slice((currentPage - 1) * pageSize, currentPage * pageSize)
        .forEach((card) => {
          card.hidden = false;
        });
      document.querySelector("[data-blog-empty]").hidden = matches.length > 0;
      document.querySelector("[data-blog-count]").textContent =
        `${matches.length} ${matches.length === 1 ? "article" : "articles"} found. Page ${currentPage} of ${pageCount || 1}.`;
      pagination.replaceChildren();
      if (pageCount > 1) {
        for (let page = 1; page <= pageCount; page += 1) {
          const item = document.createElement("li");
          item.className = `page-item${page === currentPage ? " active" : ""}`;
          const button = document.createElement("button");
          button.type = "button";
          button.className = "page-link";
          button.textContent = String(page);
          button.setAttribute("aria-label", `Article page ${page}`);
          if (page === currentPage) button.setAttribute("aria-current", "page");
          button.addEventListener("click", () => {
            currentPage = page;
            renderArticles(true);
          });
          item.append(button);
          pagination.append(item);
        }
      }
      if (moveFocus) {
        const heading =
          matches[(currentPage - 1) * pageSize]?.querySelector("h2 a");
        heading?.focus({ preventScroll: true });
        document.querySelector(".blog-list").scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
          block: "start",
        });
      }
    };
    blogSearch.addEventListener("submit", (event) => {
      event.preventDefault();
      currentPage = 1;
      renderArticles();
    });
    input.addEventListener("input", () => {
      currentPage = 1;
      renderArticles();
    });
    renderArticles();
  }

  const ingredientSection = document.querySelector("[data-base-servings]");
  if (ingredientSection) {
    const recipeId = ingredientSection.dataset.recipe;
    const baseServings = Number(ingredientSection.dataset.baseServings);
    let servings = baseServings;
    const output = ingredientSection.querySelector("[data-serving-count]");
    const amountFormat = new Intl.NumberFormat("en", {
      maximumFractionDigits: 2,
    });
    const buttons = [...ingredientSection.querySelectorAll("[data-servings]")];
    const updateServings = () => {
      output.textContent = String(servings);
      document.querySelector("[data-fact-servings]").textContent =
        String(servings);
      ingredientSection
        .querySelectorAll("[data-base-amount]")
        .forEach((amount) => {
          amount.textContent = amountFormat.format(
            (Number(amount.dataset.baseAmount) * servings) / baseServings,
          );
        });
      buttons.forEach((button) => {
        button.disabled =
          (button.dataset.servings === "-1" && servings <= 1) ||
          (button.dataset.servings === "1" && servings >= 16);
      });
    };
    buttons.forEach((button) =>
      button.addEventListener("click", () => {
        servings = Math.max(
          1,
          Math.min(16, servings + Number(button.dataset.servings)),
        );
        updateServings();
      }),
    );
    updateServings();
    const ingredients = [...document.querySelectorAll("[data-ingredient]")];
    const directions = [...document.querySelectorAll("[data-direction]")];
    const readChecks = read(`checks.${recipeId}`, {});
    const checks =
      readChecks && typeof readChecks === "object" && !Array.isArray(readChecks)
        ? readChecks
        : {};
    const updateCheckCount = () => {
      const count = ingredients.filter((input) => input.checked).length;
      document.querySelector("[data-checklist-count]").textContent =
        `${count} of ${ingredients.length} ingredients checked`;
    };
    [...ingredients, ...directions].forEach((input) => {
      const key = input.hasAttribute("data-ingredient")
        ? `ingredient.${input.dataset.ingredient}`
        : `step.${input.dataset.direction}`;
      input.checked = checks[key] === true;
      input.addEventListener("change", () => {
        checks[key] = input.checked;
        write(`checks.${recipeId}`, checks);
        updateCheckCount();
      });
    });
    document
      .querySelector("[data-reset-checklist]")
      .addEventListener("click", () => {
        [...ingredients, ...directions].forEach((input) => {
          input.checked = false;
        });
        Object.keys(checks).forEach((key) => {
          delete checks[key];
        });
        write(`checks.${recipeId}`, checks);
        updateCheckCount();
      });
    updateCheckCount();
  }

  document
    .querySelectorAll("[data-print]")
    .forEach((button) =>
      button.addEventListener("click", () => window.print()),
    );
  document.querySelectorAll("[data-share]").forEach((button) =>
    button.addEventListener("click", () => {
      document.querySelector("#shareUrl").value = window.location.href;
      document.querySelector("#copyStatus").textContent = "";
      bootstrap.Modal.getOrCreateInstance(
        document.querySelector("#shareModal"),
      ).show();
    }),
  );
  document
    .querySelector("[data-copy-link]")
    ?.addEventListener("click", async () => {
      const input = document.querySelector("#shareUrl");
      const status = document.querySelector("#copyStatus");
      try {
        if (!navigator.clipboard?.writeText)
          throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(input.value);
        status.textContent = "Link copied.";
      } catch {
        input.focus();
        input.select();
        try {
          status.textContent = document.execCommand("copy")
            ? "Link copied."
            : "Select the link and copy it with Ctrl+C or Command+C.";
        } catch {
          status.textContent =
            "Select the link and copy it with Ctrl+C or Command+C.";
        }
      }
    });

  document.querySelectorAll("[data-newsletter]").forEach((form) => {
    const input = form.querySelector("input");
    const existingEmail = read("newsletter-email", "");
    if (typeof existingEmail === "string") input.value = existingEmail;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = input.value.trim();
      const stored = write("newsletter-email", email);
      document.querySelector("[data-newsletter-status]").textContent = stored
        ? "Email saved on this device. Email delivery is not connected."
        : "Your email is valid. Browser storage is unavailable and email delivery is not connected.";
    });
  });

  const contactForm = document.querySelector("[data-contact]");
  if (contactForm) {
    let preparedMessage = "";
    const result = contactForm.querySelector("[data-message-result]");
    contactForm.addEventListener("input", () => {
      preparedMessage = "";
      result.hidden = true;
    });
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const values = new FormData(contactForm);
      const name = String(values.get("name")).trim();
      const subject = String(values.get("subject")).trim();
      const message = String(values.get("message")).trim();
      if (!name || !subject || message.length < 10) {
        notify(
          "Add your name, a subject and a message of at least 10 characters.",
        );
        return;
      }
      preparedMessage = `Foodieland enquiry\n\nName: ${name}\nEmail: ${String(values.get("email")).trim()}\nEnquiry type: ${values.get("type")}\nSubject: ${subject}\n\n${message}\n`;
      result.hidden = false;
      result.querySelector("button").focus();
    });
    contactForm
      .querySelector("[data-download-message]")
      .addEventListener("click", () => {
        if (!preparedMessage) return;
        const url = URL.createObjectURL(
          new Blob([preparedMessage], { type: "text/plain;charset=utf-8" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = "Foodieland_Message.txt";
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
  }
})();
