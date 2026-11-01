interface DihLyricsFontState {
    fontStyle: string;
    cycling: boolean;
}

export async function getDihLyricsFontState(): Promise<DihLyricsFontState> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);

    try {
        const response = await fetch("http://127.0.0.1:8999/api/equicord/font-state", {
            cache: "no-store",
            signal: controller.signal
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json() as Partial<DihLyricsFontState>;
        return {
            fontStyle: typeof data.fontStyle === "string" ? data.fontStyle : "none",
            cycling: data.cycling === true
        };
    } finally {
        clearTimeout(timeout);
    }
}
