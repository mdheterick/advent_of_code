import { fetchInput } from "../../fetchInput.js";

const data = await fetchInput(2026, 3);

const example = `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`;

const runData = data;

function checkSquares(grid: Array<Array<string>>, part2: boolean) {
    const height = grid.length;
    const width = grid[0].length;
    let count = 0;
    for (let y = 0; y < height ; y++) {
        for (let x = 0; x < width; x++) {
            if (grid[y][x] === "#") {
                for (let dx = 1; dx < width; dx++) {
                    for (let dy = 0; dy < (part2 ? height : 1); dy++) {
                        if (grid[y + dy]?.[x + dx] === "#") {
                            if (grid[y + dx]?.[x - dy] === "#") {
                                if (grid[y + dx + dy]?.[x + dx - dy] === "#") {
                                    count++;
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    return count;
}

console.log("Part 1", checkSquares(runData.split("\n").map(r => r.split("")), false));
console.log("Part 2", checkSquares(runData.split("\n").map(r => r.split("")), true));
