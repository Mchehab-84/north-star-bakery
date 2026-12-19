// Product favorites and contact form validation
const products = [
  { id: "loaf", name: "Signature Loaf" },
  { id: "cookies", name: "Chocolate chip cookies" },
  { id: "cake", name: "Chocolate fudge cake" }
];

const storageKey = "northStarFavorites";

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? products.filter(product => saved.includes(product.id)).map(product => product.id)
      : [];
  } catch (error) {
    return [];
  }
}

let favorites = loadFavorites();

function saveFavorites() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
    return true;
  } catch (error) {
    return false;
  }
}

function updateFavorites(panel, saved) {
  const buttons = panel.querySelectorAll("button[data-product]");
  buttons.forEach(button => {
    const product = products.find(item => item.id === button.dataset.product);
    const selected = favorites.includes(product.id);
    button.textContent = (selected ? "Remove " : "Save ") + product.name;
    button.setAttribute("aria-pressed", String(selected));
  });

  const selectedNames = products
    .filter(product => favorites.includes(product.id))
    .map(product => product.name);
  const summary = panel.querySelector("#favorite-summary");
  summary.textContent = selectedNames.length
    ? "Saved favorites (" + selectedNames.length + "): " + selectedNames.join(", ")
    : "No favorites saved yet.";
  if (!saved) {
    summary.textContent += " Browser storage is unavailable.";
  }
}

function toggleFavorite(id, panel) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }
  const saved = saveFavorites();
  updateFavorites(panel, saved);
}

function setupFavorites() {
  const main = document.querySelector("main");
  const heading = main.querySelector("h1");
  const panel = document.createElement("section");
  panel.className = "favorites-panel";
  panel.setAttribute("aria-labelledby", "favorites-title");

  const title = document.createElement("h2");
  title.id = "favorites-title";
  title.textContent = "Your bakery favorites";
  panel.appendChild(title);

  const instructions = document.createElement("p");
  instructions.textContent = "Save items you want to remember for your next visit.";
  panel.appendChild(instructions);

  const list = document.createElement("ul");
  list.className = "favorite-buttons";
  products.forEach(product => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.product = product.id;
    button.addEventListener("click", () => toggleFavorite(product.id, panel));
    item.appendChild(button);
    list.appendChild(item);
  });
  panel.appendChild(list);

  const summary = document.createElement("p");
  summary.id = "favorite-summary";
  summary.setAttribute("role", "status");
  panel.appendChild(summary);

  heading.insertAdjacentElement("afterend", panel);
  updateFavorites(panel, true);
}

function fieldError(field, message) {
  const error = document.getElementById(field.id + "-error");
  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function getValidationMessage(field, form) {
  const value = field.value.trim();

  if (field.id === "name" && !value) {
    return "Please enter your name.";
  }
  if (field.id === "email") {
    if (!value) return "Please enter your email address.";
    if (field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Enter a valid email address, such as name@example.com.";
    }
  }
  if (field.id === "type" && !value) {
    return "Please choose a request type.";
  }
  if (field.id === "pickup" && form.elements.request.value === "preorder" && !value) {
    return "Please choose a pickup date for your preorder.";
  }
  if (field.id === "details" && value.length < 5) {
    return "Enter at least 5 characters about your order or question.";
  }
  if (field.id === "details" && value.length > 800) {
    return "Keep your request to 800 characters or fewer.";
  }
  return "";
}

function setupValidation() {
  const form = document.querySelector("form");
  if (!form) return;

  // Replace default browser popups with messages next to each field.
  form.noValidate = true;
  const fields = Array.from(form.querySelectorAll("#name, #email, #type, #pickup, #details"));
  const status = document.createElement("p");
  status.id = "form-status";
  status.setAttribute("role", "status");
  form.appendChild(status);

  fields.forEach(field => {
    const error = document.createElement("span");
    error.id = field.id + "-error";
    error.className = "field-error";
    error.setAttribute("aria-live", "polite");
    field.insertAdjacentElement("afterend", error);
    field.setAttribute("aria-describedby", error.id);

    function checkEditedField() {
      status.textContent = "";
      if (field.getAttribute("aria-invalid") === "true") {
        fieldError(field, getValidationMessage(field, form));
      }
      if (field.id === "type" && document.getElementById("pickup").getAttribute("aria-invalid") === "true") {
        const pickup = document.getElementById("pickup");
        fieldError(pickup, getValidationMessage(pickup, form));
      }
    }

    field.addEventListener("input", checkEditedField);
    field.addEventListener("change", checkEditedField);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const invalidFields = [];

    fields.forEach(field => {
      const message = getValidationMessage(field, form);
      fieldError(field, message);
      if (message) invalidFields.push(field);
    });

    if (invalidFields.length > 0) {
      status.textContent = "Please correct the highlighted fields.";
      invalidFields[0].focus();
      return;
    }

    status.textContent = "Your request passed validation. This demo does not send an order.";
  });
}

// Run only the feature that belongs on the current page.
if (document.querySelector('nav a[aria-current="page"][href="products.html"]')) {
  setupFavorites();
}
if (document.querySelector("form")) {
  setupValidation();
}
