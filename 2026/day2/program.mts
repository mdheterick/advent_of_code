import { fetchInput } from "../../fetchInput.js";

const data = await fetchInput(2026, 2);

const example = `obbvb`;
const example1 = `roygbv`;
const example2 = `vbgyor`;
const example3 = `vvvvvv`;

const example4 = `rybryb`;
const example5 = `vrvbvg`;


const runData = example;

const sequence = "roygbv".split("");
const seqIndex = sequence.reduce<Record<string, number>>((m, s, i) => {
    m[s] = i;
    return m;
}, {});

function clamp(val: number, low: number, high: number) {
    let _val = val;
    while (_val < low) _val += high;
    while (_val > high) _val -= high;
    return _val;
}

function runProgram(program: string) {
    const ops = program.split("");
    ops.unshift("r")
    let dist = 0;
    for (let i = 1; i < ops.length; i++) {
        const current = ops[i - 1];
        const next = ops[i];
        dist += clamp(seqIndex[next] - seqIndex[current], 1, 6);
    }
    return dist;
}

console.log("Part 1", runProgram(data));

seqIndex["r"] = 6;

function runPart2(program: string) {
    const ops = program.split("");
    ops.sort((a, b) => seqIndex[b] - seqIndex[a]);
    return runProgram(ops.join(""))
}

console.log("Part 2", runPart2(data));

