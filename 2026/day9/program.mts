import { fetchInput } from "../../fetchInput.js";
import { Coordinate, sum } from "../../utils.js";

const data = await fetchInput(2026, 9);

const example = `...#..
......
F...F.
L..7..
......
...#..`;

const example2 = `F-7
|#|
L-J`;

const example3 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;


const runData = data;

const traces = new Set("|-F7LJ".split("")) as Set<GridOptions>;

const TOP = {dx: 0, dy: -1};
const BOTTOM = {dx: 0, dy: 1};
const LEFT = {dx: -1, dy: 0};
const RIGHT = {dx: 1, dy: 0};

const traceCompatibility = {
    "|": [TOP, BOTTOM],
    "-": [LEFT, RIGHT],
    "F": [BOTTOM, RIGHT],
    "7": [BOTTOM, LEFT],
    "L": [TOP, RIGHT],
    "J": [TOP, LEFT],
    ".": [TOP, BOTTOM, LEFT, RIGHT],
    "#": []
};

type GridOptions = keyof typeof traceCompatibility;

const costPerTrace: Record<string, number> = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13
};

function supportsDirection(trace: GridOptions, dx: number, dy: number) {
    return traceCompatibility[trace].some(dir => dir.dx === dx && dir.dy === dy);
}

class Tile extends Coordinate {
    value: GridOptions;
    candidates: Set<GridOptions>;
    candidateValue: GridOptions;
    constructor(x: number, y: number, value: string) {
        super(x, y);
        this.value = value as GridOptions;

        this.candidateValue = value as GridOptions;

        this.candidates = new Set(traces);
    }

    serialise(): string {
        return `${this.x},${this.y},${this.candidateValue}`;
    }

    getCandidateTraces(grid: Tile[][], p2: boolean) {
        if (this.value !== ".") return;
        const blocked = new Set();
        for (const [trace, directions] of Object.entries(traceCompatibility)) {
            if (trace === "." || trace === "#") continue;
            if (!this.compatibleWithNeighbours(grid, trace as GridOptions, p2)) {
                blocked.add(trace);
            }
        }
        const candidates = traces.difference(blocked);
        if (candidates.size === 1) {
            candidates.forEach(c => {
                this.value = c as GridOptions;
                this.candidateValue = c as GridOptions;
            })
        }
        else {
            this.candidates = candidates;
        }
    }

    compatibleWithNeighbours(grid: Tile[][], trace: GridOptions, p2: boolean) {
        const neighbours: Array<Tile> = [];
        for (const direction of traceCompatibility["."]) {
            const neighbour = this.getNeighbour(grid, direction.dx, direction.dy);
            const thisSupports = supportsDirection(trace as GridOptions, direction.dx, direction.dy);
            if (!neighbour) {
                if (thisSupports) {
                    return false;
                }
                continue;
            }
            neighbours.push(neighbour);
            if (neighbour.candidateValue === ".") {
                continue;
            }
            const neighbourSupports = neighbour.supportsDirection(direction.dx * -1, direction.dy * -1);
            if (neighbourSupports !== thisSupports) {
                return false;
            }
            
            this.candidateValue = trace;
            if (p2 && this.discoverLoop(grid)) {
                this.candidateValue = ".";
                return false;
            }
            this.candidateValue = ".";
            
        }
        return true;
    }

    discoverLoop(grid: Tile[][]) {
        const members = new Set<Tile>();
        members.add(this);
        const empties = new Set();
        const queue: Array<Tile> = [this];
        const targetLength = grid.flat().filter(t => t.value !== "#").length;
        while (queue.length) {
            const next = queue.shift()!;
            for (const n of next.getWireNeighbours(grid)) {
                if (n && !members.has(n)) {
                    if (n.candidateValue === ".") {
                        empties.add(n);
                    }
                    else {
                        members.add(n);
                        queue.push(n);
                    }
                }
            }
        }
        if(members.size >= targetLength - 1) { // handle single . remaining, but also allow to resolve it
            return false;
        }
        return empties.size < 2;
    }

    getWireNeighbours(grid: Tile[][]) {
        return traceCompatibility[this.candidateValue].map(d => this.getNeighbour(grid, d.dx, d.dy));
    }

    supportsDirection(dx: number, dy: number) {
        return supportsDirection(this.candidateValue, dx, dy);
    }

    cost() {
        return (costPerTrace[this.candidateValue] || 0) * (1 + this.y + 1000 * this.x);
    }
}


const _grid = Coordinate.createGrid(runData, (x, y, char) => new Tile(x, y, char));

const remaining = _grid.flat();

let unsolved = 0;
let timeAtUnsolved = 0;

while (remaining.length > 0) {
    const current = remaining.shift()!;
    current.getCandidateTraces(_grid, false);
    if (current.value === ".") {
        remaining.push(current);
    }
    if (remaining.length === unsolved) {
        timeAtUnsolved++;
    }
    else {
        timeAtUnsolved = 0;
        unsolved = remaining.length;
    }
    if (timeAtUnsolved > remaining.length * 2) {
        break;
    }
}

console.log("Part 1", sum(_grid.flat().map(t => t.cost())));


function printGrid(grid: Tile[][]) {
    let g = "";
    for (const row of grid) {
        let r = "";
        for (const col of row) {
            r += col.candidateValue;
        }
        g += r + "\n"
    }
    return g + "\n";
}

unsolved = 0;
timeAtUnsolved = 0;

while (remaining.length > 0) {
    const current = remaining.shift()!;
    current.getCandidateTraces(_grid, true);
    if (current.value === ".") {
        remaining.push(current);
    }
    if (remaining.length === unsolved) {
        timeAtUnsolved++;
    }
    else {
        timeAtUnsolved = 0;
        unsolved = remaining.length;
    }
    if (timeAtUnsolved > remaining.length * 2) {
        break;
    }
}

console.log("Part 2", sum(_grid.flat().map(t => t.cost())));
