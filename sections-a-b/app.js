import { learners as sampleLearners, attendanceRate } from "./data.js";
const AT_RISK = 70;
const lookupForm = document.querySelector("#lookup-form");
const idInput = document.querySelector("#id-input");
const lookupMessage = document.querySelector("#lookup-message");
const learnerList = document.querySelector("#learner-list");
const loadStatus = document.querySelector("#load-status");
const registerForm = document.querySelector("#register-form");

function render(items) {
  learnerList.replaceChildren();
  for (const learner of items) {
    const rate = attendanceRate(learner);
    const item = document.createElement("li");
    item.className = "learner-item";
    item.textContent = `${learner.name} · ${rate}% attendance${rate < AT_RISK ? " · At risk" : ""}`;
    learnerList.append(item);
  }
}
lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = Number(idInput.value);
  const learner = sampleLearners.find((item) => item.id === id);
  if (!learner) {
    lookupMessage.textContent = `No learner with ID ${id} found.`;
    learnerList.replaceChildren();
    return;
  }
  lookupMessage.textContent = "";
  render([learner]);
});
async function loadLearners(file) {
  loadStatus.textContent = "Loading learner data...";
  try {
    const response = await fetch(file);
    if (!response.ok) throw new Error(`Could not load ${file} (${response.status})`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Learner data must be an array.");
    if (!data.length) { loadStatus.textContent = "No learners yet."; return []; }
    loadStatus.textContent = `Loaded ${data.length} learners from JSON.`;
    return data;
  } catch (error) {
    loadStatus.textContent = `Something went wrong: ${error.message}`;
    return [];
  }
}
function validateLearner({ name, phone }) {
  const errors = {};
  if (!name.trim()) errors.name = "Enter a name.";
  if (!/^0\d{10}$/.test(phone)) errors.phone = "Phone must be 11 digits starting with 0.";
  return errors;
}
registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const values = { name: String(formData.get("name") || ""), phone: String(formData.get("phone") || "") };
  const errors = validateLearner(values);
  document.querySelector("#name-error").textContent = errors.name || "";
  document.querySelector("#phone-error").textContent = errors.phone || "";
  if (!Object.keys(errors).length) {
    loadStatus.textContent = `Validation passed for ${values.name.trim()}. This demo does not save records.`;
    registerForm.reset();
  }
});
render(sampleLearners);
loadLearners("./learners.json");