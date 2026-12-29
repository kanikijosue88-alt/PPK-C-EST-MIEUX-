// ======================================
// DESIGNPRO - STUDIO DE CREATION
// ======================================

const canvas = document.getElementById("designCanvas");
const ctx = canvas.getContext("2d");

const objects = [];
let selectedObject = null;
let background = "#ffffff";
let dragging = false;
let resizing = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

const imageInput = document.getElementById("imageInput");

// ======================================
// NAVIGATION
// ======================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");
const sidebar = document.getElementById("sidebar");

function openPage(pageId) {
  pages.forEach(page => page.classList.remove("active-page"));

  const target = document.getElementById(pageId);

  if (target) {
    target.classList.add("active-page");
  }

  navLinks.forEach(link => {
    link.classList.toggle("active", link.dataset.page === pageId);
  });

  const activeLink = document.querySelector(
    `.nav-link[data-page="${pageId}"]`
  );

  pageTitle.textContent = activeLink
    ? activeLink.textContent.trim()
    : "DESIGNPRO";

  sidebar.classList.remove("open");
}

navLinks.forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    openPage(link.dataset.page);
  });
});

document.querySelector("[data-open-studio]").addEventListener("click", () => {
  openPage("studio");
});

document.getElementById("menuToggle").addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

// ======================================
// DESSIN DU CANVAS
// ======================================

function getBounds(obj) {
  if (obj.type === "text") {
    ctx.save();
    ctx.font = `${obj.fontSize}px ${obj.font}`;
    const measured = ctx.measureText(obj.text || " ").width;
    ctx.restore();

    return {
      x: obj.x,
      y: obj.y,
      w: Math.max(obj.width || measured, measured),
      h: obj.height || obj.fontSize * 1.5
    };
  }

  return {
    x: obj.x,
    y: obj.y,
    w: obj.width,
    h: obj.height
  };
}

function drawObject(obj) {
  ctx.save();

  if (obj.type === "text") {
    ctx.fillStyle = obj.color;
    ctx.font = `${obj.fontSize}px ${obj.font}`;
    ctx.textBaseline = "top";
    ctx.fillText(obj.text, obj.x, obj.y);
  }

  if (obj.type === "rect") {
    ctx.fillStyle = obj.color;
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
  }

  if (obj.type === "circle") {
    ctx.fillStyle = obj.color;
    ctx.beginPath();
    ctx.ellipse(
      obj.x + obj.width / 2,
      obj.y + obj.height / 2,
      obj.width / 2,
      obj.height / 2,
      0, 0, Math.PI * 2
    );
    ctx.fill();
  }

  if (obj.type === "line") {
    ctx.strokeStyle = obj.color;
    ctx.lineWidth = obj.lineWidth || 5;
    ctx.beginPath();
    ctx.moveTo(obj.x, obj.y);
    ctx.lineTo(obj.x + obj.width, obj.y + obj.height);
    ctx.stroke();
  }

  if (obj.type === "image" && obj.image.complete) {
    ctx.drawImage(
      obj.image,
      obj.x,
      obj.y,
      obj.width,
      obj.height
    );
  }

  ctx.restore();
}

function drawSelection(obj) {
  const b = getBounds(obj);

  ctx.save();
  ctx.strokeStyle = "#7655e8";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.setLineDash([]);

  // Poignée de redimensionnement
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#7655e8";
  ctx.lineWidth = 2;
  ctx.fillRect(b.x + b.w - 5, b.y + b.h - 5, 10, 10);
  ctx.strokeRect(b.x + b.w - 5, b.y + b.h - 5, 10, 10);

  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  objects.forEach(drawObject);

  if (selectedObject) {
    drawSelection(selectedObject);
  }
}

// ======================================
// AJOUT DES ELEMENTS
// ======================================

function addObject(obj) {
  objects.push(obj);
  selectObject(obj);
  render();
}

