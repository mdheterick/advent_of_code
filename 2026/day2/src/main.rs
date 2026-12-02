use std::fs;

use std::collections::HashMap;


fn read_input() -> String {
    fs::read_to_string("./2026_2.input.txt").expect("couldn't read input file")
}

fn clamp(val: i32, low: i32, high: i32) -> i32 {
    let mut _val = val;
    while _val < low {
        _val += high;
    }
    while _val > high {
        _val -= high;
    }
    _val
}

fn run_program(program: String, seq_map: HashMap<char, i32>) -> i32 {
    let mut ops: Vec<char> = program.chars().collect();
    ops.insert(0, 'r');
    let mut dist = 0;
    for i in 1..ops.len() {
        let current = ops[i - 1];
        let next = ops[i];
        let diff = seq_map.get(&next).expect("op not found in seq_map") - seq_map.get(&current).expect("op not found in seq_map");
        dist += clamp(diff, 1, 6);
    }
    dist
}

fn run_part2(program: String, seq_map: HashMap<char, i32>) -> i32 {
    let mut ops: Vec<char> = program.chars().collect();
    ops.sort_by(|a, b| seq_map.get(b).expect("").cmp(seq_map.get(a).expect("")));
    run_program(ops.iter().collect(), seq_map)
}

fn main() {
    let raw_data = read_input();

    let seq_index1 = HashMap::from([
        ('r', 0),
        ('o', 1),
        ('y', 2),
        ('g', 3),
        ('b', 4),
        ('v', 5),
    ]);
    let part1 = run_program(raw_data.clone(), seq_index1);
    println!("Part 1 {part1}");

    let seq_index2 = HashMap::from([
        ('r', 6),
        ('o', 1),
        ('y', 2),
        ('g', 3),
        ('b', 4),
        ('v', 5),
    ]);
    let part2 = run_part2(raw_data.clone(), seq_index2);
    println!("Part 2 {part2}");
}
