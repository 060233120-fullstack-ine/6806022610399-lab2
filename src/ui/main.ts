
// หน้าจอ: DOM และ event (CP5–CP6)
import type { Equipment } from "../types";
import {
  loadItems,
  saveItems,
} from "../data/store";

import {
  listAvailable,
  addItem,
  borrowItem,
  returnItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const input = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement))
  throw new Error("ไม่พบ equipment-list");

if (!(summary instanceof HTMLParagraphElement))
  throw new Error("ไม่พบ summary");

if (!(message instanceof HTMLParagraphElement))
  throw new Error("ไม่พบ message");

if (!(form instanceof HTMLFormElement))
  throw new Error("ไม่พบ add-form");

if (!(input instanceof HTMLInputElement))
  throw new Error("ไม่พบ new-name");

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (
  text: string,
  kind: "error" | "info" = "error"
): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  list.replaceChildren();

  current.forEach((item) => {
    const li = document.createElement("li");

    const span = document.createElement("span");

    if (item.status === "available") {
      span.textContent = `${item.name} · ว่าง`;
    } else {
      span.textContent = `${item.name} · ${item.borrowedBy ?? ""}ยืม`;
    }

    const actionButton = document.createElement("button");

    actionButton.textContent =
      item.status === "available" ? "ยืม" : "คืน";

    actionButton.dataset.id = String(item.id);

    actionButton.dataset.action =
      item.status === "available" ? "borrow" : "return";

    const deleteButton = document.createElement("button");

    deleteButton.textContent = "ลบ";
    deleteButton.dataset.id = String(item.id);
    deleteButton.dataset.action = "remove";

    li.append(span, actionButton, deleteButton);

    list.append(li);
  });

  const available = listAvailable(current).length;

  summary.textContent =
    `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${available}`;
};

// ---------- CP6 เพิ่มอุปกรณ์ ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    items = addItem(items, input.value);

    saveItems(items);
    render(items);

    input.value = "";
    showMessage("");
  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- CP6 ยืม คืน ลบ ----------
list.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) return;

  const id = Number(target.dataset.id);
  const action = target.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");

  } catch (err) {
    showMessage(
      err instanceof Error ? err.message : "เกิดข้อผิดพลาด"
    );
  }
});

// ---------- เริ่มต้น ----------
render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
