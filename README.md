# 28 号机 · 双臂纸盒装盘

[打开交互报告](https://guiliangz.github.io/cap-tray-pack-report/#demo-tray) · [现场复核](https://guiliangz.github.io/cap-tray-pack-report/#field-latest) · [操作卡](https://guiliangz.github.io/cap-tray-pack-report/simple.html)

两只机械臂清点工作区内平放的纸盒，分别抓取、翻正、送入托盘。松手前检查盒底支撑，撤手后复查纸盒是否直立、朝向一致、相邻贴齐。

**20:49 更新了 0.7.2 暗光版。** 根据现场交接，28 号机未开灯时只读盘点认出 14/14 盒，腕部识别最长耗时 1.07 秒。尚待一次完整的真机装盘验收。[查看暗光版核对记录](https://guiliangz.github.io/cap-tray-pack-report/#release-live) · [下载分项数据](https://guiliangz.github.io/cap-tray-pack-report/data/dark-validation.csv)

同一组暗光存档的离线重放由 13 盒提高到 14 盒。软件测试 1059 项通过、15 项跳过、0 项失败。三组换光仿真均装入 14 盒。上述结果与真机整盘成绩分列。

在 12 月 29 日 0.7.1 从空盘开始的真机试验中，双手成功抓起第一对纸盒。底盘里程变化超过限值，保护生效时两盒都未放开，归位 0/14。随后 [19:34 的真机回桌](https://guiliangz.github.io/cap-tray-pack-report/#return-field)将两盒放回了桌面，两臂空手退开。相同初始布局的三次基准仿真均完成 14/14。先前跨轮续装和短厚盒补排分别统计。

## 运行环境复核

[0.7.2 离线验收](https://guiliangz.github.io/cap-tray-pack-report/#release-check)中，采用原生求解器时，309 项回归和 3 份历史复现符合预期。309 项中含预期停止和分段测试。使用 NumPy 回退时，部分复杂场景未能完成。真机成绩和离线结果分列。

## 报告内容

- [6 段实拍回放](https://guiliangz.github.io/cap-tray-pack-report/#videos)按事件顺序展示关键照片，每帧附有来源时间。回放速度与机械臂实际运行时间不同。
- [仿真和现场记录](https://guiliangz.github.io/cap-tray-pack-report/#evidence)分别列出初始状态、动作范围、复核证据和限制。
- [6 页实验报告 PDF](https://guiliangz.github.io/cap-tray-pack-report/report.pdf)和[一页操作卡 PDF](https://guiliangz.github.io/cap-tray-pack-report/simple.pdf)可直接打印。
- [汇总数据 ZIP](https://guiliangz.github.io/cap-tray-pack-report/data/tray-sp28-data.zip)包含逐轮记录、时间线、仿真、间隙估计和复核结果。CSV 文件使用 UTF-8 编码。

本报告的动作与现场恢复记录截至 2026 年 12 月 29 日 19:39，另列当天后续照片的离线识别复核和 20:49 的暗光版交接。页面仅供查阅，不连接机器人。报告中的历史图像和离线结果不能用于确认设备当前状态。本仓库不包含机器人控制程序、设备标定、原始传感器日志或连接配置。
