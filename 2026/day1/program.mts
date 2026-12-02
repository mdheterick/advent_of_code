import { fetchInput } from "../../fetchInput.js";
import { product } from "../../utils.js";

const data = await fetchInput(2026, 1);

const example = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

const runData = data;

const histo = Object.entries(runData.split("\n").reduce<Record<string, number>>((counts, val) => {
    counts[val] = (counts[val] ?? 0) + 1;
    return counts;
}, {})).sort((a, b) => a[1] - b[1]);

console.log("Part 1", product(histo.slice(histo.length - 3).map(e => Number(e[0]))));
console.log("Part 2", product(histo.slice(0, 3).map(e => Number(e[0]))));
