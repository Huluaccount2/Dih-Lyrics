"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActiveUserCounter = void 0;
const node_fs_1 = require("node:fs");
const Settings_1 = require("./Settings");
const HEARTBEAT_URL = "https://api.moddest.uk/api/dihlyrics/heartbeat";
const COMMUNITY_HEARTBEAT_URL = "https://api.moddest.uk/api/dihlyrics/community/heartbeat";
const COMMUNITY_LEAVE_URL = "https://api.moddest.uk/api/dihlyrics/community/leave";
const HEARTBEAT_INTERVAL_MS = 30000;
const PROFILE_REFRESH_INTERVAL_MS = 60 * 60 * 1000;
function getPackageVersion() {
    try {
        const pkg = JSON.parse((0, node_fs_1.readFileSync)("./package.json", "utf8"));
        return String(pkg.version || "unknown");
    }
    catch (_a) {
        return "unknown";
    }
}
function asRecord(value) {
    return value && typeof value === "object" && !Array.isArray(value)
        ? value
        : {};
}
function safeText(value, maxLength = 160) {
    return String(value || "").trim().slice(0, maxLength);
}
function discordCdnUrl(path) {
    return path ? `https://cdn.discordapp.com/${path}` : "";
}
function safeColors(value) {
    if (!Array.isArray(value))
        return [];
    return value
        .map((color) => Number(color))
        .filter((color) => Number.isInteger(color) && color >= 0 && color <= 0xffffff)
        .slice(0, 2);
}
class ActiveUserCounter {
    constructor() {
        this.version = getPackageVersion();
        this.communityProfileProvider = null;
        this.cachedDiscordProfile = null;
        this.sharedCommunityUserId = "";
        this.communityRefreshTimer = null;
        this.publicWeather = null;
        this.weatherFetchedAt = 0;
    }
    start() {
        void this.sendHeartbeat();
        setInterval(() => {
            void this.sendHeartbeat();
        }, HEARTBEAT_INTERVAL_MS).unref();
    }
    setCommunityProfileProvider(provider) {
        this.communityProfileProvider = provider;
        void this.sendCommunityHeartbeat();
    }
    refreshCommunityProfile() {
        if (this.communityRefreshTimer)
            clearTimeout(this.communityRefreshTimer);
        this.communityRefreshTimer = setTimeout(() => {
            this.communityRefreshTimer = null;
            void this.sendCommunityHeartbeat();
        }, 120);
        this.communityRefreshTimer.unref();
    }
    getCommunityUserId() {
        return this.sharedCommunityUserId;
    }
    createHostedCommunitySnapshot() {
        return __awaiter(this, void 0, void 0, function* () {
            Settings_1.Settings.communityProfiles.enabled = true;
            Settings_1.Settings.save();
            const profile = yield this.getDiscordProfile();
            if (!profile)
                return null;
            yield this.refreshPublicWeather();
            return this.buildCommunityPayload(profile, {
                statusText: "",
                statusEmoji: "",
                outputType: "status",
                songName: "",
                songArtist: "",
                albumArtUrl: "",
                isPlaying: false
            });
        });
    }
    sendHeartbeat() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Settings_1.Settings.credentials.uuid) {
                try {
                    yield fetch(HEARTBEAT_URL, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            clientId: Settings_1.Settings.credentials.uuid,
                            version: this.version,
                            platform: process.platform
                        })
                    });
                }
                catch (_a) {
                    // The counter is non-critical; dihlyrics should keep running if the host is down.
                }
            }
            yield this.sendCommunityHeartbeat();
        });
    }
    sendCommunityHeartbeat() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!Settings_1.Settings.communityProfiles.enabled) {
                yield this.leaveCommunity();
                return;
            }
            const profile = yield this.getDiscordProfile();
            if (!profile)
                return;
            const userId = safeText(profile.userId, 32);
            if (!userId)
                return;
            const presence = ((_a = this.communityProfileProvider) === null || _a === void 0 ? void 0 : _a.call(this)) || {
                statusText: "",
                statusEmoji: "",
                outputType: "status",
                songName: "",
                songArtist: "",
                albumArtUrl: "",
                isPlaying: false
            };
            yield this.refreshPublicWeather();
            const payload = this.buildCommunityPayload(profile, presence);
            try {
                const response = yield fetch(COMMUNITY_HEARTBEAT_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                if (response.ok)
                    this.sharedCommunityUserId = userId;
            }
            catch (_b) {
                // Community profiles are optional and must never interrupt normal playback.
            }
        });
    }
    buildCommunityPayload(profile, presence) {
        const visibility = Settings_1.Settings.communityProfiles;
        const userId = safeText(profile.userId, 32);
        return {
            userId,
            clientId: Settings_1.Settings.credentials.uuid,
            version: this.version,
            platform: process.platform,
            profile: {
                displayName: safeText(profile.displayName, 80),
                bio: safeText(profile.bio, 500),
                username: safeText(profile.username, 80),
                discriminator: safeText(profile.discriminator, 8),
                avatarUrl: visibility.showAvatar ? safeText(profile.avatarUrl, 500) : "",
                avatarDecorationUrl: visibility.showAvatar && visibility.showProfileEffects
                    ? safeText(profile.avatarDecorationUrl, 500)
                    : "",
                bannerUrl: visibility.showProfileEffects ? safeText(profile.bannerUrl, 500) : "",
                accentColor: Number(profile.accentColor) || 0,
                themeColors: visibility.showProfileEffects ? profile.themeColors : [],
                nameplate: visibility.showProfileEffects ? profile.nameplate : null,
                profileEffect: visibility.showProfileEffects ? profile.profileEffect : null
            },
            presence: {
                statusText: visibility.showStatus && presence.statusText !== "None"
                    ? safeText(presence.statusText, 190)
                    : "",
                statusEmoji: visibility.showStatus ? safeText(presence.statusEmoji, 120) : "",
                outputType: visibility.showStatus && ["status", "richPresence", "both"].includes(presence.outputType)
                    ? presence.outputType
                    : "status",
                songName: visibility.showCurrentSong ? safeText(presence.songName, 140) : "",
                songArtist: visibility.showCurrentSong ? safeText(presence.songArtist, 140) : "",
                albumArtUrl: visibility.showCurrentSong ? safeText(presence.albumArtUrl, 500) : "",
                isPlaying: visibility.showCurrentSong && !!presence.isPlaying
            },
            weather: this.publicWeather
        };
    }
    refreshPublicWeather() {
        return __awaiter(this, void 0, void 0, function* () {
            if (Date.now() - this.weatherFetchedAt < 10 * 60 * 1000)
                return;
            const weather = Settings_1.Settings.panelTheme.weather;
            const latitude = Number(weather.latitude);
            const longitude = Number(weather.longitude);
            if (weather.latitude === null || weather.longitude === null || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                this.publicWeather = null;
                return;
            }
            try {
                const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), current: "temperature_2m,is_day,rain,showers,snowfall,weather_code,cloud_cover", daily: "sunrise,sunset", timezone: "auto", timeformat: "unixtime", temperature_unit: weather.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius", forecast_days: "1" });
                const response = yield fetch(`https://api.open-meteo.com/v1/forecast?${query}`);
                if (!response.ok)
                    return;
                const payload = asRecord(yield response.json());
                const current = asRecord(payload.current);
                const daily = asRecord(payload.daily);
                const code = Number(current.weather_code) || 0;
                const condition = code >= 95 ? "storm" : ((code >= 71 && code <= 77) || code === 85 || code === 86 || Number(current.snowfall) > 0) ? "snow" : ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || Number(current.rain) > 0 || Number(current.showers) > 0) ? "rain" : (code === 45 || code === 48) ? "fog" : (code >= 1 && code <= 3) ? "cloudy" : "clear";
                const currentTime = Number(current.time) * 1000;
                const sunrise = Number(Array.isArray(daily.sunrise) ? daily.sunrise[0] : 0) * 1000;
                const sunset = Number(Array.isArray(daily.sunset) ? daily.sunset[0] : 0) * 1000;
                const near = (value) => Number.isFinite(currentTime) && Number.isFinite(value) && Math.abs(currentTime - value) <= 45 * 60 * 1000;
                const phase = near(sunrise) ? "sunrise" : near(sunset) ? "sunset" : Number(current.is_day) === 1 ? "day" : "night";
                this.publicWeather = { condition, phase, temperature: Math.round(Number(current.temperature_2m) || 0), temperatureUnit: weather.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius", cloudCover: Math.max(0, Math.min(100, Number(current.cloud_cover) || 0)), updatedAt: Date.now() };
                this.weatherFetchedAt = Date.now();
            }
            catch (_a) {
                // Weather is decorative and must never interrupt lyric sharing.
            }
        });
    }
    leaveCommunity() {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.sharedCommunityUserId)
                return;
            const userId = this.sharedCommunityUserId;
            this.sharedCommunityUserId = "";
            try {
                yield fetch(COMMUNITY_LEAVE_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId, clientId: Settings_1.Settings.credentials.uuid })
                });
            }
            catch (_a) {
                // The host also expires stale profiles, so failure here is harmless.
            }
        });
    }
    getDiscordProfile() {
        return __awaiter(this, void 0, void 0, function* () {
            const token = Settings_1.Settings.normalizeDiscordToken(Settings_1.Settings.credentials.token);
            if (!token)
                return null;
            if (this.cachedDiscordProfile
                && this.cachedDiscordProfile.token === token
                && Date.now() - this.cachedDiscordProfile.fetchedAt < PROFILE_REFRESH_INTERVAL_MS) {
                return this.cachedDiscordProfile.payload;
            }
            try {
                const response = yield fetch("https://discord.com/api/v9/users/@me", {
                    headers: { "Authorization": token }
                });
                if (!response.ok)
                    return null;
                const user = asRecord(yield response.json());
                const userId = safeText(user.id, 32);
                const avatar = safeText(user.avatar, 160);
                const decoration = asRecord(user.avatar_decoration_data);
                const decorationAsset = safeText(decoration.asset, 240);
                const collectibles = asRecord(user.collectibles);
                const nameplateData = asRecord(collectibles.nameplate);
                if (!/^\d{5,32}$/.test(userId))
                    return null;
                let userProfile = {};
                try {
                    const profileResponse = yield fetch(`https://discord.com/api/v9/users/${userId}/profile?with_mutual_guilds=false&with_mutual_friends_count=false&with_mutual_friends=false`, { headers: { "Authorization": token } });
                    if (profileResponse.ok) {
                        const profilePayload = asRecord(yield profileResponse.json());
                        userProfile = asRecord(profilePayload.user_profile);
                    }
                }
                catch (_a) {
                    // The basic profile still renders if Discord's extended profile route is unavailable.
                }
                const banner = safeText(userProfile.banner || user.banner, 160);
                const profileEffect = yield this.resolveProfileEffect(token, asRecord(userProfile.profile_effect || user.profile_effect));
                const nameplate = yield this.resolveNameplate(token, nameplateData);
                const themeColors = safeColors(userProfile.theme_colors || user.theme_colors);
                const payload = {
                    userId,
                    username: safeText(user.username, 80),
                    displayName: safeText(user.global_name || user.username, 80),
                    bio: safeText(userProfile.bio || user.bio, 500),
                    discriminator: safeText(user.discriminator, 8),
                    avatarUrl: avatar ? discordCdnUrl(`avatars/${userId}/${avatar}.webp?size=160`) : "",
                    avatarDecorationUrl: decorationAsset
                        ? discordCdnUrl(`avatar-decoration-presets/${decorationAsset}.png?size=160&passthrough=true`)
                        : "",
                    bannerUrl: banner ? discordCdnUrl(`banners/${userId}/${banner}.webp?size=600`) : "",
                    accentColor: Number(userProfile.accent_color || user.accent_color) || 0,
                    themeColors,
                    nameplate,
                    profileEffect
                };
                this.cachedDiscordProfile = { token, fetchedAt: Date.now(), payload };
                return payload;
            }
            catch (_b) {
                return null;
            }
        });
    }
    resolveNameplate(token, nameplateData) {
        return __awaiter(this, void 0, void 0, function* () {
            const skuId = safeText(nameplateData.sku_id || nameplateData.skuId, 40);
            const initialAsset = safeText(nameplateData.asset, 300);
            if (!skuId && !initialAsset)
                return null;
            let asset = initialAsset;
            let label = safeText(nameplateData.label, 120);
            let palette = safeText(nameplateData.palette, 40);
            let backgroundColors = [];
            if (skuId) {
                try {
                    const response = yield fetch(`https://discord.com/api/v9/collectibles-products/${skuId}`, {
                        headers: { "Authorization": token }
                    });
                    if (response.ok) {
                        const product = asRecord(yield response.json());
                        const items = Array.isArray(product.items) ? product.items : [];
                        const item = asRecord(items.find((candidate) => Number(asRecord(candidate).type) === 2));
                        const styles = asRecord(product.styles);
                        asset = safeText(item.asset || asset, 300);
                        label = safeText(item.label || product.name || label, 120);
                        palette = safeText(item.palette || palette, 40);
                        backgroundColors = safeColors(styles.background_colors || styles.backgroundColors);
                    }
                }
                catch (_a) {
                    // The raw collectible still has enough information for the CDN fallback.
                }
            }
            if (!asset)
                return { skuId, label, palette, backgroundColors };
            if (/^https?:\/\//i.test(asset)) {
                return { skuId, asset, assetUrl: asset, animatedAssetUrl: "", label, palette, backgroundColors };
            }
            const directory = asset.endsWith("/") ? asset : `${asset}/`;
            const root = `assets/collectibles/${directory}`;
            return {
                skuId,
                asset,
                assetUrl: discordCdnUrl(`${root}img.png`),
                animatedAssetUrl: discordCdnUrl(`${root}asset.webm`),
                label,
                palette,
                backgroundColors
            };
        });
    }
    resolveProfileEffect(token, profileEffectData) {
        return __awaiter(this, void 0, void 0, function* () {
            const skuId = safeText(profileEffectData.sku_id || profileEffectData.skuId, 40);
            if (!skuId)
                return null;
            const fallback = { skuId };
            try {
                const response = yield fetch(`https://discord.com/api/v9/collectibles-products/${skuId}`, {
                    headers: { "Authorization": token }
                });
                if (!response.ok)
                    return fallback;
                const product = asRecord(yield response.json());
                const items = Array.isArray(product.items) ? product.items : [];
                const item = asRecord(items.find((candidate) => {
                    const record = asRecord(candidate);
                    return Number(record.type) === 1 || safeText(record.sku_id || record.skuId, 40) === skuId;
                }));
                if (!Object.keys(item).length)
                    return fallback;
                const effects = (Array.isArray(item.effects) ? item.effects : [])
                    .slice(0, 8)
                    .map((value) => {
                    const effect = asRecord(value);
                    const position = asRecord(effect.position);
                    return {
                        src: safeText(effect.src, 900),
                        loop: effect.loop === true,
                        height: Number(effect.height) || 0,
                        width: Number(effect.width) || 0,
                        duration: Number(effect.duration) || 0,
                        start: Number(effect.start) || 0,
                        loopDelay: Number(effect.loopDelay) || 0,
                        position: {
                            x: Number(position.x) || 0,
                            y: Number(position.y) || 0
                        },
                        zIndex: Number(effect.zIndex) || 0
                    };
                })
                    .filter((effect) => !!effect.src);
                return {
                    skuId,
                    title: safeText(item.title || product.name, 100),
                    accessibilityLabel: safeText(item.accessibilityLabel, 160),
                    reducedMotionSrc: safeText(item.reducedMotionSrc, 900),
                    thumbnailPreviewSrc: safeText(item.thumbnailPreviewSrc, 900),
                    staticFrameSrc: safeText(item.staticFrameSrc, 900),
                    animationType: Number(item.animationType) || 0,
                    effects
                };
            }
            catch (_a) {
                return fallback;
            }
        });
    }
}
exports.ActiveUserCounter = ActiveUserCounter;
