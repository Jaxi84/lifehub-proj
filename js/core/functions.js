// Yhteisiä funktioita joita käytetään todo ja kauppa sivuilla
   
/* Globaalit muuttujat (jokaiselle listalle omat) */
const listStates = {};

function initList(listId) {
    if (!listStates[listId]) {
        listStates[listId] = {
            startX: 0,
            startY: 0,
            currentDiff: 0,
            swipingItem: null,
            gestureDirection: null
        };
    }
    return listStates[listId];
}

/* ITEM CREATION & ANIMATION */

function createRow(text, checked = false, listContainer, rowClass, deleteLabel = 'Poista') {
    const li = document.createElement("li");
    li.className = rowClass;
    li.draggable = true;

    if (checked) li.classList.add("checked");

    const span = document.createElement("span");
    span.textContent = text;

    //poistonappi
    const del = document.createElement("button");
    del.className = "delete-btn";
    del.textContent = "X";
    //lisätään ARIA-label, joka kertoo että ollaan poistamassa tehtävää
    del.setAttribute("aria-label", `Poista ${deleteLabel}: ${text}`);

    // Poistaminen X-napilla
    del.addEventListener("click", (e) => {
        e.stopPropagation();
        animateRemove(li);
        const state = listStates[listContainer.id];
        setTimeout(() => saveList(listContainer, rowClass, listStates[listContainer.id].storageKey), 300);
    });

    // Klikkaus -> merkitse valmiiksi
    li.addEventListener("click", (e) => {
        const state = listStates[listContainer.id];
        if (state.gestureDirection === 'horizontal') return;
        if (e.target !== del) {
            li.classList.toggle("checked");
            saveList(listContainer, rowClass, state.storageKey);
        }
    });

    // Drag start
    li.addEventListener("dragstart", (e) => {
        const state = listStates[listContainer.id];
        if (state.gestureDirection === 'horizontal') {
            e.preventDefault();
            return;
        }
        li.classList.add("dragging");
    });

    // Drag end
    li.addEventListener("dragend", () => {
        li.classList.remove("dragging");
        const state = listStates[listContainer.id];
        saveList(listContainer, rowClass, state.storageKey);
    });

    listContainer.appendChild(li);
    li.appendChild(span);
    li.appendChild(del);

    saveList(listContainer, rowClass, listStates[listContainer.id].storageKey);
}

// Poistoanimaatio
function animateRemove(item) {
    item.style.transition = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)";
    item.style.transform = "translateX(105%)";
    item.style.opacity = "0";

    setTimeout(() => {
        item.style.height = "0";
        item.style.margin = "0";
        item.style.padding = "0";
        item.style.border = "none";
        setTimeout(() => {
            item.remove();
        }, 300);
    }, 150);
}

/* DRAG & DROP */

function setupDragAndDrop(listContainer, rowClass) {
    listContainer.addEventListener("dragover", (e) => {
        e.preventDefault();

        const dragging = document.querySelector(".dragging");
        if (!dragging) return;

        const after = getDragAfterElement(listContainer, e.clientY, rowClass);
        if (after == null) listContainer.appendChild(dragging);
        else listContainer.insertBefore(dragging, after);

        const state = listStates[listContainer.id];
        saveList(listContainer, rowClass, state.storageKey);
    });
}

function getDragAfterElement(container, y, rowClass) {
    const items = [...container.querySelectorAll(`.${rowClass}:not(.dragging)`)];
    return items.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

/* SWIPE GESTURE */

function setupSwipeGesture(listContainer, rowClass) {
    const state = listStates[listContainer.id];

    listContainer.addEventListener("pointerdown", (e) => {
        const li = e.target.closest(`.${rowClass}`);
        if (!li || e.target.tagName === "BUTTON") return;

        state.swipingItem = li;
        state.startX = e.clientX;
        state.startY = e.clientY;
        state.currentDiff = 0;
        state.gestureDirection = null;

        li.setPointerCapture(e.pointerId);
        li.style.transition = "none";
    });

    listContainer.addEventListener("pointermove", (e) => {
        if (!state.swipingItem) return;

        const xDiff = e.clientX - state.startX;
        const yDiff = e.clientY - state.startY;

        if (!state.gestureDirection) {
            if (Math.abs(xDiff) > 5) {
                state.gestureDirection = 'horizontal';
                state.swipingItem.draggable = false;
                state.swipingItem.classList.add("swiping");
            } else if (Math.abs(yDiff) > 5) {
                state.gestureDirection = 'vertical';
            }
            return;
        }

        if (state.gestureDirection === 'horizontal') {
            if (e.cancelable) e.preventDefault();

            state.currentDiff = Math.max(0, xDiff);
            state.swipingItem.style.transform = `translateX(${state.currentDiff}px)`;
            state.swipingItem.style.opacity = 1 - (state.currentDiff / (window.innerWidth * 0.8));
        }
    });

    listContainer.addEventListener("pointerup", (e) => {
        if (!state.swipingItem) return;

        if (state.gestureDirection === 'horizontal') {
            state.swipingItem.classList.remove("swiping");

            const threshold = window.innerWidth * 0.2;

            if (state.currentDiff > threshold) {
                animateRemove(state.swipingItem);
            } else {
                state.swipingItem.style.transition = "transform 0.2s ease-out, opacity 0.2s ease-out";
                state.swipingItem.style.transform = "translateX(0)";
                state.swipingItem.style.opacity = "1";

                const item = state.swipingItem;
                setTimeout(() => {
                    if (item) {
                        item.draggable = true;
                        item.style.transition = "";
                    }
                }, 200);
            }
        }

        state.swipingItem.releasePointerCapture(e.pointerId);
        state.swipingItem = null;
        state.gestureDirection = null;

        saveList(listContainer, rowClass, state.storageKey);
    });

    listContainer.addEventListener("pointercancel", () => {
        if (!state.swipingItem) return;
        state.swipingItem.style.transform = "translateX(0)";
        state.swipingItem.style.opacity = "1";
        state.swipingItem.draggable = true;
        state.swipingItem = null;
        saveList(listContainer, rowClass, state.storageKey);
    });
}

/* LOCAL STORAGE */

function saveList(listContainer, rowClass, storageKey) {
    const items = [...listContainer.querySelectorAll(`.${rowClass}`)].map(li => ({
        text: li.querySelector("span").textContent,
        checked: li.classList.contains("checked")
    }));
    localStorage.setItem(storageKey, JSON.stringify(items));
}

function loadList(listContainer, rowClass, storageKey) {
    const data = JSON.parse(localStorage.getItem(storageKey) || "[]");
    data.forEach(item => createRow(item.text, item.checked, listContainer, rowClass));
}

/* INITIALIZATION */

function setupListFunc(listId, inputId, buttonId, rowClass, storageKey) {
    const state = initList(listId);
    state.storageKey = storageKey;

    const list = document.getElementById(listId);
    const input = document.getElementById(inputId);
    const addBtn = document.getElementById(buttonId);

    //Lisää uusi rivi
    addBtn.addEventListener("click", () => {
        const text = input.value.trim();
        if (text === "") return;
        createRow(text, false, list, rowClass);
        input.value = "";
    });

    // Hyväksy enter lisäämään
    input.addEventListener("keypress", (e) => {
        if (e.key === "Enter") addBtn.click();
    });

    // Setup drag & drop ja swipe
    setupDragAndDrop(list, rowClass);
    setupSwipeGesture(list, rowClass);

    // ladataan lista sivun avautuessa
    loadList(list, rowClass, storageKey);
}