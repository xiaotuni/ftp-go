# goftp

> **按「每秒文件个数」限速**的 FTP / FTPS / SFTP 桌面传输工具。
> 为海量小文件、服务端写入限频、CDN 回源限频而做；Go 内核 + Wails（React / TypeScript）界面，另附同内核命令行版。

![goftp 界面](doc/img/screenshot.png)

[官网](https://xiaotuni.github.io/ftp-go/) · [下载最新版](https://github.com/xiaotuni/ftp-go/releases/latest) · [版本记录](https://github.com/xiaotuni/ftp-go/releases) · [提 Issue / 反馈](https://github.com/xiaotuni/ftp-go/issues)

## 为什么需要 goftp

常规 FTP 客户端的限速单位是 **KB/s（带宽）**，但很多真实瓶颈不在带宽，而在**每秒能写入多少个文件**：

| 场景 | 只限带宽 | goftp（按文件数限速） |
|---|---|---|
| 服务端限制每秒写入 N 个文件 | 并发打满 → 被限流、报错重试 | 令牌桶控制每秒最多启动 N 个文件，稳定不触发限频 |
| 上传几万～几十万个静态小文件 | 瞬间挤爆磁盘队列 / inode | 速率可控，失败重试同样占配额，不会绕过限速 |
| 多站点、多账号频繁切换 | 每次重填连接信息 | 账号档案连同限速、并发、目录、排除规则一起保存，支持分组 |

令牌桶在**开始传输每个文件之前**取一次令牌，所以「失败重试」也计入配额——这正是按文件数限速和「最大并发数」的区别。

## 主要特点

- **按文件数限速**：每个账号独立设置每秒文件数、并发数、失败重试与退避，支持排除规则。
- **断点续传**：`.part` 临时文件 + 原子改名；暂停不启动新文件，停止后可从偏移继续，进度落盘，重启不丢队列。
- **FTP / FTPS / SFTP**：SFTP 支持私钥登录与主机密钥首次信任（tofu），FTPS 证书策略与 SFTP 主机密钥策略相互隔离。
- **双栏多标签工作台**：本地与远程并排，支持 Ctrl/Cmd 多选、Shift 连选、多连接标签、账号分组与连接导出。
- **远程文件管理**（SFTP）：删除、单文件下载、解压、服务端打包、chmod；按服务端实际能力自动置灰，命令走白名单模板 + 严格路径校验。
- **代理支持**：跟随系统代理，或手动配置 SOCKS4 / SOCKS5 / HTTP CONNECT 与绕过规则，并提供真实连通性测试。
- **自动更新**：启动静默检查，下载后校验 SHA256，确认无活跃传输任务后替换并重启。

## 下载

到 [Releases](https://github.com/xiaotuni/ftp-go/releases/latest) 下载，或直接点下面的最新版直链：

| 系统 | 直链 | 说明 |
|---|---|---|
| Windows | [goftp.exe](https://github.com/xiaotuni/ftp-go/releases/latest/download/goftp.exe) | 绿色单文件，双击即用，免安装 |
| macOS | [goftp-darwin-amd64.tar.gz](https://github.com/xiaotuni/ftp-go/releases/latest/download/goftp-darwin-amd64.tar.gz) | 解压得到 `goftp.app`，拖入「应用程序」 |
| Linux | [goftp-linux-amd64.tar.gz](https://github.com/xiaotuni/ftp-go/releases/latest/download/goftp-linux-amd64.tar.gz) | 需 glibc ≥ 2.35（Ubuntu 22.04 / Debian 12+）；Ubuntu 24.04 兼容库按包内 README.txt 单独下载 |

三个平台均支持应用内自动更新；macOS 更新会替换整个 `goftp.app`，请对「应用程序」目录有写权限。另有 [GitLab 镜像 Release](https://gitlab.com/xiaotuni/ftp-go/-/releases)。

### 首次运行提示

- **Windows**：exe 尚未做代码签名，SmartScreen 可能弹出蓝色拦截页 → 点「更多信息 → 仍要运行」即可。
- **macOS**：未公证的 app 首次打开可能被 Gatekeeper 拦下 → 在「系统设置 → 隐私与安全性」中点「仍要打开」，或右键 →「打开」。
- **Linux**：解压后先装桌面依赖再运行：
  ```bash
  tar -xzf goftp-linux-amd64.tar.gz
  # Ubuntu 22.04 / Debian 12：
  sudo apt install libgtk-3-0 libwebkit2gtk-4.0-37
  # Fedora：
  sudo dnf install gtk3 webkit2gtk4.0
  # Ubuntu 24.04+：官方源已移除 WebKitGTK 4.0，先单独下载两个兼容库再安装（GitLab 镜像地址见包内 README.txt）
  curl -fLO https://github.com/xiaotuni/ftp-go/releases/download/linux-deps/libwebkit2gtk-4.0-37_2.43.3-1_amd64.deb
  curl -fLO https://github.com/xiaotuni/ftp-go/releases/download/linux-deps/libjavascriptcoregtk-4.0-18_2.43.3-1_amd64.deb
  sudo apt install -y libgtk-3-0 ./libwebkit2gtk-4.0-37_2.43.3-1_amd64.deb ./libjavascriptcoregtk-4.0-18_2.43.3-1_amd64.deb
  chmod +x goftp && ./goftp
  ```
  Ubuntu 24.04 的两个 WebKitGTK 4.0 兼容库（约 38MB）单独托管在 [linux-deps Release](https://github.com/xiaotuni/ftp-go/releases/tag/linux-deps) 与 GitLab 包仓库，不再打进安装包，下载与安装命令同时写在压缩包内 `README.txt`；不要用 4.1 库做软链替代（ABI 不兼容）。

## 三步上手

1. **填账号**：主机、端口、协议、用户名密码 → 取名保存。本地/远程目录、每秒文件数、并发、重试、断点续传、排除规则都随账号保存。
2. **点「连接」**：按账号配置回到本地与远端目录，不用每次从根目录重新找。
3. **选文件 →「上传选中」**：文件进入底部队列开始传；传完自动出队，失败项保留并显示原因，可暂停、停止、重试。

## 数据安全

- 账号密码与私钥口令**不以明文落盘**：Windows 用系统 DPAPI（绑定当前用户账户），macOS / Linux 用机器特征派生密钥 + AES-256-GCM；配置文件权限 0600。
- 传输与账号数据只保存在本机；无广告、无账号注册、无云端中转。
- 「导出连接 JSON」会生成包含明文密码的完整备份，请妥善保管导出文件。
- 远程命令不使用前端传入的命令字符串：前端只传文件名与格式，后端用固定白名单模板 + POSIX 转义构造，并拒绝 `.` / `..`、绝对路径与控制字符。

## 命令行版本

GUI 与 CLI 共用同一套传输内核，适合脚本与定时任务：

```bash
# 上传，每秒最多 3 个文件，4 条连接
ftpgo.exe -host ftp.example.com -user bob -pass secret -mode upload \
          -local D:\dist -remote /www/wwwroot/site -rate 3 -workers 4

# 只看传输计划，不动文件
ftpgo.exe -host ftp.example.com -user bob -pass secret -mode upload \
          -local D:\dist -remote /www/wwwroot/site -dry-run
```

`ftpgo.exe -h` 查看全部参数；`-op` 支持与界面相同的远程删除、解压、打包、chmod 操作。

## 打赏

如果 goftp 帮你省了时间，欢迎请作者喝杯咖啡；二维码同样放在软件的「关于」窗口里。

| 微信 | 支付宝 |
|:---:|:---:|
| <img src="donate/wechat-pay.png" width="220" alt="微信打赏"> | <img src="donate/alipay-pay.png" width="220" alt="支付宝打赏"> |

遇到问题欢迎提 [Issue](https://github.com/xiaotuni/ftp-go/issues) 或发邮件到 xiaotuni@gmail.com。

## 许可

闭源软件，免费供个人与非商业使用；商业授权请联系 xiaotuni@gmail.com。作者：xiaotuni。
