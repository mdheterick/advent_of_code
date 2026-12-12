import { fetchInput } from "../../fetchInput.js";
import { BucketQueue, Coordinate, memoise, product, sum } from "../../utils.js";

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
type BroadcastSearchNode = {state: string, cost: number, fitness: number};

class Region {
    grid: Node[][];
    constructor(data: string) {
        this.grid = Coordinate.createGrid(data, (x, y, char) => new Node(x, y, char));
        this.grid.flat().forEach(n => n.calculateEdges(this.grid));
    }

    solveIndividual(robot: Node) {
        const queue: Array<SingleSearchNode> = [{node: robot, cost: 0}];
        const seen = new Set();
        seen.add(robot);
        let retCost = null;
        while (queue.length) {
            const {node, cost} = queue.shift()!;
            if (node.value === "@" && retCost === null) {
                // continue searching after goal has been reached so that all tiles are costed for part 2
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
        // So part 2 can use distance from shelter as fitness heuristic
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
            // A* heuristic based off worst distance to shelter (minimum number of steps a robot to have a chance to reach goal)
            return Math.max(...nodes.map(n => {
                return n.cost;
            }));
        }
        const calcFitness: typeof _calcFitness = memoise(_calcFitness);
        const queue = new BucketQueue<BroadcastSearchNode>();
        const initialFitness = calcFitness(calcState(robots));
        queue.push(initialFitness, {state: calcState(robots), cost: 0, fitness: initialFitness})
        let seen = new Map<string, number>();
        seen.set(calcState(robots), 0);
        while (queue.size) {
            const {state, cost} = queue.pop()!;
            if (cost > seen.get(state)!) continue;
            const nodes = uncalcState(state);
            if (nodes.every(n => n.value === "S")) {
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
                    const nextCost = cost + 1;
                    if (nextCost < (seen.get(nextState) ?? Number.MAX_SAFE_INTEGER)) {
                        seen.set(nextState, nextCost);
                        const nextFitness = nextCost + calcFitness(nextState)
                        queue.push(nextFitness, {state: nextState, cost: nextCost, fitness: nextFitness});
                    }
                }
            }
        }
    }
}

const regionsData = runData.split("\n\n");
const regions = regionsData.map(r => new Region(r));

console.log("Part 1", product(regions.map(r => r.solvePart1())));

console.log("Part 2", product(regions.map(r => r.solveBroadcast())));
