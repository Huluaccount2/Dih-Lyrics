/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./leaderboardStatuses.css";

import { ChatBarButton, ChatBarButtonFactory } from "@api/ChatButtons";
import { NavContextMenuPatchCallback } from "@api/ContextMenu";
import { addMessagePreSendListener, MessageSendListener, removeMessagePreSendListener } from "@api/MessageEvents";
import { isPluginEnabled } from "@api/PluginManager";
import ErrorBoundary from "@components/ErrorBoundary";
import alwaysExpandProfiles from "@equicordplugins/alwaysExpandProfiles";
import { Devs } from "@utils/constants";
import { fetchUserProfile, getCurrentChannel } from "@utils/discord";
import definePlugin, { IconComponent, PluginNative } from "@utils/types";
import { User } from "@vencord/discord-types";
import { findComponentByCodeLazy } from "@webpack";
import { ComponentDispatch, ContextMenuApi, DraftStore, DraftType, Menu, useEffect, useState, UserStore } from "@webpack/common";
import moddishFontBase64 from "file://./moddish-Regular.ttf?base64";

import { AccountPanelFullStatus, LeaderboardRichPresenceStatus } from "./leaderboardStatuses";
import { settings } from "./settings";

const Native = VencordNative.pluginHelpers.AccountPanelServerProfile as PluginNative<typeof import("./native")>;

interface UserProfileProps {
    popoutProps: Record<string, any>;
    currentUser: User;
    originalRenderPopout: () => React.ReactNode;
}

const UserProfile = findComponentByCodeLazy(".POPOUT,user");

let openAlternatePopout = false;
let accountPanelRef: React.RefObject<HTMLDivElement | null> = { current: null };

const CLIENT_FONT_MARKER = "\u2063\u2062\u2063";
const CLIENT_FONT_CLASS = "vc-dihlyrics-moddish-client";
const CLIENT_FONT_FAMILY = "DihLyrics Moddish";

let clientFontObserver: MutationObserver | null = null;
let moddishFontFace: FontFace | null = null;
let reflectedFontTimer: ReturnType<typeof setInterval> | null = null;
let reflectedFontRequestRunning = false;
let reflectedFontStyle = "";
let reflectedFontStyleElement: HTMLStyleElement | null = null;

function syncClientFontElement(element: HTMLElement) {
    const text = element.textContent ?? "";
    const safelyScoped = element !== document.body
        && element !== document.documentElement
        && text.length <= 400
        && element.childElementCount <= 8;
    element.classList.toggle(CLIENT_FONT_CLASS, safelyScoped && text.includes(CLIENT_FONT_MARKER));
}

function reflectedFontCss(style: string): string {
    const declarations: string[] = [];
    const bold = ["bold", "bold_italic", "sans_bold", "sans_bold_italic", "fraktur_bold", "script_bold"].includes(style);
    const italic = ["italic", "bold_italic", "sans_italic", "sans_bold_italic"].includes(style);

    let family = "";
    if (style === "moddish" || style === "moddish_client") family = `"${CLIENT_FONT_FAMILY}", var(--font-primary)`;
    else if (["sans", "sans_bold", "sans_italic", "sans_bold_italic"].includes(style)) family = `"gg sans", "Noto Sans", sans-serif`;
    else if (style === "monospace" || style === "fullwidth") family = "var(--font-code), monospace";
    else if (style === "script" || style === "script_bold") family = `"Segoe Script", "Comic Sans MS", cursive`;
    else if (style === "fraktur" || style === "fraktur_bold") family = `"Old English Text MT", "UnifrakturCook", fantasy`;
    else if (style === "double_struck") family = `Georgia, "Times New Roman", serif`;
    else if (["circled", "parenthesized", "squared"].includes(style)) family = `"Segoe UI Symbol", "Arial Unicode MS", sans-serif`;

    if (family) declarations.push(`font-family: ${family} !important;`);
    if (bold) declarations.push("font-weight: 700 !important;");
    if (italic) declarations.push("font-style: italic !important;");
    if (style === "small_caps") declarations.push("font-variant-caps: all-small-caps !important;");
    if (style === "underline") declarations.push("text-decoration: underline !important;");
    if (style === "strikethrough") declarations.push("text-decoration: line-through !important;");

    if (!declarations.length) return "";
    return `#app-mount, #app-mount * { ${declarations.join(" ")} }`;
}

function applyReflectedFont(style: string) {
    const nextStyle = settings.store.reflectDihLyricsFont ? style : "none";
    if (nextStyle === reflectedFontStyle) return;
    reflectedFontStyle = nextStyle;

    const css = nextStyle === "none" ? "" : reflectedFontCss(nextStyle);
    if (!css) {
        reflectedFontStyleElement?.remove();
        reflectedFontStyleElement = null;
        return;
    }

    reflectedFontStyleElement ??= document.head.appendChild(document.createElement("style"));
    reflectedFontStyleElement.id = "vc-dihlyrics-reflected-font";
    reflectedFontStyleElement.textContent = css;
}

