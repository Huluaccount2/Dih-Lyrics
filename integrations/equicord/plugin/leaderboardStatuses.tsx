/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { Activity } from "@vencord/discord-types";
import { PresenceStore, ReactDOM, useLayoutEffect, useRef, UserStore, useState, useStateFromStores } from "@webpack/common";

import { settings } from "./settings";

const CUSTOM_STATUS_TYPE = 4;
const DETAILS_DISPLAY_TYPE = 2;
const LYRIC_ACTIVITY_NAME = /(?:dih\s*-?\s*lyrics|lyrics?\s*-?\s*status)/i;

function activityScore(activity: Activity): number {
    if (activity.type === CUSTOM_STATUS_TYPE || (!activity.details && !activity.state)) return -1;

    let score = 0;
    if (LYRIC_ACTIVITY_NAME.test(activity.name || "")) score += 100;
    if (activity.status_display_type === DETAILS_DISPLAY_TYPE) score += 40;
    if (activity.details) score += 20;
    if (activity.application_id) score += 10;

    return score;
}

function selectRichPresenceActivity(activities: Activity[]): Activity | null {
    let selected: Activity | null = null;
    let highest = -1;
    for (const activity of activities) {
        const score = activityScore(activity);
        if (score > highest) {
            highest = score;
            selected = activity;
        }
    }
    return selected;
}

function selectCustomStatus(activities: Activity[]): Activity | null {
    return activities.find(activity =>
        activity.type === CUSTOM_STATUS_TYPE && Boolean(activity.state?.trim())
    ) ?? null;
}

function selectDisplayActivity(activities: Activity[], richPresenceAsStatus: boolean): Activity | null {
    const richPresence = selectRichPresenceActivity(activities);
    const lyricPresence = richPresence && LYRIC_ACTIVITY_NAME.test(richPresence.name || "")
        ? richPresence
        : null;
    const customStatus = selectCustomStatus(activities);

    return richPresenceAsStatus
        ? customStatus ?? lyricPresence ?? richPresence
        : customStatus;
}

function selectMemberListActivities(activities: Activity[], richPresenceAsStatus: boolean): Activity[] {
    const customStatus = selectCustomStatus(activities);
    const richPresence = richPresenceAsStatus ? selectRichPresenceActivity(activities) : null;
    const selected = [customStatus, richPresence].filter((activity): activity is Activity => Boolean(activity));

    return selected.filter((activity, index) => {
        const text = getActivityText(activity);
        return selected.findIndex(candidate => getActivityText(candidate) === text) === index;
    });
}

function getActivityText(activity: Activity): string {
    return String(activity.details || activity.state || "")
        .replace(/\s+/g, " ")
        .trim();
}

function ActivityEmoji({ activity }: { activity: Activity; }) {
    const emoji = activity.type === CUSTOM_STATUS_TYPE ? activity.emoji : null;
    if (!emoji?.name) return null;

    if (!emoji.id) return <span className="vc-apsp-status-emoji-text">{emoji.name}</span>;

    const extension = emoji.animated ? "gif" : "webp";
    return (
        <img
            className="vc-apsp-status-emoji"
            src={`https://cdn.discordapp.com/emojis/${emoji.id}.${extension}?size=32&quality=lossless`}
            alt={`:${emoji.name}:`}
            title={`:${emoji.name}:`}
        />
    );
}

function StatusContents({ activity }: { activity: Activity; }) {
    return (
        <>
            <ActivityEmoji activity={activity} />
            <span className="vc-apsp-status-text">{getActivityText(activity)}</span>
        </>
    );
}

function StatusLine({ activity }: { activity: Activity; }) {
    return (
        <span className="vc-apsp-status-line" data-activity-name={activity.name}>
            <StatusContents activity={activity} />
        </span>
    );
}

const emptyActivities: Activity[] = [];

