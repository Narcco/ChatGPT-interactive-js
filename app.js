const navToggle = document.querySelector("#nav-toggle");
const navLinks = document.querySelector("#primary-nav");
const yearStamp = document.querySelector("#year");
const dashboardToggle = document.querySelector("#dashboard-toggle");
const dashboard = document.querySelector("#dashboard");
const dashboardClose = document.querySelector("#dashboard-close");
const dashboardForm = document.querySelector("#dashboard-form");
const addUpdateButton = document.querySelector("#add-update");
const updateList = document.querySelector("#update-list");
const updatesGrid = document.querySelector("[data-list-key='updatesList']");
const editableFields = document.querySelectorAll("[data-edit-key]");

const STORAGE_KEY = "resumeDashboardData";

const defaultUpdates = Array.from(updatesGrid?.querySelectorAll(".update-card") || []).map((card) => ({
  category: card.querySelector(".project-tag")?.textContent.trim() || "",
  title: card.querySelector("h3")?.textContent.trim() || "",
  description: card.querySelector("p")?.textContent.trim() || "",
}));

const initialData = {
  fields: {},
  updates: defaultUpdates,
};

const loadDashboardData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return initialData;
    }
    const parsed = JSON.parse(stored);
    return {
      fields: parsed.fields || {},
      updates: parsed.updates?.length ? parsed.updates : defaultUpdates,
    };
  } catch (error) {
    return initialData;
  }
};

const saveDashboardData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const setEditableContent = (data) => {
  editableFields.forEach((field) => {
    const key = field.dataset.editKey;
    if (data.fields?.[key]) {
      field.textContent = data.fields[key];
    }
  });
};

const renderUpdates = (updates = []) => {
  if (!updatesGrid) {
    return;
  }
  updatesGrid.innerHTML = "";
  updates.forEach((item) => {
    const card = document.createElement("article");
    card.className = "update-card";
    card.innerHTML = `
      <div class="project-tag">${item.category}</div>
      <h3>${item.title}</h3>
      <p>${item.description}</p>
    `;
    updatesGrid.appendChild(card);
  });
};

const renderUpdateList = (updates = []) => {
  if (!updateList) {
    return;
  }
  updateList.innerHTML = "";
  updates.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "update-item";
    row.innerHTML = `
      <div>
        <strong>${item.category}:</strong> ${item.title}
      </div>
      <button type="button" data-index="${index}">Remove</button>
    `;
    updateList.appendChild(row);
  });
};

const populateDashboardForm = (data) => {
  if (!dashboardForm) {
    return;
  }
  const formData = new FormData(dashboardForm);
  editableFields.forEach((field) => {
    const key = field.dataset.editKey;
    if (dashboardForm.elements[key]) {
      dashboardForm.elements[key].value = data.fields?.[key] || field.textContent.trim();
    } else if (!formData.has(key)) {
      const input = dashboardForm.querySelector(`[name="${key}"]`);
      if (input) {
        input.value = data.fields?.[key] || field.textContent.trim();
      }
    }
  });
};

const applyDashboardData = (data) => {
  setEditableContent(data);
  renderUpdates(data.updates);
  renderUpdateList(data.updates);
  populateDashboardForm(data);
};

const dashboardData = loadDashboardData();
applyDashboardData(dashboardData);

if (yearStamp) {
  yearStamp.textContent = new Date().getFullYear();
}

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const toggleDashboard = (open) => {
  if (!dashboard) {
    return;
  }
  const shouldOpen = typeof open === "boolean" ? open : !dashboard.classList.contains("is-open");
  dashboard.classList.toggle("is-open", shouldOpen);
  dashboard.setAttribute("aria-hidden", (!shouldOpen).toString());
  if (dashboardToggle) {
    dashboardToggle.setAttribute("aria-expanded", shouldOpen.toString());
  }
};

if (dashboardToggle) {
  dashboardToggle.addEventListener("click", () => toggleDashboard());
}

if (dashboardClose) {
  dashboardClose.addEventListener("click", () => toggleDashboard(false));
}

if (addUpdateButton) {
  addUpdateButton.addEventListener("click", () => {
    if (!dashboardForm) {
      return;
    }
    const category = dashboardForm.updateCategory.value.trim();
    const title = dashboardForm.updateTitle.value.trim();
    const description = dashboardForm.updateDescription.value.trim();
    if (!category || !title || !description) {
      return;
    }
    dashboardData.updates.unshift({ category, title, description });
    dashboardForm.updateCategory.value = "";
    dashboardForm.updateTitle.value = "";
    dashboardForm.updateDescription.value = "";
    applyDashboardData(dashboardData);
    saveDashboardData(dashboardData);
  });
}

if (updateList) {
  updateList.addEventListener("click", (event) => {
    const target = event.target;
    if (target.matches("button[data-index]")) {
      const index = Number(target.dataset.index);
      dashboardData.updates.splice(index, 1);
      applyDashboardData(dashboardData);
      saveDashboardData(dashboardData);
    }
  });
}

if (dashboardForm) {
  dashboardForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(dashboardForm);
    editableFields.forEach((field) => {
      const key = field.dataset.editKey;
      const value = formData.get(key);
      if (typeof value === "string") {
        dashboardData.fields[key] = value.trim();
      }
    });
    saveDashboardData(dashboardData);
    applyDashboardData(dashboardData);
  });
}

const resetButton = document.querySelector("#reset-dashboard");
if (resetButton) {
  resetButton.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    const freshData = loadDashboardData();
    Object.assign(dashboardData, freshData);
    applyDashboardData(dashboardData);
  });
}
