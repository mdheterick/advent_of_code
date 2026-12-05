import { fetchInput } from "../../fetchInput.js";
import { sum } from "../../utils.js";

const data = await fetchInput(2026, 5);

const example = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

const runData = data;

class Value {
    value: number;
    constructor() {
        this.value = 0;
    }

    checkMaxLength(next: number) {
        return next > 9999 ? this.value : next;
    }

    append(num: number) {
        if (this.value === 0) {
            this.value = num;
        }
        else {
            this.value = this.checkMaxLength(this.value * 10 + num);
        }
    }

    mult(num: number) {
        this.value = this.checkMaxLength(this.value * num);
    }

    div(num: number) {
        this.value = Math.floor(this.value / num);
    }

    replace(from: number, to: number) {
        let str = String(this.value);
        str = str.replace(new RegExp(`${from}`, "g"), String(to));
        this.value = this.checkMaxLength(Number(str));
    }

    oct() {
        this.value = this.checkMaxLength(Number(this.value.toString(8)));
    }

    backspace() {
        this.value = Math.floor(this.value / 10);
    }

    runInstruction(ins: string) {
        const steps = ins.split(" ");
        this.runSteps(steps);
    }
    

    runSteps(steps: Array<string>) {
        for (const step of steps) {
            if (step[1] === "*") {
                this.mult(Number(step[2]));
            }
            else if (step[1] === "/") {
                this.div(Number(step[2]));
            }
            else if (step === "[oct]") {
                this.oct();
            }
            else if (step === "[bksp]") {
                this.backspace();
            }
            else if (step[2] === "-") { // [A->B]
                this.replace(Number(step[1]), Number(step[4]));
            }
            else {
                this.append(Number(step[1]));
            }
        }
        return this.value;
    }
}


function findNumbers(buttons: Array<string>, maximum: number) {
    const queue = [...buttons];
    const possibleNumbers = new Set();
    while (queue.length > 0) {
        const current = queue.shift()!;
        const steps = current.split(" ");
        const result = (new Value()).runSteps(steps);
        // If we've seen this value before there's no need to continue
        // the first time we saw it will discover all possible outcomes from this value
        if (!possibleNumbers.has(result)) {
            possibleNumbers.add(result);
            if (steps.length < maximum) {
                for (const button of buttons) {
                    queue.push(`${current} ${button}`);
                }
            }
        }
    }
    return sum(Array.from(possibleNumbers));
}



console.log("Part 1", findNumbers(runData.split(" "), 3));

console.log("Part 2", findNumbers(runData.split(" "), 3000));