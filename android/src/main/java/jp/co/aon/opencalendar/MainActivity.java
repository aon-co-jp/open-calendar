package jp.co.aon.opencalendar;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
import java.net.URL;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String ROOT="https://calendar.example/";
    private final ScheduledExecutorService worker=Executors.newSingleThreadScheduledExecutor();
    private WebView view;
    private boolean started;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        view=new WebView(this);
        setContentView(view);
        view.setOnApplyWindowInsetsListener((v,insets)->{
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                         insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets;
        });
        WebSettings settings=view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req) {
                String url=req.getUrl().toString();
                if(url.startsWith(ROOT)){
                    String file=url.substring(ROOT.length());
                    if(file.matches("index[.]html|style[.]css|(app|dates|holidays|layout|update)[.]js")){
                        String mime=file.endsWith("js")?"text/javascript":file.endsWith("css")?"text/css":"text/html";
                        try {return new WebResourceResponse(mime,"UTF-8",getAssets().open(file));}
                        catch(IOException ignored){ /* refuse missing resources */ }
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
            @Override public void onPageFinished(WebView v,String url) {
                if(!started && url.equals(ROOT+"index.html")){
                    started=true;
                    worker.scheduleWithFixedDelay(MainActivity.this::refresh,0,24,TimeUnit.HOURS);
                }
            }
        });
        view.loadUrl(ROOT+"index.html");
    }

    private void refresh(){
        try {
            URL url=new URL("https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv");
            HttpsURLConnection conn=(HttpsURLConnection)url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(15000);
            try {
                if(conn.getResponseCode()!=200)return;
                try(InputStream in=conn.getInputStream()){
                    ByteArrayOutputStream out=new ByteArrayOutputStream();
                    byte[] bytes=new byte[8192];
                    int count;
                    while((count=in.read(bytes))!=-1){
                        if(out.size()+count>512000)return;
                        out.write(bytes,0,count);
                    }
                    String csv=JSONObject.quote(out.toString("Shift_JIS"));
                    runOnUiThread(()->{
                        if(!isDestroyed() && (ROOT+"index.html").equals(view.getUrl()))
                            view.evaluateJavascript("acceptCSV("+csv+")",null);
                    });
                }
            } finally {conn.disconnect();}
        } catch(IOException ignored){ /* keep offline data */ }
    }

    @Override protected void onDestroy(){
        worker.shutdownNow();
        view.destroy();
        super.onDestroy();
    }
}
