import { fetchInput } from "../../fetchInput.js";
import { Coordinate } from "../../utils.js";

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

class Node extends Coordinate {
    id: string;
    matchingNodes: Array<Node>;
    constructor(id: string, x: number, y: number) {
        super(x, y);
        this.id = id;

        this.matchingNodes = [];
    }
}

const candidates = runData.split("\n");
const nodes: Record<string, Node> = {};

let remaining = 0;
let roundsAtRemaining = 0;

while (candidates.length > 0) {
    const next = candidates.shift()!;
    if (next.includes(" is at ")) {
        const [id, coords] = next.split(" is at ");
        const [x, y] = coords.split(",").map(c => Number(c));
        nodes[id] = new Node(id, x, y);
    }
    else if (next.includes("between")) {
        const [id, ends] = next.split(" is between ");
        const [end1, end2] = ends.split(" and ");
        if (end1 in nodes && end2 in nodes) {
            const x = (nodes[end1].x + nodes[end2].x) / 2;
            const y = (nodes[end1].y + nodes[end2].y) / 2;
            nodes[id] = new Node(id, x, y);
        }
        else if (id in nodes && end1 in nodes) {
            const idn = nodes[id];
            const end1n = nodes[end1];
            const end2x = idn.x - (end1n.x - idn.x);
            const end2y = idn.y - (end1n.y - idn.y);
            nodes[end2] = new Node(end2, end2x, end2y);
        }
        else if (id in nodes && end2 in nodes) {
            const idn = nodes[id];
            const end2n = nodes[end2];
            const end1x = idn.x - (end2n.x - idn.x);
            const end1y = idn.y - (end2n.y - idn.y);
            nodes[end1] = new Node(end1, end1x, end1y);
        }
        else {
            candidates.push(next); // try again after ends have been located
        }
    }
    else {
        const [id, rest] = next.split(" is ");
        const [deltas, ref] = rest.split(" from ");
        const [dx, dy] = deltas.split(",").map(d => Number(d));
        if (ref in nodes) {
            const x = nodes[ref].x + dx;
            const y = nodes[ref].y + dy;
            nodes[id] = new Node(id, x, y);
        }
        else if (id in nodes) {
            const x = nodes[id].x - dx;
            const y = nodes[id].y - dy;
            nodes[ref] = new Node(ref, x, y);
        }
        else {
            candidates.push(next); // try again after ref has been located
        }
    }

    if (candidates.length === remaining) {
        roundsAtRemaining++;
    }
    else {
        roundsAtRemaining = 0;
    }
    if (roundsAtRemaining > 1000) break;
    remaining = candidates.length;
}

console.log(nodes["SHOVEL"].serialise());
console.log(nodes["X"])

console.log(candidates.join("\n"))

console.log(Object.keys(nodes).join(" "))
console.log(Object.keys(nodes).length, (new Set(Object.values(nodes).map(n => n.serialise()))).size)