document.getElementById("addText").addEventListener("click", () => {
  addObject({
    type: "text",
    text: "Votre texte ici",
    x: 80,
    y: 100,
    width: 300,
    height: 55,
    color: "#222222",
    fontSize: 36,
    font: "Arial"
  });
});

document.getElementById("addRect").addEventListener("click", () => {
  addObject({
    type: "rect",
    x: 100,
    y: 180,
    width: 180,
    height: 100,
    color: "#7655e8"
  });
});

document.getElementById("addCircle").addEventListener("click", () => {
  addObject({
    type: "circle",
    x: 150,
    y: 250,
    width: 120,
    height: 120,
    color: "#ffb347"
  });
});

document.getElementById("addLine").addEventListener("click", () => {
  addObject({
    type: "line",
    x: 100,
    y: 400,
    width: 220,
    height: 0,
    color: "#222222",
    lineWidth: 5
  });
});

document.getElementById("addImage").addEventListener("click", () => {
  imageInput.click();
});

// ======================================
// IMPORTATION DES PHOTOS
// ======================================

imageInput.addEventListener("change", event => {
  const file = event.target.files[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("Veuillez sélectionner une image.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const image = new Image();

    image.onload = () => {
      const maxWidth = 350;
      const maxHeight = 350;

      let width = image.width;
      let height = image.height;

      const ratio = Math.min(
        maxWidth / width,
        maxHeight / height,
        1
      );

      width *= ratio;
      height *= ratio;

      addObject({
        type: "image",
        image: image,
        x: 100,
        y: 100,
        width: width,
        height: height,
        color: "#ffffff"
      });
    };

    image.src = reader.result;
  };

  reader.readAsDataURL(file);

  // Permet de choisir à nouveau le même fichier
  imageInput.value = "";
});

// ======================================
// SELECTION DES ELEMENTS
// ======================================

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height
  };
}

function hitTest(obj, x, y) {
  const b = getBounds(obj);

  const left = Math.min(b.x, b.x + b.w);
  const top = Math.min(b.y, b.y + b.h);
  const width = Math.abs(b.w);
  const height = Math.abs(b.h);

  const padding = obj.type === "line" ? 10 : 0;

  return (
    x >= left - padding &&
    x <= left + width + padding &&
    y >= top - padding &&
    y <= top + height + padding
  );
}

function isResizeHandle(obj, x, y) {
  const b = getBounds(obj);

  return (
    x >= b.x + b.w - 12 &&
    x <= b.x + b.w + 12 &&
    y >= b.y + b.h - 12 &&
    y <= b.y + b.h + 12
  );
}

