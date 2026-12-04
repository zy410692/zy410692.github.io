window.SITE = {
  "title": "码栈研说",
  "lede": "AI 时代的运维开发手记。关注 Eval、LLM 可观测性与成本治理——把不确定的模型行为，变成可度量、可追踪、可优化的工程问题。",
  "author": "zy410692",
  "nav": [
    { "label": "文章", "href": "index.html" },
    { "label": "GitHub", "href": "https://github.com/zy410692" }
  ]
};

window.POSTS = [
  {
    "id": "otel-genai-trace",
    "category": "可观测性",
    "demo": false,
    "title": "给手写 Agent 装上行车记录仪：OpenTelemetry gen_ai + Langfuse 做 LLM 链路追踪",
    "date": "2026-12-04",
    "summary": "Eval 告诉你挂了几个 case，trace 告诉你卡在哪一步。用 gen_ai 语义约定把每次 DeepSeek 调用的 prompt、token、工具调用记成一棵可回放的树。",
    "tags": ["OpenTelemetry", "Langfuse", "DeepSeek", "可观测性"],
    "readTime": "8 分钟",
    "blocks": [
      { "t": "p", "text": "上周建了 golden set，知道通过率 82%，但挂的那 18% 到底卡在哪？是 prompt 拼错、模型换了版本、token 被截断，还是 Agent 第 3 次 tool call 传错参数？没有 trace 只能靠 print 猜。这篇文章把整条链路记成一棵可回放的树。" },
      { "t": "h2", "text": "几个必须先搞清楚的事实（2026 年现状）" },
      { "t": "list", "items": [
        "所有 gen_ai.* 语义约定属性仍是 Development 状态，只有 error.type 这类共享属性是 Stable——字段名会变，必须 pin 版本。",
        "v1.42.0 起 GenAI 定义从核心仓库搬到独立的 semantic-conventions-genai 仓库，旧文档页只是指针。",
        "属性名漂移：旧约定用 gen_ai.usage.prompt_tokens、gen_ai.system；新约定是 gen_ai.usage.input_tokens、gen_ai.provider.name。",
        "Langfuse Cloud 的旧 /api/public/ingestion 自 2026-11-16 起不再接收 trace（只留 scores），走 OTLP /api/public/otel 才稳。"
      ]},
      { "t": "h2", "text": "最小埋点：给一次 DeepSeek 调用打 span" },
      { "t": "p", "text": "环境是 CentOS 7.9 上的 Python 3.10 venv + Docker 自托管 Langfuse v4，DeepSeek 走 OpenAI 兼容接口。核心是手动打 gen_ai 属性，再用 OTLP 导出。" },
      { "t": "code", "lang": "bash", "lines": [
        "python3.10 -m venv ~/.venv/otel && source ~/.venv/otel/bin/activate",
        "pip install opentelemetry-sdk opentelemetry-exporter-otlp openai",
        "",
        "export LANGFUSE_HOST=http://localhost:3000 LANGFUSE_PK=pk-lf-xxx LANGFUSE_SK=sk-lf-xxx",
        "AUTH=$(printf '%s:%s' \"$LANGFUSE_PK\" \"$LANGFUSE_SK\" | base64 -w0)",
        "export OTEL_EXPORTER_OTLP_ENDPOINT=\"$LANGFUSE_HOST/api/public/otel\"",
        "export OTEL_EXPORTER_OTLP_HEADERS=\"Authorization=Basic $AUTH\""
      ]},
      { "t": "code", "lang": "python", "lines": [
        "from openai import OpenAI",
        "from opentelemetry import trace",
        "from opentelemetry.sdk.trace import TracerProvider",
        "from opentelemetry.sdk.trace.export import SimpleSpanProcessor",
        "from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter",
        "",
        "tp = TracerProvider(); tp.add_span_processor(SimpleSpanProcessor(OTLPSpanExporter()))",
        "trace.set_tracer_provider(tp); tracer = trace.get_tracer('my-agent')",
        "client = OpenAI(api_key=os.environ['DEEPSEEK_API_KEY'], base_url='https://api.deepseek.com')",
        "",
        "with tracer.start_as_current_span('chat deepseek-flash') as s:",
        "    s.set_attribute('gen_ai.operation.name', 'chat')",
        "    s.set_attribute('gen_ai.provider.name', 'deepseek')",
        "    s.set_attribute('gen_ai.request.model', 'deepseek-flash')",
        "    r = client.chat.completions.create(model='deepseek-flash',",
        "        messages=[{'role': 'user', 'content': 'CentOS 上 df -h 满了怎么排查?'}],",
        "        extra_body={'thinking': {'type': 'disabled'}})",
        "    s.set_attribute('gen_ai.usage.input_tokens', r.usage.prompt_tokens)",
        "    s.set_attribute('gen_ai.usage.output_tokens', r.usage.completion_tokens)",
        "tp.force_flush()  # 短脚本必须 flush，否则 trace 丢"
      ]},
      { "t": "h2", "text": "踩过的三个坑" },
      { "t": "list", "items": [
        "短脚本不 force_flush：OTLP 是异步批量导出，退出前不 flush trace 直接丢；长驻 Agent 换 BatchSpanProcessor。",
        "thinking 默认开：DeepSeek 新模型默认开思考，多出推理 token、拉高延迟成本；不要时用 extra_body={'thinking': {'type': 'disabled'}}。",
        "默认不采集内容：prompt/completion 原文默认不进 span（敏感），要采集得显式开；面板上「有数据但没属性」多半是后端按旧字段名解析。"
      ]},
      { "t": "quote", "text": "Eval 告诉你「病了」，trace 告诉你「病在哪」。下一步是把 trace_id 回写进 golden set 的每条 case——失败时直接点开对应 trace 看是哪一步错。" }
    ]
  },
  {
    "id": "eval-golden-set",
    "category": "Eval",
    "demo": false,
    "title": "给日志归因建一套 Eval：golden set + 断言脚本，把「感觉变好了」变成通过率",
    "date": "2026-12-03",
    "summary": "不改 prompt 靠体感，改了 prompt 靠玄学。把 journalctl 归因做成 golden set + 字段级断言，每次改动都跑一遍通过率。",
    "tags": ["Eval", "DeepSeek", "日志分析", "Python"],
    "readTime": "7 分钟",
    "blocks": [
      { "t": "p", "text": "日志归因这类任务，最难的不是跑通第一次，而是改了 prompt 之后判断「到底变好还是变坏」。人肉看几十条输出，很容易被最近一条的印象带偏。Eval 就是把这件事变成可重复、可对比的数字。" },
      { "t": "h2", "text": "数据集长什么样" },
      { "t": "p", "text": "一个 cases.jsonl，每行一条真实日志样本 + 期望的结构化结果。字段级断言比整段字符串比对靠谱得多——模型解释措辞变了不算错，只要关键字段对。" },
      { "t": "code", "lang": "json", "lines": [
        "{\"id\":\"c001\",",
        " \"input\":\"Dec  3 10:22:15 host sshd[1234]: Failed password for invalid user admin from 1.2.3.4\",",
        " \"expect\":{\"category\":\"auth_bruteforce\",\"severity\":\"high\",\"entity\":\"sshd\"}}",
        "{\"id\":\"c002\",",
        " \"input\":\"Dec  3 10:25:01 host CRON[2345]: (root) CMD (/usr/bin/backup.sh)\",",
        " \"expect\":{\"category\":\"normal\",\"severity\":\"info\",\"entity\":\"cron\"}}"
      ]},
      { "t": "h2", "text": "断言脚本" },
      { "t": "code", "lang": "python", "lines": [
        "import json, os",
        "from openai import OpenAI",
        "",
        "client = OpenAI(api_key=os.environ['DEEPSEEK_API_KEY'], base_url='https://api.deepseek.com')",
        "cases = [json.loads(l) for l in open('cases.jsonl') if l.strip()]",
        "",
        "def run(case):",
        "    resp = client.chat.completions.create(",
        "        model='deepseek-flash',",
        "        response_format={'type': 'json_object'},",
        "        messages=[{'role':'system','content':'你是日志归因器，只输出 category/severity/entity 三个字段的 JSON。'},",
        "                  {'role':'user','content':case['input']}])",
        "    return json.loads(resp.choices[0].message.content)",
        "",
        "passed = 0",
        "for c in cases:",
        "    got = run(c)",
        "    ok = all(got.get(k) == v for k, v in c['expect'].items())",
        "    passed += ok",
        "    if not ok: print('FAIL', c['id'], 'expect', c['expect'], 'got', got)",
        "",
        "print(f'通过率 {passed}/{len(cases)} = {passed/len(cases):.1%}')"
      ]},
      { "t": "h2", "text": "为什么值得做" },
      { "t": "list", "items": [
        "回归保护：改 prompt、换模型、调参数后，跑一遍就知道有没有退化。",
        "成本可量化：脚本里顺手累加 usage，一次 eval 花多少钱一目了然。",
        "争议可裁决：'这个改动到底好不好'不再是会议上的口舌之争。"
      ]},
      { "t": "quote", "text": "Eval 是抗贬值的能力。工具会换、模型会换，但「把不确定行为变成可度量指标」这套方法论不会过时。" }
    ]
  },
  {
    "id": "mcp-ops-tools",
    "category": "Agent 工程",
    "demo": false,
    "title": "用 FastMCP 把 CentOS 排障命令封装成 MCP Server，接入三个终端 Agent",
    "date": "2026-12-02",
    "summary": "把 df、journalctl、ss 这些排障动作封装成 MCP 工具，让 Claude Code / OpenCode / Goose 都能直接调。附 SDK v2 的破坏性变化提醒。",
    "tags": ["MCP", "Claude Code", "OpenCode", "CentOS"],
    "readTime": "6 分钟",
    "blocks": [
      { "t": "p", "text": "终端 Agent 再聪明，也得靠工具才能碰到真实系统。MCP 就是那层标准化的「手」。把常用排障命令封装一次，三个 Agent 都能用。" },
      { "t": "h2", "text": "一个最小工具" },
      { "t": "code", "lang": "python", "lines": [
        "from mcp.server.fastmcp import FastMCP",
        "import subprocess",
        "",
        "mcp = FastMCP('ops-tools')",
        "",
        "@mcp.tool()",
        "def disk_usage(path: str = '/') -> str:",
        "    \"\"\"查看磁盘使用情况，返回 df -h 结果。\"\"\"",
        "    return subprocess.check_output(['df', '-h', path], text=True)",
        "",
        "@mcp.tool()",
        "def recent_errors(unit: str, n: int = 50) -> str:",
        "    \"\"\"查某个 systemd 服务的近期错误日志。\"\"\"",
        "    return subprocess.check_output(",
        "        ['journalctl', '-u', unit, '-p', 'err', '-n', str(n), '--no-pager'], text=True)"
      ]},
      { "t": "h2", "text": "接入客户端" },
      { "t": "list", "items": [
        "Claude Code：claude mcp add --transport stdio ops -- python /path/to/server.py",
        "OpenCode：在 opencode.json 的 mcp 字段写 local 类型、command 数组。",
        "Goose：在配置文件里加扩展，指向同一个 stdio server。"
      ]},
      { "t": "h2", "text": "一个必须注意的坑" },
      { "t": "p", "text": "CentOS 7 默认 Python 2.7，MCP Python SDK 需要 3.10+，得先上 pyenv/venv。另外 MCP Python SDK v2 有破坏性变化，老教程里的装饰器写法和传输层 API 可能对不上，升级前先查迁移说明。" },
      { "t": "quote", "text": "工具封装的价值不在于命令本身，而在于把「人肉敲命令」变成「Agent 可组合的能力」——这是从运维到 AI 工程的关键一步。" }
    ]
  },
  {
    "id": "cost-governance",
    "category": "成本治理",
    "demo": false,
    "title": "LLM 成本治理：token 到底花在哪了，以及模型路由怎么省一半钱",
    "date": "2026-11-28",
    "summary": "把所有调用按 case、按模型记下 input/output token，你会发现钱主要烧在几个意想不到的地方。附一个简单的模型路由策略。",
    "tags": ["成本治理", "模型路由", "DeepSeek"],
    "readTime": "6 分钟",
    "blocks": [
      { "t": "p", "text": "成本治理的第一步不是省钱，是看清楚钱花在哪。有了 trace 里的 gen_ai.usage.input_tokens / output_tokens 属性，就能按 case、按模型、按调用方做归因。" },
      { "t": "h2", "text": "三个常见的烧钱点" },
      { "t": "list", "items": [
        "thinking 默认开启：推理 token 也算钱，不需要的任务显式关掉。",
        "上下文堆积：Agent 多轮循环里历史消息越滚越大，input token 指数增长，该截断就截断。",
        "模型一刀切：所有 case 都用最贵的模型，其实简单分类任务用 flash 就够了。"
      ]},
      { "t": "h2", "text": "一个路由策略" },
      { "t": "code", "lang": "python", "lines": [
        "def pick_model(case: dict) -> str:",
        "    # 简单规则先上，复杂任务再升级；用 eval 验证省钱不掉分",
        "    if case['type'] in ('classify', 'extract') and case['len'] < 500:",
        "        return 'deepseek-flash'",
        "    return 'deepseek-v4-pro'"
      ]},
      { "t": "quote", "text": "别凭感觉路由。用 golden set 跑两遍——便宜模型和贵模型分别多少通过率、多少钱——数据会告诉你哪条 case 值得升级。" }
    ]
  },
  {
    "id": "deepseek-json-log",
    "category": "LLM 工程",
    "demo": false,
    "title": "用 DeepSeek JSON Output 把 journalctl 日志做成结构化归因与告警降噪",
    "date": "2026-11-20",
    "summary": "让模型只输出固定 JSON schema，日志归因结果直接进告警管道。response_format 一行配置，省掉正则解析的苦。",
    "tags": ["DeepSeek", "JSON Output", "日志", "告警"],
    "readTime": "5 分钟",
    "blocks": [
      { "t": "p", "text": "日志归因的结果要进自动告警管道，就不能是一段自由文本——下游没法解析。JSON Output 让模型只输出符合 schema 的 JSON，省掉写正则提取的苦。" },
      { "t": "code", "lang": "python", "lines": [
        "resp = client.chat.completions.create(",
        "    model='deepseek-flash',",
        "    response_format={'type': 'json_object'},",
        "    messages=[{'role':'system', 'content':",
        "        '输出 JSON：{\"category\":..., \"severity\":..., \"need_alert\": true/false}'},",
        "              {'role':'user', 'content': log_line}])",
        "result = json.loads(resp.choices[0].message.content)"
      ]},
      { "t": "h2", "text": "降噪的关键" },
      { "t": "p", "text": "别让模型直接决定告不告警——让它输出 need_alert 字段和 severity，再由确定的规则层（比如 severity == high 且同类事件 5 分钟内 < 3 次）决定是否通知。模型负责理解，规则负责决策，职责分开才可控。" },
      { "t": "list", "items": [
        "旧模型名 deepseek-chat / deepseek-reasoner 已弃用，现用 deepseek-flash / deepseek-v4-pro。",
        "base_url 填 https://api.deepseek.com，OpenAI SDK 直接兼容。",
        "JSON Output 也可能偶发不合法，解析外层要 try/except 兜底。"
      ]}
    ]
  },
  {
    "id": "agent-loop",
    "category": "Agent 工程",
    "demo": false,
    "title": "手写一个 Agent 循环：从 tool calling 到多轮迭代的完整闭环",
    "date": "2026-11-12",
    "summary": "不用框架，自己实现「模型出 tool_calls → 本地执行 → 结果回灌 → 迭代」的循环，才能真正理解 Agent 在做什么。",
    "tags": ["Agent", "Tool Calling", "Python"],
    "readTime": "7 分钟",
    "blocks": [
      { "t": "p", "text": "用了框架之后，Agent 那层变得很神秘。自己手写一遍循环，是理解 Agent 最快的方式——核心其实就几十行。" },
      { "t": "code", "lang": "python", "lines": [
        "messages = [{'role': 'user', 'content': '查一下 / 的使用率，超 80% 就列出大文件'}]",
        "",
        "for _ in range(MAX_STEPS):",
        "    resp = client.chat.completions.create(model='deepseek-flash',",
        "        messages=messages, tools=TOOLS)",
        "    msg = resp.choices[0].message",
        "    messages.append(msg)",
        "",
        "    if not msg.tool_calls:",
        "        print('最终答案:', msg.content); break",
        "",
        "    for call in msg.tool_calls:",
        "        result = dispatch(call.function.name, json.loads(call.function.arguments))",
        "        messages.append({'role': 'tool', 'tool_call_id': call.id, 'content': result})"
      ]},
      { "t": "h2", "text": "三个必须自己踩的坑" },
      { "t": "list", "items": [
        "每轮都要把完整的 messages 回灌，少一条上下文就断。",
        "工具结果必须是 role='tool' 且带 tool_call_id，否则模型对不上号。",
        "一定要设 MAX_STEPS 上限，否则工具互相触发能跑到天荒地老。"
      ]},
      { "t": "quote", "text": "写完这个循环再看 LangChain / Claude Code，你会发现所谓 Agent 框架，本质就是把这个循环包装得更健壮。" }
    ]
  },
  {
    "id": "yuniudao-tonghuoguo",
    "category": "生活",
    "demo": false,
    "title": "煜牛道铜火锅（全运路）实测：酸菜锅 + 生蚝肉筋",
    "date": "2026-10-31",
    "summary": "浑南全运路铜火锅实测：酸菜锅涮生蚝肉筋，两人约200。门牌：智慧大街6-21号（1门）。",
    "tags": ["浑南", "火锅", "实测"],
    "readTime": "2 分钟",
    "blocks": [
      { "t": "p", "text": "【小卡片 · 浑南区饭店推荐】煜牛道铜火锅（原记「一牛道·煜」）。" },
      { "t": "p", "text": "地址：沈阳市浑南区智慧大街6-21号（1门）。早年按商圈记的是「全运路」，工商登记的经营场所落在智慧大街，导航请按门牌走。" },
      { "t": "p", "text": "菜品实测：酸菜锅底，涮生蚝、肉筋，锅味够冲、配料实在。预算两人约 200 出头，浑南火锅里偏贵，适合偶尔改善。" },
      { "t": "p", "text": "一句话：想吃铜火锅、又愿意多花一点时，全运路这顿可以记一笔。" }
    ]
  },
  {
    "id": "ooedo-onsen-kids",
    "category": "生活",
    "demo": false,
    "title": "带娃去大江户温泉（浑南）：一票制、可过夜、冷门淘气堡",
    "date": "2026-10-31",
    "summary": "浑南西路10甲-6号。门票为主、额外消费少；三四岁可泡澡；淘气堡人少。",
    "tags": ["带娃", "温泉", "实测"],
    "readTime": "2 分钟",
    "blocks": [
      { "t": "p", "text": "【小卡片 · 带娃】大江户温泉（浑南店）。适合不想跟人挤、一个人带孩子玩的家长。" },
      { "t": "p", "text": "地址：沈阳市浑南区浑南西路10甲-6号（红星美凯龙对面）。用户实测：现在也可以过夜，具体以前台为准。" },
      { "t": "p", "text": "为什么推荐：没有那么多额外消费点，基本一张门票就能玩。淘气堡有，但很小、偏冷门，人不多，正好适合不想扎堆的带娃局。" },
      { "t": "p", "text": "一句话：嫌人多、又想一票搞定带娃泡澡+小玩，浑南大江户可以记一笔。" }
    ]
  }
];
