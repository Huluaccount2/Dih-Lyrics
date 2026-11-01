/*
 * Vencord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";

export const settings = definePluginSettings({
    prioritizeServerProfile: {
        type: OptionType.BOOLEAN,
        description: "Prioritize Server Profile when left clicking your account panel",
        default: false
    },
    expandLeaderboardStatuses: {
        type: OptionType.BOOLEAN,
        description: "Allow full multi-line statuses in server member lists and leaderboards",
        default: true
    },
    richPresenceAsStatus: {
        type: OptionType.BOOLEAN,
        description: "Show Rich Presence beneath the user's custom status in member lists",
        default: true
    },
    reflectDihLyricsFont: {
        type: OptionType.BOOLEAN,
        description: "Reflect the current dihlyrics font across Discord, including live font rotation",
        default: false
    }
});
