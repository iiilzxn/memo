# MiniMemo

智能桌面备忘录 — 一个基于 Electron 的悬浮窗待办应用。

迷你模式：

<img src="./data/img1.jpg">


展开面板

<img src="./data/img2.jpg">

**🤖 此项目 100% 由 AI辅助开发完成。**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 特性

- **迷你悬浮窗** — 始终置顶的半透明小窗，显示最高优先级待办，不占工作空间
- **一键完成** — 点击对勾即可完成，自动展示下一条
- **展开面板** — 完整待办列表，支持拖拽排序、时间轴、历史记录
- **时间轴** — 左侧滑出，按日期浏览历史，统计每日完成情况
- **智能截止时间** — 设置截止时间后，到期前的任务自动提前创建并置顶
- **顺延** — 未完成的任务可顺延至明天，可随时取消
- **逾期提醒** — 过期未完成的待办以红色徽标显示，到达截止时间弹窗提示
- **深色/浅色主题** — 支持跟随系统、浅色、深色三种模式
- **系统托盘** — 常驻托盘，右键菜单快速操作

## 技术栈

| 层 | 技术 |
|---|------|
| 框架 | Electron |
| 构建 | electron-vite |
| UI | React 18 + TypeScript |
| 样式 | TailwindCSS 3 |
| 状态管理 | Zustand |
| 动画 | Framer Motion |
| 拖拽 | @dnd-kit |
| 存储 | 本地 JSON 文件 |

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 生产构建
npm run build

# 打包安装包
npm run package
```

## 项目结构

```
src/
├── main/                  # Electron 主进程
│   ├── index.ts           # 入口 + IPC
│   ├── window.ts          # 窗口管理（迷你/展开模式）
│   ├── tray.ts            # 系统托盘
│   └── store.ts           # JSON 数据持久化
├── preload/
│   └── index.ts           # contextBridge
└── renderer/              # React 渲染进程
    ├── App.tsx            # 根组件
    ├── types.ts           # 类型定义
    ├── stores/
    │   └── useTodoStore.ts # Zustand 状态 + 业务逻辑
    └── components/
        ├── MiniMode.tsx         # 迷你悬浮窗
        ├── ExpandedMode.tsx     # 展开面板
        ├── TodoList.tsx         # 待办列表（待办/顺延/已完成）
        ├── TodoItem.tsx         # 单条待办行
        ├── TimeAxis.tsx         # 时间轴
        ├── DateTimePicker.tsx   # 自定义日期时间选择器
        ├── AddTodo.tsx          # 新建待办弹窗
        ├── DeadlinePicker.tsx   # 截止时间设置面板
        ├── SettingsPanel.tsx    # 设置面板（主题等）
        └── OverdueBadge.tsx     # 逾期红色徽标
```

## 数据存储

数据保存在 `%APPDATA%/minimemo/memo-data.json`，包含所有待办和窗口配置。

## License

本项目基于 MIT License 开源。详见 LICENSE 文件。

```
MIT License

Copyright (c) 2025–2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```