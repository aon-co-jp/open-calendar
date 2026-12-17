use async_graphql::{
    Context, EmptySubscription, Object, Request, Result as Gql, Schema, SimpleObject, Variables,
};
use axum::{
    extract::{DefaultBodyLimit, State},
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    sync::Arc,
    time::{Duration, Instant},
};
use tokio::sync::Mutex;

#[derive(Deserialize, Serialize, SimpleObject, Clone)]
struct Snapshot {
    revision: String,
    blob: String,
}
struct Store {
    key: String,
    client: reqwest::Client,
    writes: Mutex<()>,
    quota: Mutex<(Instant, u32)>,
}
impl Store {
    async fn call(&self, method: &str, id: &str, value: Option<&Snapshot>) -> Gql<Option<Value>> {
        let mut body = json!({"table":"calendar_sync","key":id});
        if let Some(snapshot) = value {
            body["value"] = json!(snapshot);
        }
        let r = self
            .client
            .post(format!(
                "http://127.0.0.1:8140/open_runo.admin.Admin/{method}"
            ))
            .header("x-api-key", &self.key)
            .header("Connect-Protocol-Version", "1")
            .json(&body)
            .send()
            .await
            .map_err(|_| "UNAVAILABLE")?;
        let status = r.status();
        let reply: Value = r.json().await.map_err(|_| "UNAVAILABLE")?;
        if method == "DbGet" && status == 404 && reply["code"] == "not_found" {
            return Ok(None);
        }
        if !status.is_success() {
            return Err("UNAVAILABLE".into());
        }
        Ok(Some(reply))
    }
    async fn read(&self, id: &str) -> Gql<Option<Snapshot>> {
        match self.call("DbGet", id, None).await? {
            None => Ok(None),
            Some(v) => Ok(Some(
                serde_json::from_value(v["value"].clone()).map_err(|_| "INVALID_RECORD")?,
            )),
        }
    }
}
struct Account(String);
struct Query;
#[Object]
impl Query {
    async fn calendar(&self, ctx: &Context<'_>) -> Gql<Option<Snapshot>> {
        ctx.data::<Arc<Store>>()?
            .read(&ctx.data::<Account>()?.0)
            .await
    }
}
struct Mutation;
#[Object]
impl Mutation {
    async fn save(&self, ctx: &Context<'_>, expected: String, blob: String) -> Gql<String> {
        if !(40..=65536).contains(&blob.len())
            || !blob
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || b"+/=".contains(&b))
        {
            return Err("INVALID_BLOB".into());
        }
        let id = &ctx.data::<Account>()?.0;
        let db = ctx.data::<Arc<Store>>()?;
        let _lock = db.writes.lock().await;
        let old = db.read(id).await?;
        if old.as_ref().map(|s| s.revision.as_str()).unwrap_or("") != expected {
            return Err("CONFLICT".into());
        }
        let revision = format!("{:x}", Sha256::digest(blob.as_bytes()));
        let record = Snapshot {
            revision: revision.clone(),
            blob,
        };
        let saved = db
            .call("DbPut", id, Some(&record))
            .await?
            .ok_or("UNAVAILABLE")?;
        if saved["value"] != json!(record) {
            return Err("UNAVAILABLE".into());
        }
        Ok(revision)
    }
    async fn remove(&self, ctx: &Context<'_>, expected: String) -> Gql<bool> {
        let id = &ctx.data::<Account>()?.0;
        let db = ctx.data::<Arc<Store>>()?;
        let _lock = db.writes.lock().await;
        if db.read(id).await?.map(|s| s.revision) != Some(expected) {
            return Err("CONFLICT".into());
        }
        Ok(db
            .call("DbDelete", id, None)
            .await?
            .is_some_and(|v| v["deleted"] == true))
    }
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Trusted {
    id: String,
    variables: Value,
}
type Graph = Schema<Query, Mutation, EmptySubscription>;
#[derive(Clone)]
struct App {
    graph: Graph,
    store: Arc<Store>,
}
async fn graphql(
    State(app): State<App>,
    headers: HeaderMap,
    Json(op): Json<Trusted>,
) -> Result<Response, StatusCode> {
    let header = |key: &str| headers.get(key).and_then(|v| v.to_str().ok()).unwrap_or("");
    if header("origin") != "https://easy-web.tokyo" {
        return Err(StatusCode::FORBIDDEN);
    }
    let token = header("x-calendar-token");
    if token.len() != 64 || !token.bytes().all(|c| c.is_ascii_hexdigit()) {
        return Err(StatusCode::UNAUTHORIZED);
    }
    let doc=match op.id.as_str(){
 "CalendarRead"=>"query CalendarRead { calendar { revision blob } }",
 "CalendarSave"=>"mutation CalendarSave($expected:String!,$blob:String!){ save(expected:$expected,blob:$blob) }",
 "CalendarRemove"=>"mutation CalendarRemove($expected:String!){ remove(expected:$expected) }",
 _=>return Err(StatusCode::BAD_REQUEST)};
    {
        let mut q = app.store.quota.lock().await;
        if q.0.elapsed() >= Duration::from_secs(60) {
            *q = (Instant::now(), 0)
        }
        if q.1 >= 120 {
            return Err(StatusCode::TOO_MANY_REQUESTS);
        }
        q.1 += 1;
    }
    let account = Account(format!("{:x}", Sha256::digest(token.as_bytes())));
    let reply = app
        .graph
        .execute(
            Request::new(doc)
                .variables(Variables::from_json(op.variables))
                .data(account),
        )
        .await;
    Ok(([("cache-control", "no-store")], Json(reply)).into_response())
}
async fn page(uri: axum::http::Uri) -> Response {
    let name = match uri.path() {
        "/" => "index.html",
        p => p.trim_start_matches('/'),
    };
    let mime = match name {
        "index.html" => "text/html; charset=utf-8",
        "style.css" => "text/css; charset=utf-8",
        "app.js" | "layout.js" | "holidays.js" | "dates.js" | "update.js" | "sync.js" => {
            "text/javascript; charset=utf-8"
        }
        _ => return StatusCode::NOT_FOUND.into_response(),
    };
    let Ok(mut data) = std::fs::read_to_string(format!("web/{name}")) else {
        return StatusCode::NOT_FOUND.into_response();
    };
    if name == "index.html" {
        data = data
            .replace("src=\"", "src=\"/open-calendar/")
            .replace("href=\"", "href=\"/open-calendar/");
    }
    ([("content-type",mime),("cache-control","no-store"),("x-content-type-options","nosniff"),("referrer-policy","no-referrer"),("content-security-policy","default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")],data).into_response()
}
#[tokio::main(worker_threads = 2)]
async fn main() {
    let key = std::env::var("OPEN_RUNO_SERVICE_API_KEY").expect("Gateway key missing");
    assert!(!key.is_empty());
    let store = Arc::new(Store {
        key,
        client: reqwest::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(Duration::from_secs(5))
            .build()
            .unwrap(),
        writes: Mutex::new(()),
        quota: Mutex::new((Instant::now(), 0)),
    });
    let graph = Schema::build(Query, Mutation, EmptySubscription)
        .data(store.clone())
        .finish();
    let app = Router::new()
        .route("/graphql", post(graphql))
        .fallback(get(page))
        .layer(DefaultBodyLimit::max(70000))
        .with_state(App { graph, store });
    axum::serve(
        tokio::net::TcpListener::bind("127.0.0.1:18192")
            .await
            .unwrap(),
        app,
    )
    .await
    .unwrap();
}
