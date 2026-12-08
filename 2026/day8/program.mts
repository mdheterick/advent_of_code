import { fetchInput } from "../../fetchInput.js";

const data = await fetchInput(2026, 8);

const example = `Seed: abcde
Password start: 60
Password length: 8`;

const runData = data;

const lines = runData.split("\n");
const seed = lines[0].split("Seed: ")[1];
const _start = Number(lines[1].split("start: ")[1]);
const _length = Number(lines[2].split("length: ")[1]);

function reverseString(str: string) {
    let ret = "";
    for (let i = str.length - 1; i >= 0; i--) {
        ret += str[i];
    }
    return ret;
}

function runStep(code: string, num: number) {
    const section = code.slice(num - 1, num + num - 1);
    return code + reverseString(section);
}

function calcNeededSteps(start: number, length: number) {
    let step = 1;
    while ((seed.length + (step * step - step) / 2) < start + length) {
        step++;
    }
    return step;
}

function runCode(start: number, length: number) {
    let current = seed;
    let step = 1;
    const neededSteps = calcNeededSteps(start, length);
    while (current.length < (2 * neededSteps + seed.length)) {
        current = runStep(current, step);
        step++;
    }
    let newStart = start - seed.length - (neededSteps * neededSteps - neededSteps) / 2;
    const section = reverseString(current.slice(neededSteps - 1, 2 * neededSteps - 1))
    return section.slice(newStart, newStart + length);
}

console.log("Part 1", runCode(_start, _length));

console.log("Part 2", runCode(_start + 100000000000000, _length));
