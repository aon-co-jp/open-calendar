use rjson::{parse_light_secure, quote_json, LightLimits, LightValue};
use std::{
    fs,
    io::{self, Read},
};

pub fn check() {
    let update = std::env::args().nth(1).as_deref() == Some("--update");
    let path = "data/holidays.rjson";
    let text = if update {
        let mut rows = String::new();
        io::stdin().take(512001).read_to_string(&mut rows).unwrap();
        assert!(rows.len() <= 512000);
        let fields: Vec<_> = rows
            .lines()
            .map(|line| {
                let (key, value) = line.split_once('\t').expect("date and holiday");
                format!("  {}: {}", quote_json(key), quote_json(value))
            })
            .collect();
        format!("{{\n{}\n}}\n", fields.join(",\n"))
    } else {
        fs::read_to_string(path).unwrap()
    };
    let doc = parse_light_secure(
        &text,
        &LightLimits {
            max_bytes: 512000,
            max_depth: 2,
        },
    )
    .unwrap();
    let LightValue::Object(fields) = doc else {
        panic!("invalid holidays")
    };
    assert!(fields.len() >= 1067);
    let mut prev = String::new();
    for (date, name) in fields {
        assert!(
            date > prev
                && date.len() == 10
                && date.bytes().enumerate().all(|(i, b)| if i == 4 || i == 7 {
                    b == b'-'
                } else {
                    b.is_ascii_digit()
                })
        );
        assert!(!name.as_str().unwrap().is_empty());
        prev = date;
    }
    let output = format!(
        "const holidays = {};\nif(typeof module!=='undefined') module.exports=holidays;\n",
        text.trim()
    );
    if update {
        fs::create_dir_all("data").unwrap();
        fs::write(path, text).unwrap();
        fs::write("web/holidays.js", output).unwrap();
    } else {
        assert_eq!(fs::read_to_string("web/holidays.js").unwrap(), output);
    }
}
