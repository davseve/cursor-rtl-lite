export const ASSET_VERSION = '0.6.2';
export const HTML_LINK_MARKER = 'cursor-rtl-lite.css';
export const CSS_FILENAME = 'cursor-rtl-lite.css';
export const JS_FILENAME = 'cursor-rtl-lite.js';
export const STATE_FILENAME = 'cursor-rtl-lite-state.txt';
export const HTML_COMMENT = 'Cursor RTL Lite';
export const JS_BOOT_MARKER = '/* cursor-rtl-lite-boot */';

const OLD_BTN_ID = 'cursor-rtl-lite-toggle-btn';
const TITLEBAR_BTN_ID = 'cursor-rtl-lite-titlebar-btn';

export const RTL_CSS = `/* cursor-rtl-lite */
#${TITLEBAR_BTN_ID} {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: 22px !important;
    height: 22px !important;
    flex: 0 0 auto !important;
    pointer-events: auto !important;
    z-index: 10005 !important;
    margin: 0 2px !important;
    padding: 0 !important;
    border: none !important;
    border-radius: 4px !important;
    background: transparent !important;
    color: inherit !important;
    cursor: pointer !important;
    opacity: 0.75 !important;
    font-size: 13px !important;
    line-height: 24px !important;
    -webkit-app-region: no-drag !important;
}

#${TITLEBAR_BTN_ID}:hover {
    opacity: 1 !important;
    background: var(--vscode-toolbar-hoverBackground, rgba(255,255,255,0.1)) !important;
}

#${TITLEBAR_BTN_ID}[data-on="true"] {
    opacity: 1 !important;
}

#cursor-rtl-lite-root {
    position: fixed !important;
    inset: 0 !important;
    pointer-events: none !important;
    z-index: 2147483646 !important;
}

#cursor-rtl-lite-action-item {
    display: inline-flex !important;
    align-items: center !important;
    -webkit-app-region: no-drag !important;
}

#${TITLEBAR_BTN_ID}.is-floating {
    position: fixed !important;
    top: 8px !important;
    right: 148px !important;
    bottom: auto !important;
    left: auto !important;
    z-index: 2147483647 !important;
    width: auto !important;
    min-width: 36px !important;
    height: 22px !important;
    padding: 0 8px !important;
    color: var(--vscode-titleBar-activeForeground, #cccccc) !important;
    background: var(--vscode-titleBar-activeBackground, #1e1e1e) !important;
    border: 1px solid var(--vscode-titleBar-border, rgba(255, 255, 255, 0.22)) !important;
    box-shadow: none !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    opacity: 0.9 !important;
    pointer-events: auto !important;
}

[dir="rtl"] {
    direction: rtl;
}

html.cursor-rtl-lite-on body {
    /* Diagnostic: slightly red tint if ON */
    /* background-color: rgba(255, 0, 0, 0.05) !important; */
}

html.cursor-rtl-lite-on :is(
    [data-message-role="human"],
    [data-message-role="ai"],
    [data-message-role="user"],
    [data-message-role="assistant"],
    [data-message-kind="human"],
    [data-message-kind="assistant"],
    .composer-rendered-message,
    .composer-human-message,
    .markdown-root,
    .ui-markdown,
    .chat-markdown-part,
    [class*="chat-markdown-part"],
    .aislash-editor-input,
    .aislash-editor-input-readonly,
    [data-lexical-editor="true"],
    .chat-markdown-part.rendered-markdown,
    .chat-message-content,
    .chat-bubble,
    .composer-message,
    .prose,
    .chat-message
),
html.cursor-rtl-lite-on :is(
    [data-message-role="human"],
    [data-message-role="ai"],
    [data-message-role="user"],
    [data-message-role="assistant"],
    .composer-rendered-message,
    .markdown-root,
    .aislash-editor-input,
    .aislash-editor-input-readonly,
    [data-lexical-editor="true"],
    .chat-markdown-part.rendered-markdown,
    .chat-message-content,
    .chat-bubble,
    .composer-message,
    .prose,
    .chat-message
) * {
    direction: rtl !important;
    text-align: start !important;
}

html.cursor-rtl-lite-on :is(
    [data-message-role="human"],
    [data-message-role="ai"],
    [data-message-role="user"],
    [data-message-role="assistant"],
    .composer-rendered-message,
    .markdown-root,
    .aislash-editor-input
) :is(
    pre,
    code,
    .ui-markdown__inline-code,
    .composer-code-block-container,
    .composer-message-codeblock,
    .monaco-editor,
    pre *,
    code *,
    .composer-message-codeblock *,
    .monaco-editor *
) {
    direction: ltr !important;
    unicode-bidi: isolate !important;
    text-align: left !important;
}
`;