function sameActivityDisplay(previous: Activity[], next: Activity[]): boolean {
    if (previous === next) return true;
    if (previous.length !== next.length) return false;
    return previous.every((activity, index) => {
        const other = next[index];
        return activity.type === other.type && activity.name === other.name
            && activity.application_id === other.application_id
            && activity.status_display_type === other.status_display_type
            && activity.details === other.details && activity.state === other.state
            && activity.emoji?.id === other.emoji?.id && activity.emoji?.name === other.emoji?.name
            && activity.emoji?.animated === other.emoji?.animated;
    });
}

function useActivities(userId: string): Activity[] {
    return useStateFromStores(
        [PresenceStore],
        () => (PresenceStore.getActivities(userId) ?? emptyActivities) as Activity[],
        [userId],
        sameActivityDisplay
    );
}

export function LeaderboardRichPresenceStatus({ userId }: { userId: string; }) {
    const { expandLeaderboardStatuses, richPresenceAsStatus } = settings.use([
        "expandLeaderboardStatuses",
        "richPresenceAsStatus"
    ]);
    const activities = useActivities(userId);
    const markerRef = useRef<HTMLSpanElement>(null);
    const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);
    const displayedActivities = selectMemberListActivities(activities, richPresenceAsStatus);
    const text = displayedActivities
        .map(activity => `${activity.name}:${getActivityText(activity)}`)
        .join("|");
    const shouldDisplay = expandLeaderboardStatuses && displayedActivities.length > 0 && Boolean(text);

    useLayoutEffect(() => {
        const marker = markerRef.current;
        if (!marker || !shouldDisplay) return;
        const stableMarker: HTMLSpanElement = marker;

        let memberList: HTMLElement | null = null;
        let row: HTMLElement | null = null;
        let contentColumn: HTMLElement | null = null;
        let host: HTMLElement | null = null;
        let disposed = false;
        const mutationObserver = new MutationObserver(syncHost);

        function releaseHost() {
            const oldHost = host;
            host = null;
            oldHost?.remove();

            contentColumn?.classList.remove("vc-apsp-status-column");
            contentColumn = null;

            if (!row) return;
            row.classList.remove("vc-apsp-status-row");
            row = null;
        }

        function findMemberRow(): HTMLElement | null {
            if (!memberList) return null;
            const listItem = stableMarker.closest<HTMLElement>("[data-list-item-id^='members-'], [role='listitem']");
            let candidate: HTMLElement | null = listItem ?? stableMarker.parentElement;

            // Discord places role=listitem on an inner clickable layer. Expand
            // the nearest actual member tile so its parent does not add a second
            // copy of the reserved height. Exact class-token matching avoids
            // accidentally selecting membersGroup or membersWrap.
            while (candidate && candidate !== memberList) {
                const isMemberRow = Array.from(candidate.classList).some(className =>
                    /^member_/i.test(className) || /^listRow_/i.test(className)
                );
                if (isMemberRow) {
                    return candidate;
                }
                candidate = candidate.parentElement;
            }

            return listItem && memberList.contains(listItem) ? listItem : null;
        }

        function findContentColumn(memberRow: HTMLElement): HTMLElement | null {
            const nameRow = stableMarker.closest<HTMLElement>("[class*='nameAndDecorators']");
            const nameAndStatusContainer = stableMarker.closest<HTMLElement>("[class*='nameAndStatus']");
            const statusContainer = nameAndStatusContainer ?? nameRow?.parentElement;

            if (statusContainer && statusContainer !== memberRow && memberRow.contains(statusContainer)) {
                return statusContainer;
            }

            const listItem = stableMarker.closest<HTMLElement>("[data-list-item-id^='members-'], [role='listitem']");
            return listItem && listItem !== memberRow && memberRow.contains(listItem) ? listItem : null;
        }

        function syncHost() {
            const nextMemberList = stableMarker.closest<HTMLElement>("[class*='membersWrap'], [class*='leaderboard']");
            if (nextMemberList !== memberList) {
                mutationObserver.disconnect();
                memberList = nextMemberList;
                if (memberList) mutationObserver.observe(memberList, { childList: true, subtree: true });
            }

            const nextRow = findMemberRow();
            const nextContentColumn = nextRow ? findContentColumn(nextRow) : null;
            if (nextRow === row && nextContentColumn === contentColumn && host?.parentElement === contentColumn) return;

            releaseHost();
            if (!nextRow || !nextContentColumn) {
                if (!disposed) setPortalHost(null);
                return;
            }

            row = nextRow;
            contentColumn = nextContentColumn;
            host = document.createElement("span");
            host.className = "vc-apsp-status-host";
            row.classList.add("vc-apsp-status-row");
            contentColumn.classList.add("vc-apsp-status-column");
            contentColumn.appendChild(host);
            if (!disposed) setPortalHost(host);
        }

        syncHost();

        return () => {
            disposed = true;
            mutationObserver.disconnect();
            releaseHost();
        };
    }, [shouldDisplay, userId]);

    if (!shouldDisplay) return null;

    return (
        <>
            <span ref={markerRef} className="vc-apsp-status-marker" />
            {portalHost && ReactDOM.createPortal(
                <span
                    className="vc-apsp-rich-presence-status"
                    title={displayedActivities.map(activity => `${activity.name}: ${getActivityText(activity)}`).join("\n")}
                >
                    {displayedActivities.map(activity => (
                        <StatusLine
                            key={`${activity.type}:${activity.application_id || ""}:${activity.name}`}
                            activity={activity}
                        />
                    ))}
                </span>,
                portalHost
            )}
        </>
    );
}

