---
layout: default
title: 关于我
permalink: /about.html
---

# 关于我

工程师，关注 AI 工程化。写这个博客是为了把做过的事记下来——写下来，才算真的想清楚。

这个博客也是我个人 Agent 的长期语料：写下来的东西，会被它检索、引用、接着往下想。所以这里的文字尽量结论在前、背景够用、步骤可复现。

## 我在做什么

主线押注 **Eval（评估）+ LLM 可观测性 + 成本治理**：把大模型那种不确定的行为，变成可度量、可追踪、可优化的工程问题。工具会换、模型会换，但"把不确定性变成指标"这套方法论不会过时。

## 技术栈

- **基础设施**：CentOS 7.9、OpenStack 镜像制作（cloud-init / DIB / LVM）、Docker
- **自动化**：Python、Shell、MCP Server 开发
- **LLM 工程**：DeepSeek API、手写 Agent 循环（tool calling）、OpenTelemetry gen_ai、Langfuse
- **终端 Agent**：Claude Code / OpenCode / Goose
- **关注中**：OpenWrt、K8s 上的 AI 工作负载、vLLM / Ollama 推理服务运维

## 写过的东西

- 用 golden set + 断言脚本把日志归因做成可回归的 Eval
- 用 FastMCP 把 CentOS 排障命令封装成 MCP 工具，接入三个终端 Agent
- 用 OpenTelemetry gen_ai + Langfuse 给 Agent 调用做链路追踪
- LLM 成本归因与模型路由

## 联系

[GitHub](https://github.com/zy410692) · 欢迎交流 Eval、可观测性与 AI 工程化。
