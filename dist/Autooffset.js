"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Autooffset = void 0;
class Autooffset {
    constructor() {
        this.keys = [];
        this.limit = 0;
    }
    addValue(value) {
        if (this.limit <= 0 || !Number.isFinite(value))
            return;
        this.keys.pop();
        this.keys.unshift(value);
    }
    getAverageValue() {
        if (!this.keys.length)
            return 0;
        let value = 0;
        for (const key of this.keys) {
            value += key;
        }
        return value / this.keys.length;
    }
    setLimit(limit) {
        this.limit = Math.max(0, Math.round(Number(limit) || 0));
        this.keys.splice(this.limit);
        while (this.keys.length < this.limit)
            this.keys.push(0);
    }
}
exports.Autooffset = Autooffset;
