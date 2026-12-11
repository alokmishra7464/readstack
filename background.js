let queue = Promise.resolve();

function enqueue(task) {
    const result = queue.then(task);
    queue = result.catch(() => {});
    return result;
}

// Storage operations

async function savePage(title, url) {
    if (!url || !/^https?:\/\//i.test(url)) {
        return {
            success: false,
            message: "Only web pages can be saved"
        };
    }

    title = title || url;

    const { pages = [] } = await chrome.storage.local.get("pages");

    if (pages.some(p => p.url === url)) {
        return { success: false, message: "Already saved" };
    }

    pages.push({
        id: crypto.randomUUID(),
        title,
        url,
        savedAt: Date.now(),
        isRead: false
    });

    await chrome.storage.local.set({ pages });

    return { success: true, message: "Page saved" };
}

async function deletePage(id) {
    const { pages = [] } = await chrome.storage.local.get("pages");

    await chrome.storage.local.set({
        pages: pages.filter(p => p.id !== id)
    });
}

async function toggleRead(id) {
    const { pages = [] } = await chrome.storage.local.get("pages");

    const page = pages.find(p => p.id === id);

    if (!page) return;

    page.isRead = !page.isRead;

    await chrome.storage.local.set({ pages });
}

// Badge

async function updateBadge() {
    const { pages = [] } = await chrome.storage.local.get("pages");

    const count = pages.filter(p => !p.isRead).length;

    await chrome.action.setBadgeText({
        text: count > 0 ? String(count) : ""
    });

    await chrome.action.setBadgeBackgroundColor({
        color: "#dc2626"
    });
}

// Extension initialization

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "savePage",
        title: "Save to ReadStack",
        contexts: ["page", "link"]
    });

    updateBadge();
});

chrome.runtime.onStartup.addListener(updateBadge);

// Context menu events

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (info.menuItemId !== "savePage") return;

    const url = info.linkUrl || info.pageUrl;
    const title = info.linkUrl || tab?.title || url;

    try {
        await enqueue(() => savePage(title, url));
    } catch (error) {
        console.error(error);
    }
});

// Message handling

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    const actions = {
        SAVE_PAGE: () => savePage(msg.title, msg.url),
        DELETE_PAGE: () => deletePage(msg.id),
        TOGGLE_READ: () => toggleRead(msg.id)
    };

    if (!Object.hasOwn(actions, msg.type)) return;

    enqueue(actions[msg.type])
        .then(result => sendResponse(result ?? { success: true }))
        .catch(() => sendResponse({
            success: false,
            message: "Operation failed"
        }));

    return true;
});

// Storage events

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.pages) {
        updateBadge();
    }
});