canvas.addEventListener("pointerdown", event => {
  const pos = getPointerPosition(event);

  if (selectedObject && isResizeHandle(selectedObject, pos.x, pos.y)) {
    resizing = true;
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  let found = null;

  // Recherche du dernier élément dessiné sous la souris
  for (let i = objects.length - 1; i >= 0; i--) {
    if (hitTest(objects[i], pos.x, pos.y)) {
      found = objects[i];
      break;
    }
  }

  if (found) {
    selectObject(found);
    dragging = true;

    dragOffsetX = pos.x - found.x;
    dragOffsetY = pos.y - found.y;

    canvas.setPointerCapture(event.pointerId);
  } else {
    selectObject(null);
  }

  render();
});

canvas.addEventListener("pointermove", event => {
  const pos = getPointerPosition(event);

  if (resizing && selectedObject) {
    const newWidth = Math.max(10, pos.x - selectedObject.x);
    const newHeight = Math.max(10, pos.y - selectedObject.y);

    selectedObject.width = newWidth;
    selectedObject.height = newHeight;

    updateProperties();
    render();
    return;
  }

  if (dragging && selectedObject) {
    selectedObject.x = pos.x - dragOffsetX;
    selectedObject.y = pos.y - dragOffsetY;

    render();
  }
});

function stopMoving() {
  dragging = false;
  resizing = false;
}

canvas.addEventListener("pointerup", stopMoving);
canvas.addEventListener("pointercancel", stopMoving);
canvas.addEventListener("lostpointercapture", stopMoving);

// ======================================
// PROPRIETES DE L'ELEMENT
// ======================================

const emptySelection = document.getElementById("emptySelection");
const properties = document.getElementById("properties");

const objectText = document.getElementById("objectText");
const objectColor = document.getElementById("objectColor");
const objectSize = document.getElementById("objectSize");
const objectFont = document.getElementById("objectFont");
const objectWidth = document.getElementById("objectWidth");
const objectHeight = document.getElementById("objectHeight");

function selectObject(obj) {
  selectedObject = obj;

  emptySelection.hidden = !!obj;
  properties.hidden = !obj;

  updateProperties();
  render();
}

function updateProperties() {
  if (!selectedObject) return;

  const obj = selectedObject;

  objectText.parentElement.hidden = obj.type !== "text";
  objectSize.parentElement.hidden = obj.type !== "text";
  objectFont.parentElement.hidden = obj.type !== "text";

  objectText.value = obj.type === "text" ? obj.text : "";
  objectColor.value = obj.color || "#222222";
  objectSize.value = obj.fontSize || 32;
  objectFont.value = obj.font || "Arial";
  objectWidth.value = Math.round(obj.width);
  objectHeight.value = Math.round(obj.height);
}

objectText.addEventListener("input", () => {
  if (!selectedObject || selectedObject.type !== "text") return;

  selectedObject.text = objectText.value;
  render();
});

objectColor.addEventListener("input", () => {
  if (!selectedObject) return;

  selectedObject.color = objectColor.value;
  render();
});

objectSize.addEventListener("input", () => {
  if (!selectedObject || selectedObject.type !== "text") return;

  selectedObject.fontSize = Math.max(1, Number(objectSize.value) || 1);
  selectedObject.height = selectedObject.fontSize * 1.5;
  render();
});

objectFont.addEventListener("change", () => {
  if (!selectedObject || selectedObject.type !== "text") return;

  selectedObject.font = objectFont.value;
  render();
});

objectWidth.addEventListener("change", () => {
  if (!selectedObject) return;

  selectedObject.width = Math.max(5, Number(objectWidth.value) || 5);
  render();
});

objectHeight.addEventListener("change", () => {
  if (!selectedObject) return;

  selectedObject.height = Math.max(5, Number(objectHeight.value) || 5);
  render();
});

// ======================================
// SUPPRESSION D'UN ELEMENT
// ======================================

document.getElementById("deleteObject").addEventListener("click", () => {
  if (!selectedObject) return;

  const index = objects.indexOf(selectedObject);

  if (index !== -1) {
    objects.splice(index, 1);
  }

  selectObject(null);
});

// ======================================
// COULEUR DE L'ARRIERE-PLAN
// ======================================

document.getElementById("backgroundColor").addEventListener("input", event => {
  background = event.target.value;
  render();
});

// ======================================
// FORMAT DE L'AFFICHE
// ======================================

document.getElementById("canvasFormat").addEventListener("change", event => {
  const format = event.target.value;

  const dimensions = {
    poster: [600, 800],
    square: [700, 700],
    landscape: [900, 600],
    story: [600, 1067]
  };

  const size = dimensions[format];

  canvas.width = size[0];
  canvas.height = size[1];

  selectObject(null);
  render();
});

// ======================================
// EXPORTATION EN PNG
// ======================================

document.getElementById("exportBtn").addEventListener("click", () => {
  // Dessiner sans les contours de sélection
  const previousSelection = selectedObject;
  selectedObject = null;
  render();

  try {
    const imageURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");

    link.href = imageURL;
    link.download = "mon-affiche-designpro.png";

    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    alert("Impossible d'exporter cette image. Vérifiez les photos importées.");
  }

  selectedObject = previousSelection;
  render();
});

// ======================================
// INITIALISATION
// ======================================

render();