async function refreshReflectedFont() {
    if (!settings.store.reflectDihLyricsFont) {
        applyReflectedFont("none");
        return;
    }
    if (reflectedFontRequestRunning) return;

    reflectedFontRequestRunning = true;
    try {
        const state = await Native.getDihLyricsFontState();
        applyReflectedFont(state.fontStyle || "none");
    } catch {
        applyReflectedFont("none");
    } finally {
        reflectedFontRequestRunning = false;
    }
}

function startReflectedFont() {
    void refreshReflectedFont();
    reflectedFontTimer = setInterval(refreshReflectedFont, 400);
}

function stopReflectedFont() {
    if (reflectedFontTimer) clearInterval(reflectedFontTimer);
    reflectedFontTimer = null;
    applyReflectedFont("none");
}

function scanClientFontMarkers(root: Node) {
    if (root.nodeType === Node.TEXT_NODE) {
        if (root.parentElement) syncClientFontElement(root.parentElement);
        return;
    }

    if (!(root instanceof HTMLElement)) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let textNode: Node | null;
    while ((textNode = walker.nextNode())) {
        if (textNode.parentElement) syncClientFontElement(textNode.parentElement);
    }
}

function startClientFontRenderer() {
    if (!moddishFontFace) {
        moddishFontFace = new FontFace(CLIENT_FONT_FAMILY, `url(data:font/ttf;base64,${moddishFontBase64}) format("truetype")`);
        document.fonts.add(moddishFontFace);
        void moddishFontFace.load();
    }

    const root = document.body ?? document.documentElement;
    scanClientFontMarkers(root);

    clientFontObserver = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (mutation.type === "characterData") {
                scanClientFontMarkers(mutation.target);
                continue;
            }

            if (mutation.target instanceof HTMLElement) syncClientFontElement(mutation.target);
            for (const node of mutation.addedNodes) scanClientFontMarkers(node);
        }
    });
    clientFontObserver.observe(root, { childList: true, subtree: true, characterData: true });
}

function stopClientFontRenderer() {
    clientFontObserver?.disconnect();
    clientFontObserver = null;
    document.querySelectorAll(`.${CLIENT_FONT_CLASS}`).forEach(element => element.classList.remove(CLIENT_FONT_CLASS));

    if (moddishFontFace) {
        document.fonts.delete(moddishFontFace);
        moddishFontFace = null;
    }
}

type ComposerCaseMode = "normal" | "lower" | "upper";

let composerCaseMode: ComposerCaseMode = "normal";

const composerCaseModes: ComposerCaseMode[] = ["normal", "lower", "upper"];
const composerCaseModeLabels: Record<ComposerCaseMode, string> = {
    normal: "N",
    lower: "L",
    upper: "U"
};

function ComposerCaseIcon({ mode = "N", height = 20, width = 20, className }: {
    mode?: string;
    height?: number | string;
    width?: number | string;
    className?: string;
}) {
    return (
        <svg width={width} height={height} viewBox="0 0 24 24" className={className} aria-hidden="true">
            <text x="12" y="17" textAnchor="middle" fontSize="16" fontWeight="700" fill="currentColor">
                {mode}
            </text>
        </svg>
    );
}

const ComposerCaseSettingsIcon: IconComponent = props => <ComposerCaseIcon {...props} />;

const ComposerCaseButton: ChatBarButtonFactory = ({ isMainChat }) => {
    const [mode, setMode] = useState<ComposerCaseMode>(composerCaseMode);

    if (!isMainChat) return null;

    const nextMode = composerCaseModes[(composerCaseModes.indexOf(mode) + 1) % composerCaseModes.length];
    const modeName = mode === "normal" ? "Normal" : mode === "lower" ? "Lowercase" : "Uppercase";
    const nextModeName = nextMode === "normal" ? "normal" : nextMode === "lower" ? "lowercase" : "uppercase";

    return (
        <ChatBarButton
            tooltip={`Case mode: ${modeName} (click for ${nextModeName})`}
            onClick={() => {
                composerCaseMode = nextMode;
                setMode(nextMode);
                applyComposerCaseModeToDraft(nextMode);
            }}
        >
            <ComposerCaseIcon mode={composerCaseModeLabels[mode]} />
        </ChatBarButton>
    );
};

