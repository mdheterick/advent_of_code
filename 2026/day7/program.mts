import { fetchInput } from "../../fetchInput.js";
import { extractFromRowReduced, gaussElimination } from "../../utils.js";

const data = await fetchInput(2026, 7);

const example = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;

const runData = data;

const candidates = runData.split("\n");

const equationsX = [];
const equationsY = [];

while (candidates.length > 0) {
    const next = candidates.shift()!;
    if (next.includes(" is at ")) {
        const [id, coords] = next.split(" is at ");
        const [x, y] = coords.split(",").map(c => Number(c));
        equationsX.push({[id]: 1, "=": x})
        equationsY.push({[id]: 1, "=": y})
    }
    else if (next.includes("between")) {
        const [id, ends] = next.split(" is between ");
        const [end1, end2] = ends.split(" and ");
        equationsX.push({[id]: 2, [end2]: -1, [end1]: -1, "=": 0})
        equationsY.push({[id]: 2, [end2]: -1, [end1]: -1, "=": 0})
    }
    else {
        const [id, rest] = next.split(" is ");
        const [deltas, ref] = rest.split(" from ");
        const [dx, dy] = deltas.split(",").map(d => Number(d));
        equationsX.push({[ref]: 1, [id]: -1, "=": -dx});
        equationsY.push({[ref]: 1, [id]: -1, "=": -dy});
    }
}


const rowReducedX = gaussElimination(equationsX)
const rowReducedY = gaussElimination(equationsY)

console.log("Part 1", extractFromRowReduced(rowReducedX, "SHOVEL"), extractFromRowReduced(rowReducedY, "SHOVEL"))
console.log("Part 1", extractFromRowReduced(rowReducedX, "X"), extractFromRowReduced(rowReducedY, "X"))
