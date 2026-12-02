use std::fs;
use std::io;

use std::collections::HashMap;

#[allow(dead_code)]
fn example_input() -> io::Result<String> {
    Ok("57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76".to_string())
}

fn read_input() -> io::Result<String> {
    let data = fs::read_to_string("./2026_1.input.txt")?;
    Ok(data.replace("\r", ""))
}

fn main() -> io::Result<()> {
    let raw_data = read_input()?;
    let data = raw_data.split("\n");
    let mut map: HashMap<&str, i32> = HashMap::new();
    for val in data {
        let count = map.get(val).unwrap_or(&0);
        map.insert(val, count + 1);
    }

    let mut entries: Vec<(&str, i32)> = map.into_iter().collect();
    entries.sort_by_key(|entry| entry.1);

    let lowest: i32 = entries.iter().take(3).map(|entry| entry.0.parse::<i32>().unwrap()).product();
    let highest: i32 = entries.iter().rev().take(3).map(|entry| entry.0.parse::<i32>().unwrap()).product();

    println!("{highest} {lowest}");

    Ok(())
}