function replaceComposerText(text: string) {
    ComponentDispatch.dispatchToLastSubscribed("CLEAR_TEXT");
    setTimeout(() => {
        ComponentDispatch.dispatchToLastSubscribed("INSERT_TEXT", {
            rawText: text,
            plainText: text
        });
    }, 0);
}

function applyComposerCaseModeToDraft(mode: ComposerCaseMode) {
    if (mode === "normal") return;

    const channelId = getCurrentChannel()?.id;
    const draft = channelId ? DraftStore.getDraft(channelId, DraftType.ChannelMessage) : "";

    if (!draft) return;
    replaceComposerText(mode === "lower" ? draft.toLocaleLowerCase() : draft.toLocaleUpperCase());
}

function handleComposerCasePaste(event: ClipboardEvent) {
    if (composerCaseMode === "normal" || event.clipboardData?.files.length) return;

    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.closest('[data-slate-editor="true"]')) return;

    const pastedText = event.clipboardData?.getData("text/plain");
    if (!pastedText) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const transformed = composerCaseMode === "lower"
        ? pastedText.toLocaleLowerCase()
        : pastedText.toLocaleUpperCase();

    ComponentDispatch.dispatchToLastSubscribed("INSERT_TEXT", {
        rawText: transformed,
        plainText: transformed
    });
}

function handleComposerCaseBeforeInput(event: InputEvent) {
    if (composerCaseMode === "normal" || event.inputType !== "insertText" || event.data == null) return;

    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.closest('[data-slate-editor="true"]')) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const transformed = composerCaseMode === "lower"
        ? event.data.toLocaleLowerCase()
        : event.data.toLocaleUpperCase();

    ComponentDispatch.dispatchToLastSubscribed("INSERT_TEXT", {
        rawText: transformed,
        plainText: transformed
    });
}

function changeComposerCase(selectedText: string, draft: string, transform: (text: string) => string) {
    if (selectedText) {
        const text = transform(selectedText);
        ComponentDispatch.dispatchToLastSubscribed("INSERT_TEXT", {
            rawText: text,
            plainText: text
        });
        return;
    }

    if (draft) replaceComposerText(transform(draft));
}

const ComposerCaseContextMenu: NavContextMenuPatchCallback = children => {
    const channelId = getCurrentChannel()?.id;
    const selectedText = document.getSelection()?.toString() ?? "";
    const draft = channelId ? DraftStore.getDraft(channelId, DraftType.ChannelMessage) : "";
    const disabled = !selectedText && !draft;

    children.push(
        <Menu.MenuGroup id="vc-composer-case-group">
            <Menu.MenuItem
                id="vc-composer-make-uppercase"
                label="Make UPPERCASE"
                disabled={disabled}
                action={() => changeComposerCase(selectedText, draft, text => text.toLocaleUpperCase())}
            />
            <Menu.MenuItem
                id="vc-composer-make-lowercase"
                label="Make lowercase"
                disabled={disabled}
                action={() => changeComposerCase(selectedText, draft, text => text.toLocaleLowerCase())}
            />
        </Menu.MenuGroup>
    );
};

function applyComposerCaseMode(content: string, mode: ComposerCaseMode) {
    const shortcut = content.match(/\s+\/([lu])\s*$/i);
    if (shortcut?.index != null) {
        const message = content.slice(0, shortcut.index).trimEnd();
        if (!message) return content;

        return shortcut[1].toLowerCase() === "u"
            ? message.toLocaleUpperCase()
            : message.toLocaleLowerCase();
    }

    if (mode === "lower") return content.toLocaleLowerCase();
    if (mode === "upper") return content.toLocaleUpperCase();
    return content;
}

const handleComposerCaseSend: MessageSendListener = (_, message) => {
    message.content = applyComposerCaseMode(message.content, composerCaseMode);
};

const AccountPanelContextMenu = ErrorBoundary.wrap(() => {
    const { prioritizeServerProfile } = settings.use(["prioritizeServerProfile"]);

    return (
        <Menu.Menu
            navId="vc-ap-server-profile"
            onClose={ContextMenuApi.closeContextMenu}
        >
            <Menu.MenuItem
                id="vc-ap-view-alternate-popout"
                label={prioritizeServerProfile ? "View Account Profile" : "View Server Profile"}
                disabled={getCurrentChannel()?.getGuildId() == null}
                action={async e => {
                    if (isPluginEnabled(alwaysExpandProfiles.name)) {
                        const user = await fetchUserProfile(UserStore.getCurrentUser().id, {
                            guild_id: getCurrentChannel()?.getGuildId()
                        }, false);
                        return alwaysExpandProfiles.openUserModal(user!.userId);
                    }
                    openAlternatePopout = true;
                    accountPanelRef.current?.click();
                }}
            />
            <Menu.MenuCheckboxItem
                id="vc-ap-prioritize-server-profile"
                label="Prioritize Server Profile"
                checked={prioritizeServerProfile}
                action={() => settings.store.prioritizeServerProfile = !prioritizeServerProfile}
            />
        </Menu.Menu>
    );
}, { noop: true });