export const RTL_JS = `${JS_BOOT_MARKER}
(function() {
    if (window.__cursorRtlLite) return;
    window.__cursorRtlLite = true;

    var MENU_ITEM_ID = 'cursor-rtl-lite-menu-item';
    var ROOT_ID = 'cursor-rtl-lite-root';
    var OLD_BTN_ID = '${OLD_BTN_ID}';
    var TITLEBAR_BTN_ID = '${TITLEBAR_BTN_ID}';
    var STORAGE_KEY = 'cursor-rtl-lite-active';
    var RTL_LITE_VERSION = '${ASSET_VERSION}';
    var STATE_URL = '../../../workbench/${STATE_FILENAME}';
    try {
        if (localStorage.getItem(STORAGE_KEY) !== 'false') {
            document.documentElement.classList.add('cursor-rtl-lite-on');
        }
    } catch (err) {}
    var TEXT_SELECTORS = [
        '.composer-rendered-message',
        '.composer-human-message',
        '.markdown-root',
        '.chat-markdown-part.rendered-markdown',
        '[class*="composer-rendered-message"]',
        '[data-message-kind="human"]',
        '[data-message-kind="assistant"]',
        '[data-agent-transcript-human-bubble]',
        '.ui-markdown',
        '[data-lexical-editor="true"]',
        '[data-message-role="human"]',
        '[data-message-role="ai"]',
        '[data-message-role="user"]',
        '[data-message-role="assistant"]',
        '.chat-markdown-part',
        '[class*="chat-markdown-part"]',
        '.aislash-editor-input',
        '.aislash-editor-input-readonly',
        '.chat-message-content',
        '.chat-bubble',
        '.composer-message',
        '.prose',
        '.chat-message'
    ];
    var lastFileState = null;

    function isOn() {
        return localStorage.getItem(STORAGE_KEY) !== 'false';
    }

    function wrapChatText(on) {
        var nodes = collectDeep(TEXT_SELECTORS.join(','));
        for (var i = 0; i < nodes.length; i++) {
            if (on) {
                nodes[i].setAttribute('dir', 'rtl');
                nodes[i].style.direction = 'rtl';
            } else {
                nodes[i].removeAttribute('dir');
                nodes[i].style.direction = '';
            }
        }
        var btn = document.getElementById(TITLEBAR_BTN_ID);
        if (btn) btn.setAttribute('data-on', on ? 'true' : 'false');
    }

    function applyOn(on) {
        localStorage.setItem(STORAGE_KEY, on ? 'true' : 'false');
        document.documentElement.classList.toggle('cursor-rtl-lite-on', on);
        wrapChatText(on);
    }

    function toggle() {
        applyOn(!isOn());
    }

    function isLayoutMenuText(text) {
        return /Toggle (Panel|Agents|Pane)/i.test(text)
            || /Agents Window/i.test(text)
            || /Centered Layout/i.test(text)
            || /Toggle Primary Side Bar/i.test(text)
            || /Chat RTL/i.test(text);
    }

    function collectDeep(selector) {
        var out = [];
        function walk(root) {
            if (!root || !root.querySelectorAll) return;
            var found = root.querySelectorAll(selector);
            for (var i = 0; i < found.length; i++) out.push(found[i]);
            var all = root.querySelectorAll('*');
            for (var j = 0; j < all.length; j++) {
                if (all[j].shadowRoot) walk(all[j].shadowRoot);
            }
        }
        walk(document);
        return out;
    }

    function injectMenuItem(menu) {
        if (menu.querySelector('#' + MENU_ITEM_ID)) return;
        if (menu.id === MENU_ITEM_ID) return;
        var text = menu.textContent || '';
        if (!isLayoutMenuText(text)) return;

        var sample = menu.querySelector('[role="menuitem"], [role="menuitemcheckbox"], [data-slot="dropdown-menu-item"], a.action-menu-item');
        var item = document.createElement(sample ? sample.tagName : 'div');
        item.id = MENU_ITEM_ID;
        item.className = sample ? sample.className : '';
        item.setAttribute('role', 'menuitemcheckbox');
        item.setAttribute('aria-checked', isOn() ? 'true' : 'false');
        item.textContent = 'Chat RTL';
        item.style.cursor = 'pointer';
        item.addEventListener('mousedown', function(e) {
            e.preventDefault();
            e.stopPropagation();
        });
        item.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggle();
        });

        var before = null;
        var kids = menu.children;
        for (var i = 0; i < kids.length; i++) {
            if (isLayoutMenuText(kids[i].textContent || '')) {
                before = kids[i];
                break;
            }
        }
        var list = menu.querySelector('.actions-container') || menu;
        list.insertBefore(item, before || list.firstChild);
    }

    function scanMenus() {
        var menus = collectDeep('[role="menu"], [role="listbox"], .monaco-menu, .monaco-menu-container, [data-radix-menu-content], [data-slot="dropdown-menu-content"]');
        for (var i = 0; i < menus.length; i++) injectMenuItem(menus[i]);
    }

    function getRoot() {
        var root = document.getElementById(ROOT_ID);
        if (root) return root;
        root = document.createElement('div');
        root.id = ROOT_ID;
        document.documentElement.appendChild(root);
        return root;
    }

    function ensureButton() {
        var existing = document.getElementById(TITLEBAR_BTN_ID);
        if (existing) return existing;
        existing = document.createElement('button');
        existing.id = TITLEBAR_BTN_ID;
        existing.type = 'button';
        existing.textContent = 'RTL';
        existing.title = 'Chat RTL';
        existing.setAttribute('aria-label', 'Chat RTL');
        existing.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggle();
        });
        return existing;
    }

    function isUsableAnchor(el) {
        if (!el || !el.getClientRects) return false;
        var rect = el.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) return false;
        var style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && style.pointerEvents !== 'none';
    }

    function findAgentsWindowAnchor() {
        var clickables = document.querySelectorAll('button, a, [role="button"]');
        for (var i = 0; i < clickables.length; i++) {
            var label = (clickables[i].getAttribute('aria-label') || clickables[i].title || '').trim();
            if (/agents window/i.test(label) && isUsableAnchor(clickables[i])) return clickables[i];
        }

        var selectors = [
            '.part.titlebar .titlebar-right .action-toolbar-container .action-item',
            '.part.titlebar .titlebar-right .action-toolbar-container',
            '.agent-sidebar-toggle-unified-button',
            '.titlebar-agents-icon',
            '.part.titlebar .titlebar-right'
        ];
        for (var s = 0; s < selectors.length; s++) {
            var found = document.querySelectorAll(selectors[s]);
            for (var j = found.length - 1; j >= 0; j--) {
                if (isUsableAnchor(found[j])) return found[j];
            }
        }
        return null;
    }

    function mountNearAnchor(anchor, btn) {
        var toolbar = anchor.closest('.actions-container, .action-toolbar-container, .titlebar-right');
        if (!toolbar) return false;

        btn.classList.remove('is-floating');
        var item = btn.closest('#cursor-rtl-lite-action-item, li.action-item');
        if (!item) {
            item = document.createElement('li');
            item.className = 'action-item';
            item.id = 'cursor-rtl-lite-action-item';
            if (btn.parentNode) btn.parentNode.removeChild(btn);
            item.appendChild(btn);
        }

        if (anchor.classList && (anchor.classList.contains('action-toolbar-container') || anchor.classList.contains('actions-container'))) {
            if (item.parentNode === anchor && anchor.firstChild === item) return true;
            anchor.insertBefore(item, anchor.firstChild);
            return true;
        }

        var host = anchor.closest('li.action-item') || anchor;
        if (item.parentNode === toolbar && item.nextSibling === host) return true;
        toolbar.insertBefore(item, host);
        return true;
    }

    function placeTitlebarButton() {
        var existing = ensureButton();
        existing.setAttribute('data-on', isOn() ? 'true' : 'false');
        var anchor = findAgentsWindowAnchor();
        if (anchor && mountNearAnchor(anchor, existing)) return;

        existing.classList.add('is-floating');
        var root = getRoot();
        if (existing.parentNode !== root) root.appendChild(existing);
    }

    function whenWorkbenchReady(cb) {
        if (document.querySelector('.monaco-workbench')) {
            cb();
            return;
        }
        var tries = 0;
        var timer = setInterval(function() {
            tries += 1;
            if (document.querySelector('.monaco-workbench') || tries > 300) {
                clearInterval(timer);
                cb();
            }
        }, 100);
    }

    function removeOldButton() {
        var old = document.getElementById(OLD_BTN_ID);
        if (!old) return;
        var item = old.closest('li.action-item') || old;
        if (item.parentNode) item.parentNode.removeChild(item);
    }

    function pollStateFile() {
        fetch(STATE_URL + '?t=' + Date.now(), { cache: 'no-store' })
            .then(function(res) {
                if (!res.ok) return null;
                return res.text();
            })
            .then(function(text) {
                if (text == null) return;
                var on = text.trim() === 'true';
                if (lastFileState === on) return;
                lastFileState = on;
                applyOn(on);
            })
            .catch(function() {});
    }

    var started = false;

    function start() {
        if (started) return;
        whenWorkbenchReady(function() {
            if (started) return;
            started = true;
            removeOldButton();
            placeTitlebarButton();
            applyOn(isOn());
            scanMenus();
            pollStateFile();
            var observer = new MutationObserver(function() {
                removeOldButton();
                placeTitlebarButton();
                scanMenus();
                if (isOn()) wrapChatText(true);
            });
            observer.observe(document.documentElement, { childList: true, subtree: true });
            setInterval(pollStateFile, 400);
            setInterval(placeTitlebarButton, 1000);
            document.addEventListener('keydown', function(event) {
                if (event.repeat || event.code !== 'KeyR') return;
                if (!(event.metaKey || event.ctrlKey) || !event.altKey || event.shiftKey) return;
                event.preventDefault();
                toggle();
            }, true);
        });
    }

    if (document.readyState !== 'loading') {
        start();
    } else {
        document.addEventListener('DOMContentLoaded', start);
    }
    window.addEventListener('load', start);
})();
`;
