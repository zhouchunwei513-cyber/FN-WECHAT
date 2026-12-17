// WxAssist.cs —— DSH 独立微信助手（Windows 本机，单文件 exe，不依赖 FNOS 客户端）
// 功能：①本机剪贴板 → 微信（文字/图片/文件）②微信 → 本机剪贴板（文字/图片/文件）
//      ③本机中转目录 ④传输列表 + 进度条 ⑤托盘常驻
// 目标框架：.NET Framework 4.0（WinForms + HttpWebRequest），C# 4 语法（无 async/await）
using System;
using System.Collections.Generic;
using System.Collections.Specialized;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

namespace WxAssist
{
    // ---------------- 极简 JSON ----------------
    public class JVal
    {
        public string Kind;            // obj arr str num bool null
        public Dictionary<string, JVal> Obj;
        public List<JVal> Arr;
        public string Str;
        public double Num;
        public bool Bool;

        public static JVal Parse(string s)
        {
            int i = 0;
            JVal v = ParseVal(s, ref i);
            return v;
        }
        static void SkipWs(string s, ref int i) { while (i < s.Length && char.IsWhiteSpace(s[i])) i++; }
        static JVal ParseVal(string s, ref int i)
        {
            SkipWs(s, ref i);
            if (i >= s.Length) return null;
            char c = s[i];
            if (c == '{')
            {
                var v = new JVal(); v.Kind = "obj"; v.Obj = new Dictionary<string, JVal>();
                i++; SkipWs(s, ref i);
                if (i < s.Length && s[i] == '}') { i++; return v; }
                while (i < s.Length)
                {
                    SkipWs(s, ref i);
                    if (i < s.Length && s[i] == '"')
                    {
                        string k = ParseStr(s, ref i);
                        SkipWs(s, ref i);
                        if (i < s.Length && s[i] == ':') i++;
                        JVal val = ParseVal(s, ref i);
                        v.Obj[k] = val;
                    }
                    SkipWs(s, ref i);
                    if (i < s.Length && s[i] == ',') { i++; continue; }
                    if (i < s.Length && s[i] == '}') { i++; break; }
                    i++; break;
                }
                return v;
            }
            if (c == '[')
            {
                var v = new JVal(); v.Kind = "arr"; v.Arr = new List<JVal>();
                i++; SkipWs(s, ref i);
                if (i < s.Length && s[i] == ']') { i++; return v; }
                while (i < s.Length)
                {
                    JVal val = ParseVal(s, ref i);
                    v.Arr.Add(val);
                    SkipWs(s, ref i);
                    if (i < s.Length && s[i] == ',') { i++; continue; }
                    if (i < s.Length && s[i] == ']') { i++; break; }
                    break;
                }
                return v;
            }
            if (c == '"') { var v = new JVal(); v.Kind = "str"; v.Str = ParseStr(s, ref i); return v; }
            if (s.Length - i >= 4 && s.Substring(i, 4) == "true") { i += 4; return new JVal { Kind = "bool", Bool = true }; }
            if (s.Length - i >= 5 && s.Substring(i, 5) == "false") { i += 5; return new JVal { Kind = "bool", Bool = false }; }
            if (s.Length - i >= 4 && s.Substring(i, 4) == "null") { i += 4; return new JVal { Kind = "null" }; }
            int st = i;
            while (i < s.Length && ("-+.0123456789eE".IndexOf(s[i]) >= 0)) i++;
            var nv = new JVal(); nv.Kind = "num";
            double.TryParse(s.Substring(st, i - st), NumberStyles.Any, CultureInfo.InvariantCulture, out nv.Num);
            return nv;
        }
        static string ParseStr(string s, ref int i)
        {
            var sb = new StringBuilder();
            i++; // skip "
            while (i < s.Length)
            {
                char c = s[i];
                if (c == '"') { i++; break; }
                if (c == '\\' && i + 1 < s.Length)
                {
                    char e = s[i + 1];
                    i += 2;
                    if (e == 'n') sb.Append('\n');
                    else if (e == 't') sb.Append('\t');
                    else if (e == 'r') sb.Append('\r');
                    else if (e == 'b') sb.Append('\b');
                    else if (e == 'f') sb.Append('\f');
                    else if (e == 'u')
                    {
                        if (i + 4 <= s.Length) { sb.Append((char)Convert.ToInt32(s.Substring(i, 4), 16)); i += 4; }
                    }
                    else sb.Append(e);
                }
                else { sb.Append(c); i++; }
            }
            return sb.ToString();
        }
        public JVal this[string k] { get { if (Obj != null && Obj.ContainsKey(k)) return Obj[k]; return null; } }
        public string S(string k) { JVal v = this[k]; return (v != null && v.Kind == "str") ? v.Str : ""; }
        public long N(string k) { JVal v = this[k]; if (v == null) return 0; if (v.Kind == "num") return (long)v.Num; if (v.Kind == "str") { long r; long.TryParse(v.Str, out r); return r; } return 0; }
        public bool B(string k) { JVal v = this[k]; return v != null && v.Kind == "bool" && v.Bool; }
        public List<string> SArr(string k)
        {
            var r = new List<string>();
            JVal v = this[k];
            if (v != null && v.Kind == "arr" && v.Arr != null)
                foreach (JVal x in v.Arr) r.Add(x.Kind == "str" ? x.Str : "");
            return r;
        }
        public List<JVal> A(string k) { JVal v = this[k]; if (v != null && v.Kind == "arr" && v.Arr != null) return v.Arr; return new List<JVal>(); }
    }

    // ---------------- 配置 ----------------
    public class Cfg
    {
        public string Host = "";
        public int Port = 6082;
        public string RelayDir = "";
        public string Token = "";
        public bool AutoSend = false;
        public bool AutoPaste = true;
        public bool AutoStart = false;
        public long LastSeq = 0;

