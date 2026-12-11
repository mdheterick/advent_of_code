import { fetchInput } from "../../fetchInput.js";
import { sum } from "../../utils.js";

const data = await fetchInput(2026, 11);

const example = `acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359`;

const runData = data;

class Computer {
    acc: number;
    constructor(init: number) {
        this.acc = init;
    }

    runInstruction(ins: string) {
        const [, body] = ins.split(" = ");
        const [instruction, condition] = body.split(" if ");
        if (condition) {
            if (condition.includes(" > ")) {
                const [, operand] = condition.split(" > ");
                if (this.acc <= Number(operand)) {
                    return;
                }
            }
            else if (condition.includes(" < ")) {
                const [, operand] = condition.split(" < ");
                if (this.acc >= Number(operand)) {
                    return;
                }
            }
        }
        if (instruction.includes(" + ")) {
            const [, operand] = instruction.split(" + ");
            this.acc += Number(operand);
        }
        else if (instruction.includes(" - ")) {
            const [operand, ] = instruction.split(" - ");
            this.acc = Number(operand) - this.acc;
        }
        else {
            throw new Error(`Unexpected instruction ${ins}`);
        }
    }
}


function runSequence(input: number) {
    const computer = new Computer(input);

    for (const ins of runData.split("\n")) {
        computer.runInstruction(ins);
    }
    return computer.acc;
}

console.log("Part 1", runSequence(2026));

class Range {
    min: number;
    max: number;
    constructor(min: number, max: number) {
        this.min = min;
        this.max = max;
    }

    static fromSerialise(serialised: string) {
        const [min, max] = serialised.split(",");
        return new Range(Number(min), Number(max));
    }

    serialise() {
        return `${this.min},${this.max}`;
    }

    applyInstruction(ins: string) {
        const parsed = parseInstruction(ins);
        let ranges: Array<Range> = [this]
        if (parsed.condition) {
            if (parsed.condition.operator === ">" && this.min > parsed.condition.operand) {
                this.applyInstructionValue(parsed);
            }
            else if (parsed.condition.operator === "<" && this.max < parsed.condition.operand) {
                this.applyInstructionValue(parsed);
            }
            else if (this.needSplit(parsed.condition)) {
                ranges = this.split(parsed.condition.operand, parsed.condition.operator);
                if (parsed.condition.operator === ">") {
                    ranges[1].applyInstructionValue(parsed);
                }
                else {
                    ranges[0].applyInstructionValue(parsed);
                }
            }
        }
        else {
            this.applyInstructionValue(parsed);
        }
        return ranges;
    }

    applyInstructionValue(parsed: {offset: number, orientation: number}) {
        const a = parsed.offset + this.min * parsed.orientation;
        const b = parsed.offset + this.max * parsed.orientation;
        this.min = Math.max(Number.MIN_SAFE_INTEGER, Math.min(a, b));
        this.max = Math.min(Number.MAX_SAFE_INTEGER, Math.max(a, b));
    }

    needSplit(condition: NonNullable<InstructionMeta["condition"]>) {
        if (condition.operator === "<") {
            return this.min < condition.operand && this.max >= condition.operand;
        }
        else if (condition.operator === ">") {
            return this.max > condition.operand && this.min <= condition.operand;
        }
        console.log(this, condition)
        throw new Error("how did I get here");
    }

    split(at: number, direction: string) {
        let offset = 0;
        if (direction === ">") {
            offset = 1
        }
        else {
            offset = 0;
        }
        const ranges = [
            new Range(this.min, at + offset - 1),
            new Range(at + offset, this.max)
        ];
        return ranges
    }

    test(target: number) {
        return this.min <= target && this.max >= target;
    }
}

type InstructionMeta = {
    condition: null | {
        operator: string,
        operand: number
    },
    offset: number,
    orientation: number
}


function parseInstruction(ins: string) {
    const ret: InstructionMeta = {
        condition: null,
        offset: 0,
        orientation: 1
    };
    const [, body] = ins.split(" = ");
    const [instruction, condition] = body.split(" if ");
    if (condition) {
        if (condition.includes(" > ")) {
            const [, operand] = condition.split(" > ");
            ret.condition = {
                operator: ">",
                operand: Number(operand)
            }
        }
        else if (condition.includes(" < ")) {
            const [, operand] = condition.split(" < ");
            ret.condition = {
                operator: "<",
                operand: Number(operand)
            }
        }
    }
    if (instruction.includes(" + ")) {
        const [, operand] = instruction.split(" + ");
        ret.offset = Number(operand);
    }
    else if (instruction.includes(" - ")) {
        const [operand, ] = instruction.split(" - ");
        ret.offset = Number(operand)
        ret.orientation = -1;
    }
    else {
        throw new Error(`Unexpected instruction ${ins}`);
    }
    return ret;
}

// function invertInstruction(target: number, _ins: string) {
//     const ins = parseInstruction(_ins);
//     let inputs: Array<number> = [];
//     const inverse = ins.orientation * (target - ins.offset);
//     inputs.push(inverse);
//     inputs.push(target);
//     return inputs.filter(i => {
//         const c = new Computer(i);
//         c.runInstruction(_ins)
//         return c.acc === target;
//     })
// }

// const instructions = runData.split("\n");

// function search(target: number, insIndex: number): number {
//     if (insIndex === -1) {
//         return 1;
//     }
//     const inputs = invertInstruction(target, instructions[insIndex]);
//     return sum(inputs.map(i => search(i, insIndex - 1)).flat());
// }

// const search = memoise(_search);

const fullRange = new Range(Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
let rangeCounts = {
    [fullRange.serialise()]: 1
};

for (const ins of runData.split("\n")) {
    const newCount: Record<string, number> = {};
    for (const [rs, count] of Object.entries(rangeCounts)) {
        const range = Range.fromSerialise(rs);
        const newRanges = range.applyInstruction(ins);
        newRanges.forEach(nr => {
            const current = newCount[nr.serialise()] ?? 0;
            newCount[nr.serialise()] = current + count;
        });
    }
    rangeCounts = newCount;
}

console.log("Part 2", sum(Object.entries(rangeCounts).filter(([rs,]) => Range.fromSerialise(rs).test(2026)).map(([,count]) => count)))