export default definePlugin({
    name: "AccountPanelServerProfile",
    description: "Right click your account panel in the bottom left to view your profile in the current server",
    tags: ["Appearance", "Servers"],
    authors: [Devs.Nuckyz, Devs.relitrix],
    dependencies: ["MemberListDecoratorsAPI", "MessageEventsAPI", "ChatInputButtonAPI"],
    settings,

    start() {
        addMessagePreSendListener(handleComposerCaseSend);
        document.addEventListener("beforeinput", handleComposerCaseBeforeInput, true);
        document.addEventListener("paste", handleComposerCasePaste, true);
        startClientFontRenderer();
        startReflectedFont();
    },

    stop() {
        removeMessagePreSendListener(handleComposerCaseSend);
        document.removeEventListener("beforeinput", handleComposerCaseBeforeInput, true);
        document.removeEventListener("paste", handleComposerCasePaste, true);
        stopClientFontRenderer();
        stopReflectedFont();
    },

    contextMenus: {
        "textarea-context": ComposerCaseContextMenu
    },

    chatBarButton: {
        icon: ComposerCaseSettingsIcon,
        render: ComposerCaseButton
    },

    renderMemberListDecorator({ user }) {
        return user == null ? null : <LeaderboardRichPresenceStatus userId={user.id} />;
    },

    patches: [
        {
            find: "handleOpenSettingsContextMenu=",
            group: true,
            replacement: [
                {
                    match: /(\.AVATAR,children:.+?renderPopout:\((\i),\i\)=>)\{(.+?)\}(?=,position)(?<=currentUser:(\i).+?)/,
                    replace: (_, rest, popoutProps, originalPopout, currentUser) => `${rest}$self.UserProfile({popoutProps:${popoutProps},currentUser:${currentUser},originalRenderPopout:()=>{${originalPopout}}})`
                },
                {
                    match: /\.AVATAR,children:.+?onRequestClose:\(\)=>\{/,
                    replace: "$&$self.onPopoutClose();"
                },
                {
                    match: /ref:(\i),style:\i(?=.{0,250}#{intl::USER_PROFILE_ACCOUNT_POPOUT_BUTTON_A11Y_LABEL})/,
                    replace: "$&,onContextMenu:($self.grabRef($1),$self.openAccountPanelContextMenu)"
                },
                {
                    match: /(\(0,(\i)\.jsx\)\(\i\.\i,{children:this\.renderStatus\(\)}\))/,
                    replace: "(0,$2.jsx)($self.AccountPanelFullStatus,{fallback:$1})"
                }
            ]
        }
    ],

    get accountPanelRef() {
        return accountPanelRef;
    },

    grabRef(ref: React.RefObject<HTMLDivElement>) {
        accountPanelRef = ref;
        return ref;
    },

    openAccountPanelContextMenu(event: React.UIEvent) {
        ContextMenuApi.openContextMenu(event, AccountPanelContextMenu);
    },

    onPopoutClose() {
        openAlternatePopout = false;
    },

    UserProfile: ErrorBoundary.wrap(({ popoutProps, currentUser, originalRenderPopout }: UserProfileProps) => {
        if (
            (settings.store.prioritizeServerProfile && openAlternatePopout) ||
            (!settings.store.prioritizeServerProfile && !openAlternatePopout)
        ) {
            return originalRenderPopout();
        }

        const currentChannel = getCurrentChannel();
        if (currentChannel?.getGuildId() == null || !UserProfile.$$vencordGetWrappedComponent()) {
            return originalRenderPopout();
        }

        if (isPluginEnabled(alwaysExpandProfiles.name)) {
            return <ServerProfileLauncher popoutProps={popoutProps} userId={currentUser.id} guildId={currentChannel.getGuildId()!} />;
        }

        return (
            <UserProfile
                {...popoutProps}
                user={currentUser}
                currentUser={currentUser}
                guildId={currentChannel.getGuildId()}
                channelId={currentChannel.id}
            />
        );
    }, { noop: true }),

    AccountPanelFullStatus
});

function ServerProfileLauncher({ popoutProps, userId, guildId }: { popoutProps: Record<string, any>; userId: string; guildId: string; }) {
    useEffect(() => {
        popoutProps.closePopout?.();
        popoutProps.onRequestClose?.();
        fetchUserProfile(userId, { guild_id: guildId }, false).then(user => {
            if (user) alwaysExpandProfiles.openUserModal(user.userId);
        });
    }, []);
    return null;
}
