// Saved top-5 leaderboard (stored in the browser with localStorage)
const HighScores = {
    KEY: 'brokenBonez.highScores.v1',
    MAX: 5,
    DEFAULTS: [
        { name: 'GBF', score: 1275630 },
        { name: 'MOR', score: 100000 },
        { name: 'RIG', score: 50000 },
        { name: 'BEN', score: 25000 },
        { name: 'SKP', score: 10000 },
    ],

    load() {
        try {
            const list = JSON.parse(localStorage.getItem(this.KEY))
            if (Array.isArray(list) && list.length) return list
        } catch (e) { /* storage unavailable or corrupt: fall back to defaults */ }
        return this.DEFAULTS.map(e => ({ ...e }))
    },

    save(list) {
        try { localStorage.setItem(this.KEY, JSON.stringify(list)) } catch (e) { }
    },

    best() {
        return this.load()[0]
    },

    qualifies(score) {
        const list = this.load()
        return score > 0 && (list.length < this.MAX || score > list[list.length - 1].score)
    },

    // Returns the new entry's rank (0-based), or -1 if it didn't make the list
    add(name, score) {
        const entry = { name, score }
        const list = this.load()
        list.push(entry)
        list.sort((a, b) => b.score - a.score)
        const top = list.slice(0, this.MAX)
        this.save(top)
        return top.indexOf(entry)
    },
}
