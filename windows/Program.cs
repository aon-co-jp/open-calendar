using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;
using System.Text;
using System.Text.Json;

internal static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new CalendarWindow());
    }
}

sealed class CalendarWindow : Form
{
    const string Url = "https://calendar.example/index.html";
    const string Source = "https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv";
    const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
    readonly WebView2 view = new() { Dock = DockStyle.Fill };
    readonly NotifyIcon tray = new() { Text = "壁カレ（オープン・ソース版）", Icon = SystemIcons.Application };
    readonly System.Windows.Forms.Timer timer = new() { Interval = 86400000 };
    readonly HttpClient http = new(new HttpClientHandler { AllowAutoRedirect = false })
        { Timeout = TimeSpan.FromSeconds(20), MaxResponseContentBufferSize = 512000 };

    public CalendarWindow()
    {
        Text = "壁カレ（オープン・ソース版）";
        ClientSize = new Size(1140, 560);
        MinimumSize = new Size(365, 400);
        Controls.Add(view);
        var menu = new ContextMenuStrip();
        menu.Items.Add("表示 / Show", null, (_, _) => Restore());
        var startup = new ToolStripMenuItem("自動起動 / Start at sign-in");
        using var key = Registry.CurrentUser.OpenSubKey(RunKey);
        startup.Checked = key?.GetValue("OpenCalendar") is string;
        startup.Click += (_, _) => {
            try {
                using var run = Registry.CurrentUser.CreateSubKey(RunKey);
                if (startup.Checked) run.DeleteValue("OpenCalendar", false);
                else run.SetValue("OpenCalendar", $"\"{Application.ExecutablePath}\"");
                startup.Checked = !startup.Checked;
            } catch (Exception e) { MessageBox.Show(e.Message); }
        };
        menu.Items.Add(startup);
        menu.Items.Add("終了 / Exit", null, (_, _) => Close());
        tray.ContextMenuStrip = menu;
        tray.DoubleClick += (_, _) => Restore();
        tray.Visible = true;
        Resize += (_, _) => { if (WindowState == FormWindowState.Minimized) Hide(); };
        FormClosed += (_, _) => { tray.Dispose(); timer.Dispose(); http.Dispose(); };
        Shown += async (_, _) => {
            try {
                var profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "OpenCalendar", "WebView");
                await view.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null, profile));
                var core = view.CoreWebView2;
                core.SetVirtualHostNameToFolderMapping("calendar.example", Path.Combine(AppContext.BaseDirectory,"web"), CoreWebView2HostResourceAccessKind.DenyCors);
                core.NavigationStarting += (_, e) => e.Cancel = e.Uri != Url;
                core.NewWindowRequested += (_, e) => e.Handled = true;
                core.NavigationCompleted += async (_, e) => {
                    if (!e.IsSuccess) return;
                    if (Environment.GetCommandLineArgs().Contains("--smoke")) {
                        var count = await core.ExecuteScriptAsync("document.querySelectorAll('section').length");
                        Environment.ExitCode = count == "3" ? 0 : 1;
                        Close();
                        return;
                    }
                    await RefreshHolidays();
                    if (!IsDisposed) timer.Start();
                };
                timer.Tick += async (_, _) => await RefreshHolidays();
                core.Navigate(Url);
            } catch (Exception e) {
                Environment.ExitCode = 1;
                if (!Environment.GetCommandLineArgs().Contains("--smoke")) MessageBox.Show(e.Message);
                Close();
            }
        };
    }

    void Restore() { Show(); WindowState = FormWindowState.Normal; Activate(); }

    async Task RefreshHolidays()
    {
        try {
            Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
            var csv = Encoding.GetEncoding(932).GetString(await http.GetByteArrayAsync(Source));
            if (!IsDisposed) await view.ExecuteScriptAsync($"acceptCSV({JsonSerializer.Serialize(csv)})");
        } catch (Exception e) when (e is HttpRequestException or TaskCanceledException or ObjectDisposedException) {
            System.Diagnostics.Debug.WriteLine(e.Message);
        }
    }
}