export function AccountPanelFullStatus({ fallback }: { fallback: React.ReactNode; }) {
    const { expandLeaderboardStatuses, richPresenceAsStatus } = settings.use([
        "expandLeaderboardStatuses",
        "richPresenceAsStatus"
    ]);
    const userId = UserStore.getCurrentUser()?.id;
    const activities = useActivities(userId || "");
    const statusRef = useRef<HTMLSpanElement>(null);
    const activity = selectDisplayActivity(activities, richPresenceAsStatus);
    const text = activity ? getActivityText(activity) : "";
    const shouldDisplay = expandLeaderboardStatuses && Boolean(activity && text);

    useLayoutEffect(() => {
        const status = statusRef.current;
        const panelRow = status?.closest<HTMLElement>("[class*='container_']");
        if (!status || !panelRow) return;

        const wrappers: HTMLElement[] = [];
        let wrapper = status.parentElement;
        while (wrapper && wrapper !== panelRow) {
            wrappers.push(wrapper);
            wrapper.classList.add("vc-apsp-account-status-wrapper");
            wrapper = wrapper.parentElement;
        }

        const updateHeight = () => {
            const contentHeight = wrappers.reduce(
                (height, element) => Math.max(height, element.scrollHeight + 12),
                status.scrollHeight + 28
            );
            panelRow.style.setProperty("--vc-apsp-account-panel-height", `${Math.max(52, Math.ceil(contentHeight))}px`);
        };
        const observer = new ResizeObserver(updateHeight);

        panelRow.classList.add("vc-apsp-account-status-row");
        observer.observe(status);
        updateHeight();

        return () => {
            observer.disconnect();
            wrappers.forEach(element => element.classList.remove("vc-apsp-account-status-wrapper"));
            panelRow.classList.remove("vc-apsp-account-status-row");
            panelRow.style.removeProperty("--vc-apsp-account-panel-height");
        };
    }, [shouldDisplay]);

    if (!shouldDisplay || !activity) return fallback;

    return (
        <span ref={statusRef} className="vc-apsp-account-status" title={`${activity.name}: ${text}`}>
            <StatusContents activity={activity} />
        </span>
    );
}
