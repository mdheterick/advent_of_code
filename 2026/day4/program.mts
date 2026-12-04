import { fetchInput } from "../../fetchInput.js";
import { sum } from "../../utils.js";

const data = await fetchInput(2026, 4);

const example = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`;

const example2 = `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;

const runData = data;

function checkInstruction(ins: string, barcode: string) {
    const wildcardMap: Record<number, string> = {};
    for (let i = 0; i < barcode.length; i++) {
        let insBit = ins[i % ins.length];
        const barBit = barcode[i];
        if (insBit === "?") {
            // if insBit is ? then treat it as the same as barBit
            // Once a particular insBit ? has been mapped to a barBit
            // it must keep that value for the entire check
            insBit = wildcardMap[i % ins.length] || barBit;
            if (insBit === "?") {
                insBit = barBit; // from a previous ? barBit
            }
            wildcardMap[i % ins.length] = insBit;
        }
        if (barBit !== "?" && insBit !== barBit) {
            return false;
        }
    }
    return true;
}


function processBarcode(barcode: string) {
    const toTry = [""];
    while (toTry.length > 0) {
        const current = toTry.shift()!;
        if (current.length > 0 && checkInstruction(current, barcode)) {
            return current.length;
        }
        if (current.length > barcode.length) {
            throw new Error(`too long ${current} ${barcode}`);
        }
        // lazy evaluate ?
        toTry.push(current + barcode[current.length]);
        // no need to sort as queue ends up naturally in length order
    }
}
console.log("Part 1", sum(runData.split("\n").map(processBarcode)));
console.log("Part 2", processBarcode(runData.replace(/\n/g, "")));
