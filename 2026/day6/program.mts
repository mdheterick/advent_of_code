import { fetchInput } from "../../fetchInput.js";

const data = await fetchInput(2026, 6);

const example = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;

const runData = data;

class Light {
    id: string;
    connectedIds: string[];
    connections: Record<string, Light>;
    furthest: number;
    x: number;
    y: number;
    paths: Map<any, any>;
    constructor(id: string, connections: Array<string>) {
        this.id = id;
        this.connectedIds = connections;
        this.connections = {};

        this.furthest = Number.MAX_SAFE_INTEGER;
        this.x = NaN;
        this.y = NaN;
        this.paths = new Map();
    }

    pretty() {
        return `${this.id} ${this.x} ${this.y} ${Object.keys(this.connections).sort()}`;
    }

    collectionConnections(lights: Array<Light>) {
        for (const light of lights) {
            if (this.connectedIds.includes(light.id)) {
                this.connections[light.id] = light;
                light.connections[this.id] = this; // resolve bidirectional connections
            }
            if (light.connectedIds.includes(this.id)) {
                this.connections[light.id] = light;
                light.connections[this.id] = this; // resolve bidirectional connections

            }
        }
    }


    findFurthest() { // somehow this worked for part 1
        const queue: Array<Light> = [this];
        const visited = new Map();
        const paths = new Map();
        visited.set(this, 0);
        paths.set(this, null);
        let max = 0;
        while (queue.length > 0) {
            const current = queue.shift()!;
            for (const light of Object.values(current.connections)) {
                if (!visited.has(light)) {
                    queue.push(light);
                    const dist = visited.get(current) + 1;
                    visited.set(light, dist);
                    paths.set(light, current);
                    if (dist > max) {
                        max = dist;
                    }
                }
            }
        }
        this.furthest = max;
        this.paths = paths;
        return max;
    }

    pathTo(l: Light) {
        let current = l;
        const path = [];
        while (current !== this) {
            current = this.paths.get(current);
            path.push(current);
        }
        return path;
    }

    getCoordinates(n: Light, l2: Light, l3: Light) {
        const dn = this.pathTo(n).length; // should be 1
        const dl2 = this.pathTo(l2).length;
        const dl3 = this.pathTo(l3).length;
        for (let x = 100; x > 0; x--) {
            for (let y = 100; y > 0; y--) {
                if (manhattanDistance(x, y, n.x, n.y) === dn &&
                    manhattanDistance(x, y, l2.x, l2.y) === dl2 &&
                    manhattanDistance(x, y, l3.x, l3.y) === dl3) {
                        this.x = x;
                        this.y = y;
                        return;
                }
            }
        }
        throw new Error(`Couldn't get coordinates for ${this.pretty()} from ${n.pretty()}`);
    }
}

const allIds = runData.split("\n").map(r => {
    const [id, connections] = r.split("-");
    return [id, ...connections.split(",")];
}).flat();
const lights = runData.split("\n").map(s => {
    const [id, connections] = s.split("-");
    return new Light(id, connections.split(","));
});
for (const id of allIds) {
    if (!lights.find(l => l.id === id)) {
        lights.push(new Light(id, []));
    }
}
lights.forEach(l => l.collectionConnections(lights));
lights.forEach(l => l.findFurthest());

lights.sort((a, b) => a.furthest - b.furthest);

console.log("Part 1", lights[0].id);



const l1 = lights.find(l => l.id === "1")!;
l1.x = runData === data ? 47 : 11;
l1.y = runData === data ? 30 : 20;
const l2 = lights.find(l => l.id === "2")!;
l2.x = runData === data ? 29 : 10;
l2.y = runData === data ? 59 : 22;
const l3 = lights.find(l => l.id === "3")!;
l3.x = runData === data ? 56 : 12;
l3.y = runData === data ? 35 : 20;


const l2026 = lights.find(l => l.id === (runData === data ? "2026" : "7"))!;

function manhattanDistance(x1: number, y1: number, x2: number, y2: number) {
    return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}

const l1To2026 = l1.pathTo(l2026);
l1To2026.reverse();
l1To2026.push(l2026);
l1To2026.forEach((l, i) => {
    if (i === 0) return;
    l.getCoordinates(l1To2026[i - 1], l2, l3);
})

console.log("Part 2", `${l2026.x},${l2026.y}`);
