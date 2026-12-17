#![forbid(unsafe_code)]
use rhtml5::{tokenize, Token, TokenSink};
use std::collections::HashSet;

#[derive(Default)]
struct Page {
    ids: HashSet<String>,
    scripts: Vec<String>,
}
impl TokenSink for Page {
    fn process_token(&mut self, token: Token) {
        if let Token::StartTag { name, attrs, .. } = token {
            for attr in attrs {
                if attr.name == "id" {
                    assert!(self.ids.insert(attr.value.clone()), "duplicate id");
                }
                if name == "script" && attr.name == "src" {
                    self.scripts.push(attr.value);
                }
            }
        }
    }
}
mod holidays;
fn main() {
    holidays::check();
    let mut page = Page::default();
    tokenize(include_str!("../web/index.html"), &mut page);
    assert_eq!(
        page.scripts,
        [
            "holidays.js",
            "update.js",
            "dates.js",
            "layout.js",
            "app.js",
            "sync.js"
        ]
    );
    for id in [
        "prev", "next", "language", "year", "today", "clear", "brand",
    ] {
        assert!(page.ids.contains(id), "missing {id}");
    }
}
