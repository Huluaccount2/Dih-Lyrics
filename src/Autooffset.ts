export class Autooffset {
    public keys: number[]

    public limit: number

    constructor() {
        this.keys = []

        this.limit = 0
    }

    public addValue(value: number): void {
        if (this.limit <= 0 || !Number.isFinite(value)) return

        this.keys.pop()

        this.keys.unshift(value)
    }

    public getAverageValue(): number {
        if (!this.keys.length) return 0

        let value = 0

        for (const key of this.keys) {
            value += key
        }

        return value / this.keys.length
    }

    public setLimit(limit: number): void {
        this.limit = Math.max(0, Math.round(Number(limit) || 0))

        this.keys.splice(this.limit)

        while (this.keys.length < this.limit) this.keys.push(0)
    }
}
