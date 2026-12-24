const packageList = document.querySelector("#package-list");
const notice = document.querySelector("#notice");
const form = document.querySelector("#draft-form");
const newButton = document.querySelector("#new-package-button");
const cancelButton = document.querySelector("#cancel-draft");

function setNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.classList.remove("hidden");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderPackages(packages) {
  packageList.replaceChildren();
  document.querySelector("#total-count").textContent = String(packages.length);
  document.querySelector("#pending-count").textContent = String(packages.filter(p => p.status === "draft").length);
  document.querySelector("#approved-count").textContent = String(packages.filter(p => p.status === "approved").length);

  if (!packages.length) {
    setNotice("No content packages yet. Create a draft to start your first episode.");
    return;
  }

  notice.classList.add("hidden");
  for (const item of packages) {
    const card = element("article", "package");
    const details = element("div");
    details.append(element("h3", "", item.title));
    details.append(element("p", "", item.topic));
    const meta = element("div", "package-meta");
    meta.append(element("span", `status ${item.status}`, item.status));
    if (item.status === "draft") {
      const approve = element("button", "button button-primary approve-button", "Approve");
      approve.type = "button";
      approve.addEventListener("click", async () => {
        approve.disabled = true;
        try {
          await api(`/api/packages/${encodeURIComponent(item.id)}/approve`, { method: "POST" });
          await loadPackages();
        } catch (error) {
          setNotice(error.message, true);
          approve.disabled = false;
        }
      });
      meta.append(approve);
    }
    card.append(details, meta);
    packageList.append(card);
  }
}

async function loadPackages() {
  try {
    const data = await api("/api/packages");
    renderPackages(data.packages || []);
  } catch (error) {
    setNotice(`Unable to load packages: ${error.message}`, true);
  }
}

newButton.addEventListener("click", () => {
  form.classList.remove("hidden");
  form.elements.title.focus();
});
cancelButton.addEventListener("click", () => {
  form.reset();
  form.classList.add("hidden");
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  const values = new FormData(form);
  try {
    await api("/api/packages", {
      method: "POST",
      body: JSON.stringify({
        title: values.get("title"),
        topic: values.get("topic"),
      }),
    });
    form.reset();
    form.classList.add("hidden");
    await loadPackages();
  } catch (error) {
    setNotice(error.message, true);
  } finally {
    submit.disabled = false;
  }
});

api("/api/health")
  .then(() => { document.querySelector("#service-status").textContent = "API connected"; })
  .catch(() => { document.querySelector("#service-status").textContent = "API unavailable"; });
loadPackages();
