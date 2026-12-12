import { fetchInput } from "../../fetchInput.js";
import { Coordinate, memoise, product, sum } from "../../utils.js";

const data = await fetchInput(2026, 10);

const example = `###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################`;

const runData = data;

const directions = [
    {action: "R", dx: 1, dy: 0},
    {action: "L", dx: -1, dy: 0},
    {action: "U", dx: 0, dy: -1},
    {action: "D", dx: 0, dy: 1},
];
const ignoreSequential: Record<string, string> = {
    R: "L",
    L: "R",
    U: "D",
    D: "U"
}

class Node extends Coordinate {
    value: string;
    edges: Record<string, Node>;
    cost: number;
    constructor(x: number, y: number, value: string) {
        super(x, y);
        this.value = value;
        this.cost = 100000;

        this.edges = {};
    }

    calculateEdges(grid: Node[][]) {
        if (this.value === "#") return;
        for (const direction of directions) {
            const neighbour = this.getNeighbour(grid, direction.dx, direction.dy);
            if (neighbour && neighbour.value !== "#") {
                this.edges[direction.action] = neighbour;
            }
        }
    }
}

type SingleSearchNode = {node: Node, cost: number};
type BroadcastSearchNode = {state: string, cost: number, sequence: string, fitness: number};

class Region {
    grid: Node[][];
    robotShelterMap: Map<Node, Node>;
    constructor(data: string) {
        this.grid = Coordinate.createGrid(data, (x, y, char) => new Node(x, y, char));
        this.grid.flat().forEach(n => n.calculateEdges(this.grid));
        this.robotShelterMap = new Map();
    }

    solveIndividual(robot: Node) {
        const queue: Array<SingleSearchNode> = [{node: robot, cost: 0}];
        const seen = new Set();
        seen.add(robot); // grid has loops?
        let retCost = null;
        while (queue.length) {
            const {node, cost} = queue.shift()!;
            if (node.value === "@" && retCost === null) {
                this.robotShelterMap.set(robot, node);
                retCost = cost;
            }
            for (const dir of directions) {
                const next = node.edges[dir.action];
                if (next && !seen.has(next)) {
                    seen.add(next);
                    next.cost = cost + 1;
                    queue.push({node: next, cost: cost + 1});
                }
            }
        }
        return retCost;
    }

    solvePart1() {
        // start from shelter so can calculate the cost of each other node from the shelter
        // So part 2 can use aggregate distance from shelter as fitness heuristic
        // Too greedy to find optimal solution, but finds an upper bound
        const robots = this.grid.flat().filter(n => n.value === "S");
        robots.forEach(r => (r.cost = 0));
        return sum(robots.map(r => this.solveIndividual(r)))
    }

    solveBroadcast() {
        const robots = this.grid.flat().filter(n => n.value === "@");
        const calcState = (nodes: Array<Node>) => nodes.map(n => n.serialise()).join("-");
        const uncalcState = (state: string) => state.split("-").map(coord => {
            const [x, y] = coord.split(",").map(c => Number(c));
            return this.grid[y][x];
        });
        const _calcFitness = (state: string) => {
            const nodes = uncalcState(state);
            return sum(nodes.map((n, i) => {
                return n.cost;
            }));
        }
        const calcFitness = memoise(_calcFitness);
        const queue: Array<BroadcastSearchNode> = [{state: calcState(robots), cost: 0, sequence: "", fitness: calcFitness(calcState(robots))}];
        let seen = new Set();
        seen.add(calcState(robots));
        while (queue.length) {
            const {state, cost, sequence, fitness} = queue.shift()!;
            const nodes = uncalcState(state);
            if (nodes.every(n => n.value === "S")) {
                console.log(cost, sequence, state);
                return cost;
            }
            for (const dir of directions) {
                if (nodes.some(n => n.edges[dir.action])) {
                    const next = nodes.map(n => {
                        const step = n.edges[dir.action];
                        if (!step || step.value === "#") {
                            return n
                        }
                        return step;
                    });
                    const nextState = calcState(next);
                    if (!seen.has(nextState)) {
                        seen.add(nextState);
                        queue.push({state: nextState, cost: cost + 1, sequence: sequence + dir.action, fitness: 3 * (cost + 1) + calcFitness(nextState)});
                    }
                }
            }
            queue.sort((a, b) => {
                return a.fitness - b.fitness;
            })
        }
    }
}

const regionsData = runData.split("\n\n");
const regions = regionsData.map(r => new Region(r));

console.log("Part 1", product(regions.map(r => r.solvePart1())));

console.log("Part 2", product(regions.map(r => r.solveBroadcast())));

// console.log(regions[0].solveBroadcast()) // 31
// console.log(regions[1].solveBroadcast()) // 26
// console.log(regions[2].solveBroadcast()) // 28
// console.log(regions[3].solveBroadcast()) // 64
// console.log(regions[4].solveBroadcast()) // 537
