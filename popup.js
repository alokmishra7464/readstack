const saveBtn = document.getElementById("saveBtn");
const pageList = document.getElementById("pageList");

const searchInput = document.getElementById("searchInput");
const unreadBtn = document.getElementById("unreadBtn");
const archiveBtn = document.getElementById("archiveBtn");

let showArchive = false;

// search
searchInput.addEventListener("input", renderPages);

unreadBtn.onclick = () => {
    showArchive = false;
    renderPages();
};

archiveBtn.onclick = () => {
    showArchive = true;
    renderPages();
};

// save
saveBtn.addEventListener("click", async () => {
    try {
        saveBtn.disabled = true;

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        const response = await chrome.runtime.sendMessage({
            type: "SAVE_PAGE",
            title: tab?.title,
            url: tab?.url
        });

        if (!response.success) {
            alert(response.message);
            return;
        }

        await renderPages();
    } catch (error) {
        console.error(error);
        alert("Unable to save page");
    } finally {
        saveBtn.disabled = false;
    }
});

// render page
async function renderPages() {
    const { pages = [] } = await chrome.storage.local.get("pages");

    const query = searchInput.value.toLowerCase();

    const filtered = pages.filter(page =>
        page.isRead === showArchive &&
        (
            page.title.toLowerCase().includes(query) ||
            page.url.toLowerCase().includes(query)
        )
    );

    pageList.replaceChildren();

    unreadBtn.classList.toggle("active", !showArchive);
    archiveBtn.classList.toggle("active", showArchive);

    unreadBtn.textContent = `Unread (${pages.filter(p => !p.isRead).length})`;

    archiveBtn.textContent = `Archive (${pages.filter(p => p.isRead).length})`;

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "No pages found";
        pageList.appendChild(empty);
    }

    filtered.forEach(page => {
        const div = document.createElement("div");
        const link = document.createElement("a");
        const deleteBtn = document.createElement("button");
        const readBtn = document.createElement("button");

        div.className = "page-card";
        deleteBtn.className = "delete-btn";

        const domain = document.createElement("small");
        domain.textContent = new URL(page.url).hostname;

        link.textContent = page.title;
        link.href = page.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        deleteBtn.textContent = "Delete";
        deleteBtn.onclick = () => deletePage(page.id);

        readBtn.textContent = page.isRead ? "Restore" : "Mark as read";
        readBtn.onclick = () => toggleRead(page.id);

        div.append(domain, link, readBtn, deleteBtn);
        pageList.appendChild(div);
    });
}

// delete page
async function deletePage(id) {
    await updatePage("DELETE_PAGE", id);
}

async function toggleRead(id) {
    await updatePage("TOGGLE_READ", id);
}

async function updatePage(type, id) {
    try {
        const response = await chrome.runtime.sendMessage({ type, id });

        if (!response.success) {
            alert(response.message);
            return;
        }

        await renderPages();
    } catch (error) {
        console.error(error);
        alert("Operation failed");
    }
}

renderPages();