        public static string Dir { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "WxAssist"); } }
        public static string FilePath { get { return Path.Combine(Dir, "config.json"); } }
        public static string LogPath { get { return Path.Combine(Dir, "wxassist.log"); } }

        public static Cfg Load()
        {
            var c = new Cfg();
            try
            {
                if (File.Exists(FilePath))
                {
                    JVal j = JVal.Parse(File.ReadAllText(FilePath, Encoding.UTF8));
                    if (j != null && j.Kind == "obj")
                    {
                        c.Host = j.S("host"); if (c.Host == "") c.Host = j.S("Host");
                        long p = j.N("port"); if (p > 0) c.Port = (int)p;
                        c.RelayDir = j.S("relayDir"); if (c.RelayDir == "") c.RelayDir = j.S("RelayDir");
                        c.Token = j.S("token"); if (c.Token == "") c.Token = j.S("Token");
                        c.AutoSend = j.B("autoSend"); c.AutoPaste = j.B("autoPaste"); c.AutoStart = j.B("autoStart");
                        c.LastSeq = j.N("lastSeq");
                    }
                }
            }
            catch (Exception ex) { Log("cfg load: " + ex.Message); }
            if (c.Host == "") c.Host = AutoDetectHost();
            if (c.RelayDir == "") c.RelayDir = DefaultRelayDir();
            return c;
        }
        public void Save()
        {
            try
            {
                Directory.CreateDirectory(Dir);
                var sb = new StringBuilder();
                sb.Append("{");
                sb.Append("\"host\":\"" + Esc(Host) + "\",");
                sb.Append("\"port\":" + Port + ",");
                sb.Append("\"relayDir\":\"" + Esc(RelayDir) + "\",");
                sb.Append("\"token\":\"" + Esc(Token) + "\",");
                sb.Append("\"autoSend\":" + (AutoSend ? "true" : "false") + ",");
                sb.Append("\"autoPaste\":" + (AutoPaste ? "true" : "false") + ",");
                sb.Append("\"autoStart\":" + (AutoStart ? "true" : "false") + ",");
                sb.Append("\"lastSeq\":" + LastSeq);
                sb.Append("}");
                File.WriteAllText(FilePath, sb.ToString(), new UTF8Encoding(false));
            }
            catch (Exception ex) { Log("cfg save: " + ex.Message); }
        }
        public static string Esc(string s)
        {
            if (s == null) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "\\r").Replace("\n", "\\n");
        }
        public static string DefaultRelayDir()
        {
            try
            {
                string dl = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
                if (!Directory.Exists(dl)) dl = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                return Path.Combine(dl, "微信助手");
            }
            catch { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "微信助手"); }
        }
        // 从 FNOS 客户端设置里找 NAS 直连地址（跳过 FNID 域名，它不通容器端口）
        public static string AutoDetectHost()
        {
            try
            {
                string p = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "fnos-client", "settings.json");
                if (File.Exists(p))
                {
                    var re = new System.Text.RegularExpressions.Regex("\"(?:origin|href)\"\\s*:\\s*\"(https?://[^\"]+)\"");
                    foreach (System.Text.RegularExpressions.Match m in re.Matches(File.ReadAllText(p, Encoding.UTF8)))
                    {
                        try
                        {
                            var u = new Uri(m.Groups[1].Value);
                            if (!u.Host.EndsWith("fnos.net", StringComparison.OrdinalIgnoreCase)) return u.Host;
                        }
                        catch { }
                    }
                }
            }
            catch { }
            return "100.106.124.125";
        }
        public string BaseUrl { get { return "http://" + Host + ":" + Port; } }
        public static void Log(string msg)
        {
            try
            {
                Directory.CreateDirectory(Dir);
                File.AppendAllText(LogPath, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " " + msg + "\r\n", new UTF8Encoding(false));
            }
            catch { }
        }
    }

    // ---------------- v5.8（小欧 / D1 / AC-31）：与飞牛客户端内置 bridge 的并发协调（让位） ----------------
    // bridge 在跑时每 20s 往 %TEMP%\fnos-wechat-bridge.alive 写一次时间戳（JS Date.now() 毫秒）。
    // 本助手检测到时间戳「新鲜」（<45s 内刷新）就自动让位：停掉本机剪贴板轮询与下行拉取，
    // 不双写本机剪贴板、不抢中转目录（复用 bridge 的 relayDir）。
    // 判活看时间戳新鲜度而不是文件存在——bridge 异常退出后残留文件不会被误判为仍在运行
    // （bridge 侧已在退出时删心跳文件，见 wechat-bridge.js stopAliveHeartbeat / main.js before-quit）。
    public static class BridgeGate
    {
        public const int FreshMs = 45000;   // bridge 写盘周期 20s：45s 未刷新视为它已停
        static DateTime lastCheck = DateTime.MinValue;
        static bool cached = false;
        const int CacheMs = 3000;           // PollClip 700ms 一轮太密，3s 查一次盘足够

        public static string AliveFile { get { return Path.Combine(Path.GetTempPath(), "fnos-wechat-bridge.alive"); } }

        public static bool Alive()
        {
            DateTime now = DateTime.UtcNow;
            if (lastCheck != DateTime.MinValue && (now - lastCheck).TotalMilliseconds < CacheMs) return cached;
            lastCheck = now;
            bool ok = false;
            try
            {
                string p = AliveFile;
                if (File.Exists(p))
                {
                    string s = (File.ReadAllText(p, Encoding.UTF8) ?? "").Trim();
                    long ms = 0;
                    if (long.TryParse(s, out ms) && ms > 0)
                    {
                        // bridge 写的是 JS Date.now()（UTC 毫秒）
                        DateTime ts = new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc).AddMilliseconds(ms);
                        ok = (DateTime.UtcNow - ts).TotalMilliseconds < FreshMs;
                    }
                    else
                    {
                        // 内容损坏时兜底看文件修改时间
                        ok = (DateTime.UtcNow - File.GetLastWriteTimeUtc(p)).TotalMilliseconds < FreshMs;
                    }
                }
            }
            catch { ok = false; }
            cached = ok;
            return ok;
        }

        // 尽力读 bridge 的中转目录（wechat-bridge.json，Electron userData 下的几个候选位置）。
        // 找到就复用：两个工具落同一个目录，用户在客户端助手面板看到的就是这里存的文件（AC-31 中转目录协调）。
        public static string TryReadBridgeRelayDir()
        {
            try
            {
                string appData = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData);
                string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
                string[] cands = new string[]
                {
                    Path.Combine(appData, "FNOS", "wechat-bridge.json"),
                    Path.Combine(appData, "fnos-desktop", "wechat-bridge.json"),
                    Path.Combine(appData, "fnos-client", "wechat-bridge.json"),
                    Path.Combine(localAppData, "FNOS", "wechat-bridge.json"),
                };
                foreach (string p in cands)
                {
                    try
                    {
                        if (!File.Exists(p)) continue;
                        string txt = File.ReadAllText(p, Encoding.UTF8);
                        var re = new System.Text.RegularExpressions.Regex("\"relayDir\"\\s*:\\s*\"([^\"]+)\"");
                        var m = re.Match(txt);
                        if (m.Success && m.Groups[1].Value.Trim() != "") return m.Groups[1].Value.Replace("\\\\", "\\");
                    }
                    catch { }
                }
            }
            catch { }
            return "";
        }
    }

    // ---------------- HTTP ----------------
    public class Http
    {
        public static byte[] Get(string url, string token, int timeoutMs)
        {
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.Timeout = timeoutMs; req.ReadWriteTimeout = timeoutMs * 2;
            req.Proxy = null;
            if (!string.IsNullOrEmpty(token)) req.Headers["X-Token"] = token;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var st = resp.GetResponseStream())
            using (var ms = new MemoryStream())
            {
                var buf = new byte[65536]; int n;
                while ((n = st.Read(buf, 0, buf.Length)) > 0) ms.Write(buf, 0, n);
                return ms.ToArray();
            }
        }
        public static string GetStr(string url, string token, int timeoutMs)
        {
            return Encoding.UTF8.GetString(Get(url, token, timeoutMs));
        }
        public static byte[] Post(string url, byte[] body, string ctype, string token, int timeoutMs, Action<long, long> progress)
        {
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.Method = "POST";
            req.Timeout = timeoutMs; req.ReadWriteTimeout = timeoutMs * 4;
            req.Proxy = null;
            req.ContentType = ctype ?? "application/octet-stream";
            if (!string.IsNullOrEmpty(token)) req.Headers["X-Token"] = token;
            long total = body == null ? 0 : body.Length;
            req.ContentLength = total;
            if (total > 0)
            {
                using (var st = req.GetRequestStream())
                {
                    int off = 0, chunk = 65536;
                    while (off < body.Length)
                    {
                        int n = Math.Min(chunk, body.Length - off);
                        st.Write(body, off, n);
                        off += n;
                        if (progress != null) progress(off, total);
                    }
                }
            }
            else req.ContentLength = 0;
            try
            {
                using (var resp = (HttpWebResponse)req.GetResponse())
                using (var st = resp.GetResponseStream())
                using (var ms = new MemoryStream())
                {
                    var buf = new byte[65536]; int n;
                    while ((n = st.Read(buf, 0, buf.Length)) > 0) ms.Write(buf, 0, n);
                    return ms.ToArray();
                }
            }
            catch (WebException wex)
            {
                var r = wex.Response as HttpWebResponse;
                if (r != null)
                {
                    using (var st = r.GetResponseStream())
                    using (var sr = new StreamReader(st, Encoding.UTF8))
                        return Encoding.UTF8.GetBytes(sr.ReadToEnd());
                }
                throw;
            }
        }
        public static void DownloadToFile(string url, string token, string destPath, int timeoutMs, Action<long, long> progress)
        {
            var req = (HttpWebRequest)WebRequest.Create(url);
            req.Timeout = timeoutMs; req.ReadWriteTimeout = timeoutMs * 4;
            req.Proxy = null;
            if (!string.IsNullOrEmpty(token)) req.Headers["X-Token"] = token;
            string tmp = destPath + ".part";
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var st = resp.GetResponseStream())
            using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write))
            {
                long total = resp.ContentLength;
                var buf = new byte[65536]; int n; long got = 0;
                while ((n = st.Read(buf, 0, buf.Length)) > 0)
                {
                    fs.Write(buf, 0, n); got += n;
                    if (progress != null) progress(got, total);
                }
            }
            if (File.Exists(destPath)) File.Delete(destPath);
            File.Move(tmp, destPath);
        }
    }

    // ---------------- 传输行 ----------------
    public class Xfer
    {
        public DateTime Ts;
        public string Dir;     // 上行 / 下行
        public string Name;
        public long Size;
        public string Status;
        public string LocalPath;
    }

    public class MainForm : Form
    {
        Cfg cfg;
        // 顶部
        TextBox tHost, tPort, tRelay;
        CheckBox cbAutoSend, cbAutoPaste, cbAutoStart;
        Button bSave, bTest;
        // 左：本机剪贴板
        Label lbClipKind, lbClipInfo;
        TextBox tbPreview;
        Button bSendText, bSendFile, bRefreshClip;
        RichTextBox tbDrop;
        // 右：传输
        ListView lv;
        Button bSaveAs, bOpen, bReveal, bRelayDir;
        // 底部
        ProgressBar pb;
        Label lbStatus;
        RichTextBox tbLog;
        NotifyIcon tray;
        System.Windows.Forms.Timer tClip, tPull;
        string clipSig = "";
        string clipKind = "none";
        string clipText = "";
        Image clipImage = null;
        string[] clipFiles = new string[0];
        long lastSeq = 0;
        public int cliRc = -1;
        bool suppressClip = false;
        readonly object lk = new object();
        List<Xfer> xfers = new List<Xfer>();

        public MainForm()
        {
            cfg = Cfg.Load();
            lastSeq = cfg.LastSeq;
            BuildUi();
            StartWatchers();
            Log2("启动：NAS=" + cfg.BaseUrl + "  中转目录=" + cfg.RelayDir);
        }

        void Log2(string s)
        {
            try { if (tbLog != null) tbLog.AppendText(DateTime.Now.ToString("HH:mm:ss") + " " + s + "\n"); } catch { }
            Cfg.Log(s);
        }

        void BuildUi()
        {
            Text = "微信助手（独立版）v1.0";
            Width = 1080; Height = 700;
            StartPosition = FormStartPosition.CenterScreen;
            Font = new Font("Microsoft YaHei UI", 9f);
            BackColor = Color.FromArgb(24, 26, 32);
            ForeColor = Color.Gainsboro;

            var top = new Panel { Dock = DockStyle.Top, Height = 82, Padding = new Padding(10) };
            Controls.Add(top);
            var l1 = new Label { Text = "NAS 地址", Left = 10, Top = 12, Width = 64, ForeColor = Color.Silver };
            tHost = new TextBox { Left = 78, Top = 9, Width = 170, Text = cfg.Host };
            var l2 = new Label { Text = "端口", Left = 258, Top = 12, Width = 40, ForeColor = Color.Silver };
            tPort = new TextBox { Left = 298, Top = 9, Width = 60, Text = cfg.Port.ToString() };
            var l3 = new Label { Text = "本机中转目录", Left = 372, Top = 12, Width = 88, ForeColor = Color.Silver };
            tRelay = new TextBox { Left = 462, Top = 9, Width = 330, Text = cfg.RelayDir };
            var bBrowse = new Button { Text = "浏览…", Left = 796, Top = 8, Width = 62 };
            bBrowse.Click += (s, e) => { using (var d = new FolderBrowserDialog()) { if (d.ShowDialog() == DialogResult.OK) tRelay.Text = d.SelectedPath; } };
            bSave = new Button { Text = "保存", Left = 864, Top = 8, Width = 60 };
            bSave.Click += (s, e) => SaveCfg();
            bTest = new Button { Text = "测试连接", Left = 930, Top = 8, Width = 82 };
            bTest.Click += (s, e) => TestConn();
            cbAutoSend = new CheckBox { Text = "本机复制后自动发到微信（默认关闭，手动点发送）", Left = 78, Top = 44, Width = 330, Checked = cfg.AutoSend, ForeColor = Color.Gainsboro };
            cbAutoPaste = new CheckBox { Text = "微信里的复制自动写入本机剪贴板", Left = 416, Top = 44, Width = 280, Checked = cfg.AutoPaste, ForeColor = Color.Gainsboro };
            cbAutoStart = new CheckBox { Text = "开机自启", Left = 704, Top = 44, Width = 100, Checked = cfg.AutoStart, ForeColor = Color.Gainsboro };
            top.Controls.AddRange(new Control[] { l1, tHost, l2, tPort, l3, tRelay, bBrowse, bSave, bTest, cbAutoSend, cbAutoPaste, cbAutoStart });

            var split = new SplitContainer { Dock = DockStyle.Fill, SplitterDistance = 470, BackColor = Color.FromArgb(40, 44, 52) };
            Controls.Add(split);
            split.Panel1.Padding = new Padding(10);
            split.Panel2.Padding = new Padding(10);

            lbClipKind = new Label { Dock = DockStyle.Top, Height = 26, Text = "本机剪贴板：空", Font = new Font("Microsoft YaHei UI", 10f, FontStyle.Bold), ForeColor = Color.FromArgb(120, 200, 255) };
            lbClipInfo = new Label { Dock = DockStyle.Top, Height = 44, Text = "" };
            tbPreview = new TextBox { Dock = DockStyle.Fill, Multiline = true, ReadOnly = true, ScrollBars = ScrollBars.Vertical, BackColor = Color.FromArgb(32, 34, 40), ForeColor = Color.Gainsboro, BorderStyle = BorderStyle.FixedSingle };
            var flow = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = 74, Padding = new Padding(0, 8, 0, 0) };
            bSendText = new Button { Text = "发送文字到微信输入框", Width = 178, Height = 32 };
            bSendText.Click += (s, e) => SendClipText();
            bSendFile = new Button { Text = "作为文件发送（上传+发送）", Width = 200, Height = 32 };
            bSendFile.Click += (s, e) => SendClipFiles();
            bRefreshClip = new Button { Text = "重新读取剪贴板", Width = 140, Height = 32 };
            bRefreshClip.Click += (s, e) => { clipSig = ""; PollClip(); };
            flow.Controls.AddRange(new Control[] { bSendText, bSendFile, bRefreshClip });
            split.Panel1.Controls.Add(tbPreview);
            split.Panel1.Controls.Add(lbClipInfo);
            split.Panel1.Controls.Add(lbClipKind);
            split.Panel1.Controls.Add(flow);

            var rtop = new Panel { Dock = DockStyle.Top, Height = 40 };
            var lr = new Label { Text = "传输记录（可把文件直接拖到桌面/资源管理器）", Dock = DockStyle.Left, Width = 320, TextAlign = ContentAlignment.MiddleLeft, ForeColor = Color.Silver };
            bRelayDir = new Button { Text = "打开中转目录", Dock = DockStyle.Right, Width = 120 };
            bRelayDir.Click += (s, e) => { try { Directory.CreateDirectory(cfg.RelayDir); System.Diagnostics.Process.Start("explorer.exe", cfg.RelayDir); } catch (Exception ex) { Log2("打开目录失败: " + ex.Message); } };
            rtop.Controls.Add(lr); rtop.Controls.Add(bRelayDir);

            lv = new ListView { Dock = DockStyle.Fill, View = View.Details, FullRowSelect = true, MultiSelect = false, BackColor = Color.FromArgb(32, 34, 40), ForeColor = Color.Gainsboro };
            lv.Columns.Add("时间", 62);
            lv.Columns.Add("方向", 52);
            lv.Columns.Add("名称", 240);
            lv.Columns.Add("大小", 80);
            lv.Columns.Add("状态", 130);
            lv.ItemDrag += Lv_ItemDrag;
            lv.DoubleClick += (s, e) => OpenSelected();

            var rbottom = new FlowLayoutPanel { Dock = DockStyle.Bottom, Height = 44, Padding = new Padding(0, 6, 0, 0) };
            var bSaveAs = new Button { Text = "另存为…", Width = 100, Height = 32 };
            bSaveAs.Click += (s, e) => SaveAsSelected();
            var bOpen = new Button { Text = "打开", Width = 80, Height = 32 };
            bOpen.Click += (s, e) => OpenSelected();
            var bReveal = new Button { Text = "在文件夹中显示", Width = 140, Height = 32 };
            bReveal.Click += (s, e) => RevealSelected();
            rbottom.Controls.AddRange(new Control[] { bSaveAs, bOpen, bReveal });

            split.Panel2.Controls.Add(lv);
            split.Panel2.Controls.Add(rtop);
            split.Panel2.Controls.Add(rbottom);

            var bottom = new Panel { Dock = DockStyle.Bottom, Height = 118, Padding = new Padding(10) };
            pb = new ProgressBar { Dock = DockStyle.Top, Height = 16, Style = ProgressBarStyle.Continuous };
            lbStatus = new Label { Dock = DockStyle.Top, Height = 22, Text = "就绪", ForeColor = Color.Khaki };
            tbLog = new RichTextBox { Dock = DockStyle.Fill, ReadOnly = true, BackColor = Color.FromArgb(20, 22, 26), ForeColor = Color.DarkGray, BorderStyle = BorderStyle.FixedSingle, Font = new Font("Consolas", 8.5f) };
            bottom.Controls.Add(tbLog); bottom.Controls.Add(lbStatus); bottom.Controls.Add(pb);
            Controls.Add(bottom);

            tray = new NotifyIcon { Icon = SystemIcons.Application, Text = "微信助手（独立版）", Visible = true };
            var menu = new ContextMenuStrip();
            menu.Items.Add("显示窗口", null, (s, e) => { Show(); WindowState = FormWindowState.Normal; Activate(); });
            menu.Items.Add("打开中转目录", null, (s, e) => { try { Directory.CreateDirectory(cfg.RelayDir); System.Diagnostics.Process.Start("explorer.exe", cfg.RelayDir); } catch { } });
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("退出", null, (s, e) => { tray.Visible = false; Application.Exit(); });
            tray.ContextMenuStrip = menu;
            tray.DoubleClick += (s, e) => { Show(); WindowState = FormWindowState.Normal; Activate(); };
            Resize += (s, e) => { if (WindowState == FormWindowState.Minimized) { Hide(); tray.ShowBalloonTip(1200, "微信助手", "已缩到托盘，仍在后台同步剪贴板", ToolTipIcon.Info); } };
        }

        void Lv_ItemDrag(object sender, ItemDragEventArgs e)
        {
            try
            {
                var it = lv.SelectedItems.Count > 0 ? lv.SelectedItems[0] : null;
                if (it == null) return;
                Xfer x = it.Tag as Xfer;
                if (x == null || string.IsNullOrEmpty(x.LocalPath) || !File.Exists(x.LocalPath)) { Log2("该文件还没落到本机，不能拖"); return; }
                var d = new DataObject(DataFormats.FileDrop, new string[] { x.LocalPath });
                DoDragDrop(d, DragDropEffects.Copy);
            }
            catch (Exception ex) { Log2("拖拽失败: " + ex.Message); }
        }

        void SaveCfg()
        {
            cfg.Host = tHost.Text.Trim();
            int p; if (int.TryParse(tPort.Text.Trim(), out p) && p > 0) cfg.Port = p;
            cfg.RelayDir = tRelay.Text.Trim();
            cfg.AutoSend = cbAutoSend.Checked;
            cfg.AutoPaste = cbAutoPaste.Checked;
            cfg.AutoStart = cbAutoStart.Checked;
            cfg.Save();
            ApplyAutoStart();
            Log2("配置已保存：" + cfg.BaseUrl);
            TestConn();
        }

        void ApplyAutoStart()
        {
            try
            {
                using (var k = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", true))
                {
                    if (k == null) return;
                    if (cfg.AutoStart) k.SetValue("WxAssist", "\"" + Application.ExecutablePath + "\" --tray");
                    else k.DeleteValue("WxAssist", false);
                }
            }
            catch (Exception ex) { Log2("自启设置失败: " + ex.Message); }
        }

        void TestConn()
        {
            SetStatus("正在连接 " + cfg.BaseUrl + " …");
            pb.Style = ProgressBarStyle.Marquee;
            RunBg(() =>
            {
                try
                {
                    string s = Http.GetStr(cfg.BaseUrl + "/api/clip/state", cfg.Token, 8000);
                    JVal j = JVal.Parse(s);
                    long seq = j == null ? 0 : j.N("seq");
                    SetStatus("已连接：剪贴板通道正常（seq=" + seq + "）");
                    Log2("连接成功 " + cfg.BaseUrl);
                    if (seq > 0) PullOnce(true);
                }
                catch (Exception ex) { SetStatus("连接失败：" + ex.Message); Log2("连接失败 " + ex.Message); }
                finally { Ui(() => pb.Style = ProgressBarStyle.Continuous); }
            });
        }

        void StartWatchers()
        {
            // v5.8（小欧 / D1）：启动即做一次让位判定（bridge 在跑 → 剪贴板/下行让给客户端桥）
            BridgeYield();
            tClip = new System.Windows.Forms.Timer { Interval = 700 };
            tClip.Tick += (s, e) => PollClip();
            tClip.Start();
            tPull = new System.Windows.Forms.Timer { Interval = 2000 };
            tPull.Tick += (s, e) => { if (cbAutoPaste.Checked) PullOnce(false); };
            tPull.Start();
            PollClip();
        }

        // ---------- v5.8（小欧 / D1 / AC-31）：bridge 让位（心跳判活，带状态切换日志/提示） ----------
        bool bridgeYieldPrev = false;
        bool BridgeYield()
        {
            bool alive = BridgeGate.Alive();
            if (alive != bridgeYieldPrev)
            {
                bridgeYieldPrev = alive;
                if (alive)
                {
                    // 中转目录协调：本助手没自定义过目录时，复用 bridge 的 relayDir（同一目录、客户端面板可见）
                    try
                    {
                        string brd = BridgeGate.TryReadBridgeRelayDir();
                        if (brd != "" && cfg.RelayDir == Cfg.DefaultRelayDir())
                        {
                            cfg.RelayDir = brd;
                            cfg.Save();
                            Log2("让位：复用 bridge 中转目录 " + brd);
                        }
                    }
                    catch { }
                    Log2("让位：检测到飞牛客户端内置桥心跳（" + BridgeGate.AliveFile + "），剪贴板/下行交给客户端桥接管");
                    SetStatus("已让位给飞牛客户端内置桥（客户端微信助手运行中）——剪贴板同步由客户端接管，避免互相重复写入");
                }
                else
                {
                    Log2("恢复：内置桥心跳消失（超过 " + (BridgeGate.FreshMs / 1000) + "s 未刷新），本助手恢复剪贴板同步");
                    SetStatus("内置桥已停止，本助手恢复剪贴板同步");
                }
            }
            return alive;
        }

        // ---------- 本机剪贴板 ----------
        void PollClip()
        {
            if (suppressClip) return;
            // v5.8（小欧 / D1）：bridge 心跳存活 → 让位（不轮询/不自动发送，避免与客户端桥双写剪贴板）
            // v5.9（小欧 / N3）：让位期间也静默刷新 clipSig（不 ShowClip / 不 AutoSend）——
            // 否则 bridge 接管期间本机的复制在恢复后会被当成「新内容」再重复上行一次
            if (BridgeYield()) { RefreshClipSig(); return; }
            try
            {
                string kind, sig, text; Image img; string[] files;
                ReadClipSig(out kind, out sig, out text, out img, out files);
                if (sig == clipSig) return;
                clipSig = sig; clipKind = kind; clipText = text ?? ""; clipImage = img; clipFiles = files;
                ShowClip(kind, text, img, files);
                if (cfg.AutoSend && kind != "none")
                {
                    if (kind == "text") SendClipText();
                    else if (kind == "image") SendClipImage();
                    else if (kind == "file") SendClipFiles();
                }
            }
            catch (Exception ex) { Log2("读剪贴板失败: " + ex.Message); }
        }

        // v5.9（小欧 / N3）：剪贴板读取 + 签名计算（PollClip 与让位刷新共用，签名口径一致）
        void ReadClipSig(out string kind, out string sig, out string text, out Image img, out string[] files)
        {
            kind = "none"; sig = ""; text = ""; img = null; files = new string[0];
            IDataObject o = Clipboard.GetDataObject();
            if (o != null && o.GetDataPresent(DataFormats.FileDrop))
            {
                var arr = (string[])o.GetData(DataFormats.FileDrop);
                if (arr != null && arr.Length > 0)
                {
                    kind = "file"; files = arr;
                    var sb = new StringBuilder();
                    foreach (var f in arr) { sb.Append(f).Append('|'); try { sb.Append(new FileInfo(f).Length); } catch { } }
                    sig = "F:" + sb.ToString().GetHashCode() + ":" + arr.Length;
                }
            }
            if (kind == "none" && o != null && o.GetDataPresent(DataFormats.Bitmap))
            {
                try { img = (Image)o.GetData(DataFormats.Bitmap); } catch { img = null; }
                if (img != null) { kind = "image"; sig = "I:" + img.Width + "x" + img.Height + ":" + DateTime.Now.Second; }
            }
            if (kind == "none" && o != null && o.GetDataPresent(DataFormats.UnicodeText))
            {
                text = (string)o.GetData(DataFormats.UnicodeText);
                if (text != null && text.Length > 0) { kind = "text"; sig = "T:" + text.GetHashCode() + ":" + text.Length; }
            }
        }

        // v5.9（小欧 / N3）：让位（bridge 接管）期间静默刷新签名——只读不算发、不更新 UI，
        // bridge 停止后第一次轮询不会把让位期间的内容当「新内容」重复上行
        void RefreshClipSig()
        {
            try
            {
                string kind, sig, text; Image img; string[] files;
                ReadClipSig(out kind, out sig, out text, out img, out files);
                if (sig != clipSig)
                {
                    clipSig = sig; clipKind = kind; clipText = text ?? ""; clipImage = img; clipFiles = files;
                }
            }
            catch { }
        }

        // ---------- 命令行模式（可脚本化 / 自测） ----------
        public int CliRun(string[] a)
        {
            string mode = a[0];
            try
            {
                if (mode == "--state")
                {
                    string st = Http.GetStr(cfg.BaseUrl + "/api/clip/state", cfg.Token, 12000);
                    Log2("[cli] state " + st);
                    return 0;
                }
                if (mode == "--push-text" && a.Length > 1)
                {
                    var body = Encoding.UTF8.GetBytes("{\"text\":" + JsonStr(a[1]) + "}");
                    var r = Http.Post(cfg.BaseUrl + "/api/clip/text", body, "application/json; charset=utf-8", cfg.Token, 30000, null);
                    string rs = Encoding.UTF8.GetString(r);
                    JVal j = JVal.Parse(rs);
                    bool ok = j != null && j.B("ok");
                    Log2("[cli] push-text ok=" + ok + " resp=" + rs);
                    return ok ? 0 : 1;
                }
                if (mode == "--push-file" && a.Length > 1)
                {
                    int okc = 0; int tot = 0;
                    foreach (var fp in a[1].Split(';'))
                    {
                        if (fp.Trim() == "") continue;
                        tot++;
                        string name = Path.GetFileName(fp);
                        try
                        {
                            byte[] bytes = File.ReadAllBytes(fp);
                            var r1 = Http.Post(cfg.BaseUrl + "/api/upload?name=" + Uri.EscapeDataString(name), bytes, "application/octet-stream", cfg.Token, 300000,
                                (g, t) => { });
                            string s1 = Encoding.UTF8.GetString(r1);
                            var j1 = JVal.Parse(s1);
                            if (j1 == null || !j1.B("ok")) { Log2("[cli] upload fail " + name + " " + s1); continue; }
                            var r2 = Http.Post(cfg.BaseUrl + "/api/send?name=" + Uri.EscapeDataString(name), new byte[0], "application/octet-stream", cfg.Token, 60000, null);
                            string s2 = Encoding.UTF8.GetString(r2);
                            var j2 = JVal.Parse(s2);
                            bool ok2 = j2 != null && j2.B("ok");
                            if (ok2) okc++;
                            Log2("[cli] push-file " + name + " send=" + ok2 + " resp=" + s2);
                        }
                        catch (Exception ex) { Log2("[cli] push-file fail " + name + " " + ex.Message); }
                    }
                    return (tot > 0 && okc == tot) ? 0 : 1;
                }
                if (mode == "--push-image" && a.Length > 1)
                {
                    if (!File.Exists(a[1])) { Log2("[cli] 文件不存在 " + a[1]); return 1; }
                    using (var img = Image.FromFile(a[1])) return PushImageSync(img);
                }
                if (mode == "--selftest")
                {
                    // 先污染本机剪贴板（模拟用户 Ctrl+C），再走真实上行通道
                    string kind = a.Length > 1 ? a[1] : "text";
                    if (kind == "text")
                    {
                        string txt = a.Length > 2 ? a[2] : ("DSH 上行自测 " + DateTime.Now.ToString("HH:mm:ss"));
                        Clipboard.SetText(txt);
                        Log2("[cli] 已写入本机剪贴板文字：" + txt);
                        Thread.Sleep(600);
                        clipSig = ""; PollClip();
                        Log2("[cli] 轮询识别 kind=" + clipKind + " len=" + clipText.Length);
                        if (clipKind != "text") { Log2("[cli] 未识别为文字，失败"); return 1; }
                        return PushTextSync(clipText);
                    }
                    if (kind == "file")
                    {
                        var files = new List<string>();
                        if (a.Length > 2) { foreach (var f in a[2].Split(';')) if (File.Exists(f)) files.Add(f); }
                        if (files.Count == 0) { Log2("[cli] 没有可用文件"); return 1; }
                        var sc = new StringCollection(); sc.AddRange(files.ToArray());
                        Clipboard.SetFileDropList(sc);
                        Thread.Sleep(600);
                        clipSig = ""; PollClip();
                        Log2("[cli] 轮询识别 kind=" + clipKind + " 个数=" + clipFiles.Length);
                        if (clipKind != "file") { Log2("[cli] 未识别为文件，失败"); return 1; }
                        bool doSend = a.Length > 3 && a[3] == "send";
                        int okc = 0;
                        foreach (var fp in clipFiles) if (PushFileSync(fp, doSend)) okc++;
                        Log2("[cli] 文件自测 doSend=" + doSend + " 成功 " + okc + "/" + clipFiles.Length);
                        return (okc == clipFiles.Length) ? 0 : 1;
                    }
                    if (kind == "image")
                    {
                        if (a.Length > 2 && File.Exists(a[2]))
                        {
                            using (var src = Image.FromFile(a[2]))
                            {
                                var bmp = new Bitmap(src);
                                Clipboard.SetImage(bmp);
                                Log2("[cli] 已把图片放进本机剪贴板 " + bmp.Width + "x" + bmp.Height);
                            }
                            Thread.Sleep(800);
                            clipSig = ""; PollClip();
                            Log2("[cli] 轮询识别 kind=" + clipKind);
                            if (clipKind != "image" || clipImage == null) { Log2("[cli] 未识别为图片，失败"); return 1; }
                            return PushImageSync(clipImage);
                        }
                        if (clipKind != "image" || clipImage == null) { Log2("[cli] 剪贴板没有图片"); return 1; }
                        return PushImageSync(clipImage);
                    }
                    return 1;
                }
                Log2("[cli] 未知参数 " + mode);
                return 2;
            }
            catch (Exception ex) { Log2("[cli] 异常 " + ex.ToString()); return 1; }
        }

        int PushTextSync(string txt)
        {
            var body = Encoding.UTF8.GetBytes("{\"text\":" + JsonStr(txt) + "}");
            var r = Http.Post(cfg.BaseUrl + "/api/clip/text", body, "application/json; charset=utf-8", cfg.Token, 30000, null);
            string rs = Encoding.UTF8.GetString(r);
            JVal j = JVal.Parse(rs);
            bool ok = j != null && j.B("ok");
            Log2("[cli] 上行文字 ok=" + ok + " resp=" + rs);
            return ok ? 0 : 1;
        }

        int PushImageSync(Image img)
        {
            byte[] png;
            using (var ms = new MemoryStream()) { img.Save(ms, System.Drawing.Imaging.ImageFormat.Png); png = ms.ToArray(); }
            string nm = "clip-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".png";
            var r = Http.Post(cfg.BaseUrl + "/api/clip/image?name=" + Uri.EscapeDataString(nm), png, "image/png", cfg.Token, 120000, (g, t) => { });
            string rs = Encoding.UTF8.GetString(r);
            JVal j = JVal.Parse(rs);
            bool ok = j != null && j.B("ok");
            Log2("[cli] 上行图片 " + png.Length + "B ok=" + ok + " resp=" + rs);
            return ok ? 0 : 1;
        }

        bool PushFileSync(string fp)
        {
            return PushFileSync(fp, true);
        }
        bool PushFileSync(string fp, bool doSend)
        {
            string name = Path.GetFileName(fp);
            byte[] bytes = File.ReadAllBytes(fp);
            var r1 = Http.Post(cfg.BaseUrl + "/api/upload?name=" + Uri.EscapeDataString(name), bytes, "application/octet-stream", cfg.Token, 300000, (g, t) => { });
            string s1 = Encoding.UTF8.GetString(r1);
            var j1 = JVal.Parse(s1);
            if (j1 == null || !j1.B("ok")) { Log2("[cli] 上传失败 " + name + " " + s1); return false; }
            if (!doSend) { Log2("[cli] 上传成功(未发送) " + name + " " + bytes.Length + "B resp=" + s1); return true; }
            var r2 = Http.Post(cfg.BaseUrl + "/api/send?name=" + Uri.EscapeDataString(name), new byte[0], "application/octet-stream", cfg.Token, 60000, null);
            string s2 = Encoding.UTF8.GetString(r2);
            var j2 = JVal.Parse(s2);
            bool ok = j2 != null && j2.B("ok");
            Log2("[cli] 上行文件 " + name + " " + bytes.Length + "B send=" + ok + " resp=" + s2);
            return ok;
        }

        void ShowClip(string kind, string text, Image img, string[] files)
        {
            if (kind == "none") { lbClipKind.Text = "本机剪贴板：空"; lbClipInfo.Text = ""; tbPreview.Text = ""; return; }
            if (kind == "text")
            {
                lbClipKind.Text = "本机剪贴板：文字（" + text.Length + " 字）";
                lbClipInfo.Text = "点「发送文字到微信输入框」→ 出现在微信输入框；需你自己按回车发送。";
                tbPreview.Text = text.Length > 8000 ? text.Substring(0, 8000) + "…" : text;
            }
            else if (kind == "image")
            {
                lbClipKind.Text = "本机剪贴板：图片（" + img.Width + "×" + img.Height + "）";
                lbClipInfo.Text = "点「发送文字到微信输入框」会把图片粘进微信输入框（走图片通道）。";
                tbPreview.Text = "[图片 " + img.Width + "×" + img.Height + "]";
            }
            else
            {
                var sb = new StringBuilder();
                long total = 0;
                foreach (var f in files) { try { var fi = new FileInfo(f); total += fi.Length; sb.AppendLine(fi.Name + "  " + Fmt(fi.Length)); } catch { sb.AppendLine(f); } }
                lbClipKind.Text = "本机剪贴板：文件 " + files.Length + " 个（" + Fmt(total) + "）";
                lbClipInfo.Text = "点「作为文件发送」→ 先上传到 NAS，再发送到微信（全程进度条）。";
                tbPreview.Text = sb.ToString();
            }
        }

        static string Fmt(long n)
        {
            if (n < 1024) return n + " B";
            if (n < 1024 * 1024) return (n / 1024.0).ToString("0.0") + " KB";
            if (n < 1024L * 1024 * 1024) return (n / 1024.0 / 1024).ToString("0.0") + " MB";
            return (n / 1024.0 / 1024 / 1024).ToString("0.00") + " GB";
        }

        // ---------- 上行：本机 → 微信 ----------
        void SendClipText()
        {
            if (clipKind == "image" && clipImage != null) { SendClipImage(); return; }
            if (clipKind != "text" || clipText == "") { SetStatus("本机剪贴板里没有文字"); return; }
            string body = "{\"text\":" + JsonStr(clipText) + "}";
            var data = Encoding.UTF8.GetBytes(body);
            SetStatus("正在把文字粘进微信输入框…");
            RunBg(() =>
            {
                try
                {
                    var r = Http.Post(cfg.BaseUrl + "/api/clip/text", data, "application/json; charset=utf-8", cfg.Token, 20000, null);
                    JVal j = JVal.Parse(Encoding.UTF8.GetString(r));
                    bool ok = j != null && j.B("ok");
                    SetStatus(ok ? "文字已粘进微信输入框（请自己按回车发送）" : "文字粘贴失败：" + Encoding.UTF8.GetString(r));
                    Log2("clip/text ok=" + ok);
                    AddXfer("上行", "剪贴板文字（" + clipText.Length + " 字）", data.Length, ok ? "已粘贴" : "失败", null);
                }
                catch (Exception ex) { SetStatus("文字粘贴失败：" + ex.Message); Log2("clip/text 失败 " + ex.Message); }
            });
        }

        void SendClipImage()
        {
            if (clipImage == null) { SetStatus("本机剪贴板里没有图片"); return; }
            byte[] png;
            try
            {
                using (var ms = new MemoryStream()) { clipImage.Save(ms, System.Drawing.Imaging.ImageFormat.Png); png = ms.ToArray(); }
            }
            catch (Exception ex) { SetStatus("读取图片失败：" + ex.Message); return; }
            string nm = "clip-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".png";
            SetStatus("正在把图片粘进微信输入框…");
            RunBg(() =>
            {
                try
                {
                    var r = Http.Post(cfg.BaseUrl + "/api/clip/image?name=" + Uri.EscapeDataString(nm), png, "image/png", cfg.Token, 60000,
                        (got, total) => Ui(() => SetPct(got, total)));
                    JVal j = JVal.Parse(Encoding.UTF8.GetString(r));
                    bool ok = j != null && j.B("ok");
                    SetStatus(ok ? "图片已粘进微信输入框（请自己按回车发送）" : "图片粘贴失败：" + Encoding.UTF8.GetString(r));
                    AddXfer("上行", nm, png.Length, ok ? "已粘贴" : "失败", null);
                }
                catch (Exception ex) { SetStatus("图片粘贴失败：" + ex.Message); Log2("clip/image 失败 " + ex.Message); }
                finally { Ui(() => pb.Style = ProgressBarStyle.Continuous); }
            });
        }

        void SendClipFiles()
        {
            if (clipKind == "image" && clipImage != null) { SendClipImage(); return; }
            if (clipKind != "file" || clipFiles.Length == 0) { SetStatus("本机剪贴板里没有文件（在资源管理器里 Ctrl+C 文件后再试）"); return; }
            var files = clipFiles;
            RunBg(() =>
            {
                int okCount = 0;
                foreach (var f in files)
                {
                    string name = Path.GetFileName(f);
                    try
                    {
                        byte[] bytes = File.ReadAllBytes(f);
                        SetStatus("上传中：" + name + "（" + Fmt(bytes.Length) + "）");
                        var r1 = Http.Post(cfg.BaseUrl + "/api/upload?name=" + Uri.EscapeDataString(name), bytes, "application/octet-stream", cfg.Token, 300000,
                            (got, total) => Ui(() => SetPct(got, total)));
                        JVal j1 = JVal.Parse(Encoding.UTF8.GetString(r1));
                        if (j1 == null || !j1.B("ok")) { AddXfer("上行", name, bytes.Length, "上传失败", null); continue; }
                        SetStatus("发送中：" + name);
                        var r2 = Http.Post(cfg.BaseUrl + "/api/send?name=" + Uri.EscapeDataString(name), new byte[0], "application/octet-stream", cfg.Token, 60000, null);
                        JVal j2 = JVal.Parse(Encoding.UTF8.GetString(r2));
                        bool ok = j2 != null && j2.B("ok");
                        if (ok) okCount++;
                        AddXfer("上行", name, bytes.Length, ok ? "已发送" : "发送失败", f);
                        Log2("upload+send " + name + " ok=" + ok);
                    }
                    catch (Exception ex) { AddXfer("上行", name, 0, "失败：" + ex.Message, null); Log2("上传失败 " + name + " " + ex.Message); }
                }
                SetStatus("完成：成功发送 " + okCount + "/" + files.Length + " 个文件");
                Ui(() => pb.Style = ProgressBarStyle.Continuous);
            });
        }

        // ---------- 下行：微信 → 本机 ----------
        int pulling = 0;
        void PullOnce(bool force)
        {
            // v5.8（小欧 / D1）：bridge 心跳存活 → 让位（不写本机剪贴板、不落中转目录）；force=用户手动动作放行
            if (!force && BridgeYield()) return;
            if (Interlocked.CompareExchange(ref pulling, 1, 0) != 0) return;
            RunBg(() =>
            {
                try
                {
                    string s = Http.GetStr(cfg.BaseUrl + "/api/clip/state", cfg.Token, 8000);
                    JVal st = JVal.Parse(s);
                    if (st == null) return;
                    long seq = st.N("seq");
                    string kind = st.S("kind");
                    if (seq <= lastSeq && !force) return;
                    Log2("检测到新剪贴板 seq=" + seq + " kind=" + kind);
                    if (kind == "none" || kind == "") { if (seq > lastSeq) { lastSeq = seq; cfg.LastSeq = seq; cfg.Save(); } return; }
                    string ps = Http.GetStr(cfg.BaseUrl + "/api/clip/pull?seq=" + seq, cfg.Token, 30000);
                    JVal p = JVal.Parse(ps);
                    if (p == null || !p.B("ok")) return;
                    lastSeq = seq;
                    cfg.LastSeq = seq; cfg.Save();
                    string nm = p.S("name");
                    string k = p.S("kind");
                    if (k == "text")
                    {
                        string txt = p.S("text");
                        Ui(() => { suppressClip = true; try { Clipboard.SetText(txt); } catch { } clipSig = "T:" + txt.GetHashCode() + ":" + txt.Length; Application.DoEvents(); suppressClip = false; });
                        Log2("下行文字 " + txt.Length + " 字 → 本机剪贴板");
                        SetStatus("已把微信里复制的文字放到本机剪贴板（可直接在任意软件 Ctrl+V）");
                        AddXfer("下行", "文字（" + txt.Length + " 字）", Encoding.UTF8.GetByteCount(txt), "已进剪贴板", null);
                    }
                    else if (k == "image")
                    {
                        string b64 = p.S("data");
                        byte[] raw = string.IsNullOrEmpty(b64) ? new byte[0] : Convert.FromBase64String(b64);
                        if (raw.Length == 0)
                        {
                            try { raw = Http.Get(cfg.BaseUrl + "/api/clip/image", cfg.Token, 30000); } catch { }
                        }
                        if (raw.Length > 0)
                        {
                            string dest = Path.Combine(cfg.RelayDir, string.IsNullOrEmpty(nm) ? ("clip-" + DateTime.Now.ToString("HHmmss") + ".png") : nm);
                            Directory.CreateDirectory(cfg.RelayDir);
                            File.WriteAllBytes(dest, raw);
                            Ui(() =>
                            {
                                suppressClip = true;
                                try
                                {
                                    using (var ms = new MemoryStream(raw))
                                    using (var img = Image.FromStream(ms))
                                    {
                                        var copy = new Bitmap(img);
                                        Clipboard.SetImage(copy);
                                    }
                                }
                                catch { }
                                clipSig = "I:down:" + raw.Length;
                                Application.DoEvents();
                                suppressClip = false;
                            });
                            Log2("下行图片 " + raw.Length + "B → " + dest);
                            SetStatus("已把微信里的图片放到本机剪贴板（也已存到中转目录）");
                            AddXfer("下行", Path.GetFileName(dest), raw.Length, "已进剪贴板", dest);
                        }
                    }
                    else if (k == "file")
                    {
                        var paths = p.SArr("paths");
                        if (paths.Count == 0) return;
                        Directory.CreateDirectory(cfg.RelayDir);
                        var local = new List<string>();
                        int idx = 0;
                        foreach (var hp in paths)
                        {
                            idx++;
                            string fn = Path.GetFileName(hp.Replace('\\', '/'));
                            if (string.IsNullOrEmpty(fn)) fn = "file-" + idx;
                            string dest = UniquePath(Path.Combine(cfg.RelayDir, fn));
                            SetStatus("下载中：" + fn + "（" + idx + "/" + paths.Count + "）");
                            try
                            {
                                string url = cfg.BaseUrl + "/api/clip/file?i=" + (idx - 1);
                                try
                                {
                                    Http.DownloadToFile(url, cfg.Token, dest, 300000, (got, total) => Ui(() => SetPct(got, total)));
                                }
                                catch
                                {
                                    Http.DownloadToFile(cfg.BaseUrl + "/api/clip/file?path=" + Uri.EscapeDataString(hp), cfg.Token, dest, 300000,
                                        (got, total) => Ui(() => SetPct(got, total)));
                                }
                                local.Add(dest);
                                AddXfer("下行", Path.GetFileName(dest), new FileInfo(dest).Length, "已下载", dest);
                            }
                            catch (Exception ex) { AddXfer("下行", fn, 0, "下载失败：" + ex.Message, null); Log2("下载失败 " + fn + " " + ex.Message); }
                        }
                        if (local.Count > 0)
                        {
                            var arr = local.ToArray();
                            Ui(() =>
                            {
                                suppressClip = true;
                                try { var sc = new StringCollection(); sc.AddRange(arr); Clipboard.SetFileDropList(sc); } catch { }
                                clipSig = "F:down:" + arr.Length;
                                Application.DoEvents();
                                suppressClip = false;
                            });
                            Log2("下行文件 " + arr.Length + " 个 → 本机剪贴板");
                            SetStatus("已把 " + arr.Length + " 个文件放到本机剪贴板（在资源管理器里 Ctrl+V 即可，也可直接拖上面的行）");
                        }
                        Ui(() => pb.Style = ProgressBarStyle.Continuous);
                    }
                }
                catch (Exception ex) { Log2("拉取剪贴板失败 " + ex.Message); }
                finally { Interlocked.Exchange(ref pulling, 0); }
            });
        }

        static string UniquePath(string p)
        {
            if (!File.Exists(p)) return p;
            string d = Path.GetDirectoryName(p), n = Path.GetFileNameWithoutExtension(p), e = Path.GetExtension(p);
            return Path.Combine(d, n + "-" + DateTime.Now.ToString("HHmmssfff") + e);
        }

        // ---------- UI 辅助 ----------
        void SetStatus(string s) { Ui(() => lbStatus.Text = s); }
        void SetPct(long got, long total)
        {
            try
            {
                pb.Style = ProgressBarStyle.Continuous;
                if (total > 0) pb.Value = (int)Math.Min(100, got * 100 / total);
                else pb.Value = 0;
            }
            catch { }
        }
        void Ui(Action a)
        {
            try { if (IsDisposed) return; if (InvokeRequired) BeginInvoke(a); else a(); }
            catch { }
        }
        void RunBg(Action a) { var t = new Thread(() => { try { a(); } catch (Exception ex) { Log2("后台异常 " + ex.Message); } }); t.IsBackground = true; t.Start(); }

        void AddXfer(string dir, string name, long size, string status, string localPath)
        {
            var x = new Xfer { Ts = DateTime.Now, Dir = dir, Name = name, Size = size, Status = status, LocalPath = localPath };
            Ui(() =>
            {
                xfers.Add(x);
                var it = new ListViewItem(new string[] { x.Ts.ToString("HH:mm:ss"), x.Dir, x.Name, Fmt(x.Size), x.Status });
                it.Tag = x;
                if (dir == "下行") it.ForeColor = Color.LightGreen;
                lv.Items.Insert(0, it);
                if (lv.Items.Count > 400) lv.Items.RemoveAt(lv.Items.Count - 1);
            });
        }

        Xfer Sel()
        {
            if (lv.SelectedItems.Count == 0) return null;
            return lv.SelectedItems[0].Tag as Xfer;
        }
        void OpenSelected()
        {
            var x = Sel(); if (x == null || string.IsNullOrEmpty(x.LocalPath) || !File.Exists(x.LocalPath)) { SetStatus("这个条目没有本机文件"); return; }
            try { System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(x.LocalPath) { UseShellExecute = true }); } catch (Exception ex) { SetStatus("打开失败：" + ex.Message); }
        }
        void RevealSelected()
        {
            var x = Sel(); if (x == null || string.IsNullOrEmpty(x.LocalPath) || !File.Exists(x.LocalPath)) { SetStatus("这个条目没有本机文件"); return; }
            try { System.Diagnostics.Process.Start("explorer.exe", "/select,\"" + x.LocalPath + "\""); } catch { }
        }
        void SaveAsSelected()
        {
            var x = Sel(); if (x == null || string.IsNullOrEmpty(x.LocalPath) || !File.Exists(x.LocalPath)) { SetStatus("这个条目没有本机文件"); return; }
            using (var d = new SaveFileDialog { FileName = x.Name })
                if (d.ShowDialog() == DialogResult.OK) { try { File.Copy(x.LocalPath, d.FileName, true); SetStatus("已另存为 " + d.FileName); } catch (Exception ex) { SetStatus("另存失败：" + ex.Message); } }
        }

        static string JsonStr(string s)
        {
            var sb = new StringBuilder("\"");
            foreach (char c in s)
            {
                if (c == '"') sb.Append("\\\"");
                else if (c == '\\') sb.Append("\\\\");
                else if (c == '\n') sb.Append("\\n");
                else if (c == '\r') sb.Append("\\r");
                else if (c == '\t') sb.Append("\\t");
                else if (c < 32) sb.Append("\\u" + ((int)c).ToString("x4"));
                else sb.Append(c);
            }
            sb.Append("\"");
            return sb.ToString();
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            if (e.CloseReason == CloseReason.UserClosing)
            {
                e.Cancel = true;
                Hide();
                tray.ShowBalloonTip(1200, "微信助手", "已缩到托盘继续运行", ToolTipIcon.Info);
                return;
            }
            base.OnFormClosing(e);
        }
    }

    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            try
            {
                ServicePointManager.DefaultConnectionLimit = 16;
                ServicePointManager.Expect100Continue = false;
                ServicePointManager.MaxServicePoints = 64;
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                if (args.Length > 0 && args[0].StartsWith("--"))
                {
                    if (args[0] == "--tray") { var f0 = new MainForm(); Application.Run(new TrayOnly(f0)); return; }
                    var f1 = new MainForm();
                    f1.ShowInTaskbar = false; f1.WindowState = FormWindowState.Minimized; f1.Show();
                    f1.Hide();
                    int rc = f1.CliRun(args);
                    Cfg.Log("[cli] exit=" + rc);
                    Environment.Exit(rc);
                }
                var f = new MainForm();
                Application.Run(f);
            }
            catch (Exception ex)
            {
                Cfg.Log("fatal: " + ex.ToString());
                MessageBox.Show("启动失败：" + ex.Message, "微信助手");
            }
        }
    }

    // --tray 模式：不开窗，只跑托盘 + 剪贴板同步
    class TrayOnly : ApplicationContext
    {
        public TrayOnly(MainForm f) { }
    }
}
