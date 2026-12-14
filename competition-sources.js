/* =============================================================================
   赛事官方数据快照（自动生成，请勿手工编辑）
   -----------------------------------------------------------------------------
   生成：node tools/refresh-comp-sources.js [--fetch]
   来源：tools/comp-knowledge.js（人工核实的规则知识库）+ 官网在线抓取（--fetch）
   字段：nodes[].src       verified=官网已核实 | fetch=在线抓取待确认 | pending=未取到，见 reason
        nodes[].reason     未取到日期的具体原因（绝不静默跳过）
        nodes[].reasonType notpublished/blocked/spa/network/badurl/archive/rolling
        nodes[].candidates 与节点语义匹配的官网候选日期（已排除举办期与暂定日期）
        timeline[]         官网公布的赛季时间线，信息展示，不冒充 DDL
        rules/rulesSrc/rulesNote 赛事规则要点 / 来源级别 / 复核提示
        cycle/season       赛季周期提示（不冒充官方 DDL）
   快照生成时间：2026-12-10  |  由页面加载时自动装载，无需手动同步
   ============================================================================= */
window.COMP_CAT_ORDER=["数学类","化学类","物理类","生物类","计算机类","商科类","法律类","语言类","科创类","写作类","综合类"];
window.COMP_SOURCES=
[
 {
  "cat": "数学类",
  "name": "JMC英国初级数学挑战",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/jmc-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-04-21",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/jmc-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-04-30",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/jmc-en/"
   },
   {
    "n": "【中国大陆】JMO 报名截止 DDL",
    "date": "2026-06-01",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/jmc-en/"
   },
   {
    "n": "【中国大陆】JMO 正式考试",
    "date": "2026-06-10",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/jmc-en/"
   }
  ],
  "rules": "UKMT Junior Mathematical Challenge，面向 13 岁及以下（Year 8 及以下）学生；60 分钟 25 道选择题，满分 125 分，答对得分、答错不扣分。高分者获证书并可选拔参加 Junior Mathematical Olympiad (JMO)。中国大陆由阿思丹承办，考期与英国本土不同。",
  "rulesSrc": "official",
  "rulesNote": "计分细则与 JMO 晋级线以当年 UKMT / 阿思丹官方手册为准。",
  "cycle": "每年 4-5 月（英国本土），中国大陆赛区以阿思丹公告为准",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "化学类",
  "name": "UKChO 英国化学奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/ukcho-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://edu.rsc.org/enrichment/uk-chemistry-olympiad"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2027-01-18",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ukcho-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2027-01-22",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ukcho-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://edu.rsc.org/enrichment/uk-chemistry-olympiad",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://edu.rsc.org/enrichment/uk-chemistry-olympiad",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://edu.rsc.org/enrichment/uk-chemistry-olympiad",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "英国皇家化学会 (RSC) 主办，面向 A-Level / 同等年级学生；笔试约 2 小时，涵盖无机、有机、物理化学与分析综合题，允许使用非编程计算器。中国大陆由阿思丹承办，高分者进入英国国家队选拔链。",
  "rulesSrc": "official",
  "rulesNote": "题型与时长每年微调，以 RSC 当年试卷说明为准。",
  "cycle": "每年 1-2 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "物理类",
  "name": "BPhO英国物理奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.bpho.org.uk/bpho/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】BPhO Round 0 报名截止 DDL",
    "date": "2026-09-20",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "n": "【中国大陆】BPhO Round 0 考试",
    "date": "2026-09-30",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "n": "【中国大陆】BPhO Round 1 考试",
    "date": "2026-11-10",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "n": "【中国大陆】BPhO Round 2 报名截止 DDL",
    "date": "2027-02-09",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "n": "【中国大陆】BPhO Round 2 考试",
    "date": "2027-02-21",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bpho-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "官网已公布赛季时间线（Registration Deadline 2026-09-20 · Enroll 2027-02-09），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "官网已公布赛季时间线（Registration Deadline 2026-09-20 · Enroll 2027-02-09），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "官网已公布赛季时间线（Registration Deadline 2026-09-20 · Enroll 2027-02-09），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "英国物理奥林匹克，面向高中各年级。Round 1 约 2 小时 40 分钟，分 Section 1 短题与 Section 2 长题，覆盖力学、电磁、热学与现代物理；中国大陆由阿思丹承办并增设 Round 0 预热/选拔，Round 1 高分者获邀 Round 2。",
  "rulesSrc": "official",
  "rulesNote": "Round 0 为近年新增环节，赛制以 BPhO 官网当年说明为准。",
  "cycle": "每年 11 月（Round 1）、次年 2 月（Round 2）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-09-20",
    "label": "Registration Deadline",
    "tentative": false
   },
   {
    "date": "2027-02-09",
    "label": "Enroll",
    "tentative": false
   }
  ]
 },
 {
  "cat": "物理类",
  "name": "IPC&SPC",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.bpho.org.uk/bpho/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】IPC/SPC MCQ 报名截止 DDL",
    "date": "2027-01-25",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】IPC/SPC MCQ 考试",
    "date": "2027-02-03",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】IPC/SPC 报名截止 DDL",
    "date": "2027-02-22",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】IPC/SPC 正式考试",
    "date": "2027-03-05",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】IPC/SPC Final 报名截止 DDL",
    "date": "2027-06-15",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】IPC/SPC Final",
    "date": "2027-06-26",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-01-25",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-01-25",
      "kind": "deadline",
      "label": "Deadline",
      "evidence": "he UK will be awarded on the basis of the thresholds for each award.) Deadline: Jan. 25, 2027 IPC&SPC Online Performance Report/Award List 2022 Performance Report IPC&SPC Rules Langua",
      "passed": false,
      "suggest": true
     },
     {
      "date": "2027-02-22",
      "kind": "deadline",
      "label": "Deadline",
      "evidence": "gether with their British competitors but are compared by boundaries.) Deadline Feb. 22, 2027 IPC&SPC Final Rules Language Question Language: English Answer Language: Both English and",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "he UK will be awarded on the basis of the thresholds for each award.) Deadline: Jan. 25, 2027 IPC&SPC Online Performance Report/Award List 2022 Performance Report IPC&SPC Rules Langua",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "2027-06-26",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-06-26",
      "kind": "exam",
      "label": "Final",
      "evidence": "2027 (Wed.) 17:00-18:00 IPC&SPC: Mar. 5, 2027 (Fir.) 17:00-18:00 IPC&SPC Final: Jun. 26, 2027 (Sat.) Introduction The British Physics Olympiad is a charitable trust overseen by a comm",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "2027 (Wed.) 17:00-18:00 IPC&SPC: Mar. 5, 2027 (Fir.) 17:00-18:00 IPC&SPC Final: Jun. 26, 2027 (Sat.) Introduction The British Physics Olympiad is a charitable trust overseen by a comm",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "官网已公布赛季时间线（Deadline 2027-01-25 · Deadline 2027-02-22 · Final 2027-06-26），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "英国物理奥赛体系中的 Intermediate / Senior Physics Challenge，面向 Year 10-11 / Year 12-13；以 MCQ 选择题与计算题结合，考察物理概念与定量分析。中国大陆由阿思丹承办，含在线 MCQ、线下正式考试与 Final 进阶环节。",
  "rulesSrc": "official",
  "rulesNote": "IPC / SPC 与 Online MCQ 的晋级关系以当年赛程为准。",
  "cycle": "每年 1-3 月（MCQ → 正式考试 → Final）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-01-25",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-02-22",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-06-26",
    "label": "Final",
    "tentative": false
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "AMC8",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/amc8-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://maa.org/student-programs/amc/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2027-01-12",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc8-en/"
   },
   {
    "n": "【中国大陆】准考证下载",
    "date": "2027-01-16",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc8-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2027-01-22",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc8-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2027-01-05",
      "kind": "confirmed",
      "evidence": "MAA 官方 Regular registration closes 2027-01-05",
      "passed": false,
      "suggest": false,
      "confirmed": true
     },
     {
      "date": "2027-01-14",
      "kind": "confirmed",
      "evidence": "MAA 官方 Late registration closes 2027-01-14；早鸟 2026-10-28",
      "passed": false,
      "suggest": false,
      "confirmed": true
     }
    ],
    "confidence": "",
    "evidence": "",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2027-01-21",
      "kind": "confirmed",
      "evidence": "MAA 官方 AMC 8 Competition Week 2027-01-21 ~ 01-27；此处取考试周首日，具体考位日期以报名点为准",
      "passed": false,
      "suggest": false,
      "confirmed": true
     }
    ]
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "MAA 官方仅注明 early March 2027 成绩定稿，未给具体日期；不填单日",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "MAA 主办，面向 8 年级及以下、比赛日未满 14.5 岁的学生；40 分钟 25 道选择题，答对 1 分、答错或不答 0 分，满分 25 分。不晋级 AIME，高分者获 Honor Roll 等荣誉。中国大陆由阿思丹承办，考期与北美不同。",
  "rulesSrc": "official",
  "rulesNote": "年龄/年级门槛与赛区考期以 MAA 及阿思丹当年公告为准。",
  "cycle": "每年 1 月（北美赛区），中国大陆赛区以阿思丹公告为准",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-01-12",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-01-16",
    "label": "Registration",
    "tentative": false
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "AMC10&AMC12",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/amc12-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://maa.org/student-programs/amc/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc12-en/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2026-10-26",
      "kind": "confirmed",
      "evidence": "中国赛区 AMC10/12 A 卷报名截止 2026-10-26（承办方 2026-27 赛程）",
      "passed": true,
      "suggest": false,
      "confirmed": true
     },
     {
      "date": "2026-11-03",
      "kind": "confirmed",
      "evidence": "中国赛区 AMC10/12 B 卷报名截止 2026-11-03（承办方 2026-27 赛程）",
      "passed": true,
      "suggest": false,
      "confirmed": true
     }
    ]
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc12-en/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2026-11-06",
      "kind": "confirmed",
      "evidence": "中国赛区 A 卷 2026-11-06 17:00-18:15；MAA 美东对应 11-05。另有承办方公告写 11-05，以报名点准考证为准",
      "passed": true,
      "suggest": false,
      "confirmed": true
     },
     {
      "date": "2026-11-14",
      "kind": "confirmed",
      "evidence": "中国赛区 B 卷 2026-11-14 17:00-18:15；MAA 美东对应 11-13",
      "passed": true,
      "suggest": false,
      "confirmed": true
     }
    ]
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc12-en/",
    "reason": "中国赛区承办方仅注明「竞赛结束后 6-8 周」可查分，未公布具体日期；不填单日",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2026-10-28",
      "kind": "confirmed",
      "evidence": "MAA 官方 Late registration closes 2026-10-28（最后一个报名 DDL）",
      "passed": true,
      "suggest": false,
      "confirmed": true
     },
     {
      "date": "2026-10-15",
      "kind": "confirmed",
      "evidence": "MAA 官方 Regular registration closes 2026-10-15；早鸟为 2026-09-30",
      "passed": true,
      "suggest": false,
      "confirmed": true
     }
    ]
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "官网 403 反爬，静态抓取不可达；下列日期出自官方 2026-27 赛季政策文件 / 承办方公告，待确认后采纳",
    "reasonType": "blocked",
    "candidates": [
     {
      "date": "2026-11-05",
      "kind": "confirmed",
      "evidence": "MAA 官方 Competition day: AMC 10A / 12A — November 5, 2026",
      "passed": true,
      "suggest": false,
      "confirmed": true
     },
     {
      "date": "2026-11-13",
      "kind": "confirmed",
      "evidence": "MAA 官方 Competition day: AMC 10B / 12B — November 13, 2026",
      "passed": true,
      "suggest": false,
      "confirmed": true
     }
    ]
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://maa.org/student-programs/amc/",
    "reason": "MAA 官方仅注明 mid-December 2026 成绩定稿并发出 AIME 邀请，未给具体日期；不填单日",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "MAA 主办：AMC10 面向 10 年级及以下、AMC12 面向 12 年级及以下，比赛日均未满 19.5 岁；75 分钟 25 道选择题，答对 6 分、不答 1.5 分、答错 0 分，满分 150 分。每年 A/B 两套卷，高分者晋级 AIME。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "AIME 晋级分数线每年按卷面难度划定。",
  "cycle": "每年 11 月（A/B 两套卷），次年 2 月 AIME",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "澳大利亚AMC",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/amc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.amt.edu.au/amc"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/amc-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.amt.edu.au/amc",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.amt.edu.au/amc",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.amt.edu.au/amc",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "澳大利亚数学信托 (AMT) 主办，按年级分 Middle Primary / Upper Primary / Junior / Intermediate / Senior 五个级别；75 分钟 30 题（前 25 题选择、后 5 题填空），答对得分、答错不扣分。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "分级与题量以 AMT 当年手册为准。",
  "cycle": "每年 7-8 月（澳洲），中国大陆赛区多为 9 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "UKMT-SMC英国高级数学挑战",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/smc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://ukmt.org.uk/senior-challenges"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-09-28",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/smc-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-10-08",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/smc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "UKMT Senior Mathematical Challenge，面向 16-19 岁（Year 13 及以下）；90 分钟 25 道选择题，答对 5 分、答错扣 1 分（前 15 题答错不扣分），满分 125 分。高分者晋级 BMO Round 1。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "扣分规则与 BMO 晋级线以当年官方说明为准。",
  "cycle": "每年 10-11 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "剑桥STEP",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名开放",
    "date": "2027-03-01",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-05-04",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   },
   {
    "n": "【海外】STEP Paper 2 考试",
    "date": "2027-06-14",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   },
   {
    "n": "【海外】STEP Paper 3 考试",
    "date": "2027-06-21",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   },
   {
    "n": "【海外】成绩公布",
    "date": "2027-08-12",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.ocr.org.uk/students/step-mathematics/key-dates-and-fees/"
   }
  ],
  "rules": "剑桥大学数学系入学加试，分 STEP 2 / STEP 3，各 3 小时、12 题选答 6 题；基于 A-Level 数学与进阶数学，侧重证明与非常规解题。成绩分 S/1/2/3/U 等级，作为数学及相关专业 conditional offer 条件。",
  "rulesSrc": "official",
  "rulesNote": "2021 年起仅保留 Paper 2 / 3；考务由 OCR 承接，以当年 key dates 为准。",
  "cycle": "每年 5 月报名、6 月考试、8 月出分",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "BMO英国数学奥林匹克竞赛",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/bmo-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://ukmt.org.uk/senior-challenges/british-maths-olympiad-round-1"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】BMO Round 1 报名截止 DDL",
    "date": "2026-11-09",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bmo-en/"
   },
   {
    "n": "【中国大陆】BMO Round 1 考试",
    "date": "2026-11-19",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bmo-en/"
   },
   {
    "n": "【中国大陆】BMO Round 2 报名截止 DDL",
    "date": "2027-01-11",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bmo-en/"
   },
   {
    "n": "【中国大陆】BMO Round 2 考试",
    "date": "2027-01-21",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bmo-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges/british-maths-olympiad-round-1",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges/british-maths-olympiad-round-1",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/senior-challenges/british-maths-olympiad-round-1",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "British Mathematical Olympiad Round 1：3.5 小时 6 道证明题，满分 60 分；高分者（通常约前 100 名）晋级 Round 2（3.5 小时 4 题）。BMO 是英国 IMO 国家队选拔链的第一环。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "晋级名额每年由 UKMT 划定。",
  "cycle": "每年 11 月（Round 1）、次年 1 月（Round 2）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "TMUA-10月考期",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Test of Mathematics for University Admission，2 小时 30 分钟、共 40 道选择题（两部分各 20 题、各 75 分钟），考察数学推理与逻辑，成绩 1.0–9.0。用于剑桥、帝国理工、LSE 等数学/经济相关专业申请筛选。",
  "rulesSrc": "official",
  "rulesNote": "2024 年起由 UAT-UK 统一组织；部分院校只接受特定考期成绩。",
  "cycle": "每年 10 月（10 月考期）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-09-14",
    "label": "deadline",
    "tentative": false
   },
   {
    "date": "2026-09-28",
    "label": "registration deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "TMUA-1月考期",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.undergraduate.study.cam.ac.uk/apply/how/maths-admission-test",
    "reason": "官网已公布赛季时间线（deadline 2026-09-14 · registration deadline 2026-09-28），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "TMUA 1 月考期为同赛季的第二个考期，题型、时长与计分和 10 月考期一致（2 小时 30 分钟 / 40 题 / 1.0–9.0）。成绩用于剑桥、帝国理工、LSE 等数学与经济类专业的申请评估。",
  "rulesSrc": "official",
  "rulesNote": "需确认目标院校是否接受 1 月考期成绩；考务以 UAT-UK 当年公告为准。",
  "cycle": "每年 1 月（1 月考期）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-09-14",
    "label": "deadline",
    "tentative": false
   },
   {
    "date": "2026-09-28",
    "label": "registration deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "袋鼠数学",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/?s=%E8%A2%8B%E9%BC%A0%E6%95%B0%E5%AD%A6"
   },
   {
    "label": "海外 · 官方",
    "url": "https://mathkangaroo.org/mks/registration/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/?s=%E8%A2%8B%E9%BC%A0%E6%95%B0%E5%AD%A6",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/?s=%E8%A2%8B%E9%BC%A0%E6%95%B0%E5%AD%A6",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/?s=%E8%A2%8B%E9%BC%A0%E6%95%B0%E5%AD%A6",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://mathkangaroo.org/mks/registration/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://mathkangaroo.org/mks/registration/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://mathkangaroo.org/mks/registration/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Math Kangaroo 国际数学思维挑战，按年级分 12 个级别（Ecolier 至 Student）；75 分钟 24-30 道趣味选择题，强调逻辑与创造性而非计算量，答错通常扣分、不答 0 分。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "级别划分与计分以 Math Kangaroo 当年规则为准。",
  "cycle": "每年 3-4 月（国际赛），中国大陆赛区以阿思丹公告为准",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "AIME美国数学邀请赛",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.org/amc12/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.org/amc12/",
    "reason": "官网返回 HTTP 404",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.org/amc12/",
    "reason": "官网返回 HTTP 404",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.org/amc12/",
    "reason": "官网返回 HTTP 404",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "American Invitational Mathematics Examination，由 AMC10/12 高分者晋级；3 小时 15 道填空题，答案均为 000-999 的整数，每题 1 分、满分 15 分。AIME I / II 两场，成绩与 AMC 分数合成 USAMO / USAJMO 选拔指数。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "晋级与选拔指数公式每年由 MAA 公布。",
  "cycle": "每年 2 月（AIME I / II）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "牛津MAT考试",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests/mat"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests/mat",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests/mat",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/guide/admissions-tests/mat",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   }
  ],
  "rules": "牛津大学数学、计算机、数学与统计等专业的入学笔试，2 小时 30 分钟；含选择题与简答证明题，基于 A-Level 数学（不要求进阶数学）。成绩用于面试筛选，近年改为在线机考。",
  "rulesSrc": "official",
  "rulesNote": "2024 年起考务由 CAAT 承接，形式以牛津官网当年公告为准。",
  "cycle": "每年 10-11 月（随申请季）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "生物类",
  "name": "ASOB澳大利亚生物奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/asob-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-10-06",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/asob-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-10-17",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/asob-en/"
   }
  ],
  "rules": "澳大利亚科学奥林匹克 (ASI) 生物方向，笔试含选择题与简答，覆盖细胞、遗传、生态、生理与进化，高分者进入国家队选拔营。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 ASI / 阿思丹当年试卷说明为准。",
  "cycle": "每年 10 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "生物类",
  "name": "BBO英国生物奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/bbo-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2027-01-05",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bbo-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2027-01-16",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bbo-en/"
   }
  ],
  "rules": "British Biology Olympiad，由 UK Biology Competitions 主办；约 2 小时的多类型题目（选择、填空、图表分析），覆盖分子生物学、遗传、生态与生理。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "题量与时长每年微调。",
  "cycle": "每年 1 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "生物类",
  "name": "BIO USACN美国生物奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/bious-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.usabo-trc.org/usabo-2025-calendar"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-03-24",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bious-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-04-04",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/bious-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.usabo-trc.org/usabo-2025-calendar",
    "reason": "官网已公布赛季时间线（Deadline 2026-03-24），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.usabo-trc.org/usabo-2025-calendar",
    "reason": "官网已公布赛季时间线（Deadline 2026-03-24），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.usabo-trc.org/usabo-2025-calendar",
    "reason": "官网已公布赛季时间线（Deadline 2026-03-24），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "USABO 中国赛区：Open Exam → Semifinal → National Finals → IBO 国家队选拔。Open Exam 为 50 分钟 50 道选择题，覆盖细胞、遗传、生态、进化与生理。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 USABO-TRC 当年赛程为准。",
  "cycle": "每年 3-4 月（Open Exam）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-03-24",
    "label": "Deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "生物类",
  "name": "Brainbee脑科学挑战-地区活动",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.chinabrainbee.com/nationalprogram"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinabrainbee.com/nationalprogram",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinabrainbee.com/nationalprogram",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinabrainbee.com/nationalprogram",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "国际脑科学挑战面向 13-18 岁中学生；地区/全国活动以笔试为主，覆盖神经解剖、神经生理、感知、学习记忆与脑疾病，进阶为国际总决赛。中国区由 Brain Bee 中国组委会组织。",
  "rulesSrc": "official",
  "rulesNote": "地区→全国→国际三级赛程以组委会当年公告为准。",
  "cycle": "每年 2-4 月（地区活动）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "计算机类",
  "name": "USACO美国信息学奥林匹克",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://usaco.org/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://usaco.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://usaco.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://usaco.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "美国信息学奥林匹克，线上算法竞赛；每赛季 12 月、1 月、2 月各一次月赛加 3 月 US Open，按 Bronze → Silver → Gold → Platinum 分级晋级，提交程序自动评测。免费参加、无固定报名截止。",
  "rulesSrc": "official",
  "rulesNote": "赛期由 usaco.org 每赛季更新；属滚动机制，不宜设「报名截止 DDL」。",
  "cycle": "每赛季 12 月 / 1 月 / 2 月月赛 + 3 月 US Open（滚动开放，无报名 DDL）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "CNEC经济学素养研习活动",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.webloom.cn/bloom_web/#/GameData/CNEC?contestId=1017697392442650626&seasonId=1756057410587557888"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/CNEC?contestId=1017697392442650626&seasonId=1756057410587557888",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/CNEC?contestId=1017697392442650626&seasonId=1756057410587557888",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/CNEC?contestId=1017697392442650626&seasonId=1756057410587557888",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   }
  ],
  "rules": "面向中学生的团队制经济学素养研习活动，含知识测评、案例分析与团队展示环节，由 Webloom / Bloom 平台承载报名与赛程。",
  "rulesSrc": "summary",
  "rulesNote": "平台赛程需登录查看；规则以主办方当年章程为准。",
  "cycle": "按平台赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "物理类",
  "name": "IPC&SPC MCQ",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.bpho.org.uk/bpho/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2027-01-25",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【中国大陆】正式考试（MCQ）",
    "date": "2027-02-03",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ipcspc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-01-25",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-01-25",
      "kind": "deadline",
      "label": "Deadline",
      "evidence": "he UK will be awarded on the basis of the thresholds for each award.) Deadline: Jan. 25, 2027 IPC&SPC Online Performance Report/Award List 2022 Performance Report IPC&SPC Rules Langua",
      "passed": false,
      "suggest": true
     },
     {
      "date": "2027-02-22",
      "kind": "deadline",
      "label": "Deadline",
      "evidence": "gether with their British competitors but are compared by boundaries.) Deadline Feb. 22, 2027 IPC&SPC Final Rules Language Question Language: English Answer Language: Both English and",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "he UK will be awarded on the basis of the thresholds for each award.) Deadline: Jan. 25, 2027 IPC&SPC Online Performance Report/Award List 2022 Performance Report IPC&SPC Rules Langua",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "2027-06-26",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-06-26",
      "kind": "exam",
      "label": "Final",
      "evidence": "2027 (Wed.) 17:00-18:00 IPC&SPC: Mar. 5, 2027 (Fir.) 17:00-18:00 IPC&SPC Final: Jun. 26, 2027 (Sat.) Introduction The British Physics Olympiad is a charitable trust overseen by a comm",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "2027 (Wed.) 17:00-18:00 IPC&SPC: Mar. 5, 2027 (Fir.) 17:00-18:00 IPC&SPC Final: Jun. 26, 2027 (Sat.) Introduction The British Physics Olympiad is a charitable trust overseen by a comm",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/",
    "reason": "官网已公布赛季时间线（Deadline 2027-01-25 · Deadline 2027-02-22 · Final 2027-06-26），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "IPC / SPC Online MCQ 为英国物理挑战的在线选择题轮，面向 Year 10-11 / Year 12-13；以限时 MCQ 考察物理概念与快速定量判断，成绩用于后续正式考试与进阶选拔。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "与线下 IPC/SPC 正式考试的晋级关系以当年赛程为准。",
  "cycle": "每年 1-2 月（Online MCQ）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-01-25",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-02-22",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-06-26",
    "label": "Final",
    "tentative": false
   }
  ]
 },
 {
  "cat": "生物类",
  "name": "iHOSA 健康与公益未来领袖研习社",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.webloom.cn/#/iHOSA"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/#/iHOSA",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/#/iHOSA",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.webloom.cn/#/iHOSA",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   }
  ],
  "rules": "HOSA-Future Health Professionals 体系的中国区研习活动，面向对生物医学 / 健康公益感兴趣的中学生；含知识测评、公益实践项目与团队展示，由 Webloom / Bloom 平台承载报名与赛程。",
  "rulesSrc": "summary",
  "rulesNote": "平台为单页应用，赛程需登录平台查看；规则以主办方当年章程为准。",
  "cycle": "按平台赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "法律类",
  "name": "LNAT",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://lnat.ac.uk/registration/register-for-your-test/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://lnat.ac.uk/registration/register-for-your-test/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://lnat.ac.uk/registration/register-for-your-test/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://lnat.ac.uk/registration/register-for-your-test/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   }
  ],
  "rules": "英国法学院入学测试，机考 135 分钟：Section A 为 12 篇阅读 + 42 道选择题（95 分钟），Section B 为三选一议论文（40 分钟）。成绩用于牛津、剑桥、UCL、KCL 等法学专业的申请筛选。",
  "rulesSrc": "official",
  "rulesNote": "考期与注册窗口按申请季分批开放，以 lnat.ac.uk 当年公告为准。",
  "cycle": "每年 9 月开放注册、10 月起多轮考试（随申请季滚动）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "物理类",
  "name": "ASOP澳大利亚科学奥林匹克竞赛 - 物理",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/asop-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.asi.edu.au/program/australian-science-olympiads/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-10-06",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/asop-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-10-18",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/asop-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.asi.edu.au/program/australian-science-olympiads/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.asi.edu.au/program/australian-science-olympiads/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.asi.edu.au/program/australian-science-olympiads/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "澳大利亚科学奥林匹克 (ASI) 物理方向，笔试含选择题与综合解答，覆盖力学、电磁、波动、热学与现代物理；高分者进入澳大利亚国家队选拔营。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 ASI / 阿思丹当年试卷说明为准。",
  "cycle": "每年 10 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "化学类",
  "name": "CCO",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.cheminst.ca/discover/canadian-chemistry-contest/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】CCO 报名截止 DDL",
    "date": "2026-09-08",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "n": "【中国大陆】CCO 正式考试",
    "date": "2026-09-19",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Canadian Chemistry Olympiad，由加拿大化学会 (CIC) 主办；面向高中生，含笔试与实验环节，高分者进入国家队选拔参加 IChO。中国大陆由阿思丹承办 CCC / CCO 系列。",
  "rulesSrc": "official",
  "rulesNote": "CCC 与 CCO 属不同轮次，晋级关系以当年赛程为准。",
  "cycle": "每年 9 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "IEOC国际经济学奥林匹克",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://ieochina.jinshuju.com/f/BKVZqg"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ieochina.jinshuju.com/f/BKVZqg",
    "reason": "官网无法访问（ERR_TLS_CERT_ALTNAME_INVALID），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ieochina.jinshuju.com/f/BKVZqg",
    "reason": "官网无法访问（ERR_TLS_CERT_ALTNAME_INVALID），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ieochina.jinshuju.com/f/BKVZqg",
    "reason": "官网无法访问（ERR_TLS_CERT_ALTNAME_INVALID），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "国际经济学奥林匹克 (IEO) 中国区选拔，面向中学生团队，含经济学知识测评、案例 / 商业方案与团队展示；报名通过金数据表单与平台完成。",
  "rulesSrc": "summary",
  "rulesNote": "表单页不公开完整赛程，需向主办方索取赛程表。",
  "cycle": "按主办方赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "物理类",
  "name": "Physics Bowl物理杯",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.aapt.org/Programs/PhysicsBowl/regonline.cfm"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "2026-02-25",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.aapt.org/Programs/PhysicsBowl/regonline.cfm"
   }
  ],
  "rules": "AAPT 美国物理教师协会主办的物理杯，面向高中生；45 分钟 40 道选择题，分 Division 1 / Division 2 两个难度组，按年级与选课背景报考，团队取前 5 名成绩计分。",
  "rulesSrc": "official",
  "rulesNote": "报名与考期由 aapt.org 每年 1-2 月公布。",
  "cycle": "每年 2 月报名、3-4 月考试",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "Euclid欧几里得数学竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://cemc.uwaterloo.ca/contests/euclid"
   }
  ],
  "nodes": [
   {
    "n": "【海外】订购截止 DDL",
    "date": "2027-03-11",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://cemc.uwaterloo.ca/contests/euclid"
   },
   {
    "n": "【海外】正式考试（非美洲赛区）",
    "date": "2027-04-07",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://cemc.uwaterloo.ca/contests/euclid"
   }
  ],
  "rules": "加拿大滑铁卢大学 CEMC 欧几里得数学竞赛，面向 12 年级及以下、主要申请北美理工科的学生；2.5 小时 10 道大题（按完整解题过程评分），满分 100 分，侧重代数、几何、数论与组合证明。",
  "rulesSrc": "official",
  "rulesNote": "非美洲赛区需通过授权考点报名，考期与美洲不同。",
  "cycle": "每年 3 月订购、4 月考试（非美洲赛区考期不同）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "IMC英国数学测评（中级）",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/imc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://ukmt.org.uk/intermediate-challenges/intermediate-mathematical-challenge"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2027-01-18",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/imc-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2027-01-28",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/imc-en/"
   },
   {
    "n": "【中国大陆】CMO/HMO/MMO 报名截止 DDL",
    "date": "2027-03-09",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/imc-en/"
   },
   {
    "n": "【中国大陆】CMO/HMO/MMO 考试",
    "date": "2027-03-19",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/imc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/intermediate-challenges/intermediate-mathematical-challenge",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/intermediate-challenges/intermediate-mathematical-challenge",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukmt.org.uk/intermediate-challenges/intermediate-mathematical-challenge",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "UKMT Intermediate Mathematical Challenge，面向 Year 11 及以下；60 分钟 25 道选择题，答对 5 分、答错扣 1 分（前 15 题不扣），满分 125 分。高分者晋级 CMO / HMO / MMO 等中级奥赛。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "晋级线每年划定。",
  "cycle": "每年 1-2 月（IMC）、3 月（CMO/HMO/MMO）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "加拿大滑铁卢大学中（高）级数学竞赛CI(S)MC",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.cemc.uwaterloo.ca/contests/euclid.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-03-11",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://www.cemc.uwaterloo.ca/contests/euclid.html",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-03-11",
      "kind": "deadline",
      "label": "deadline",
      "evidence": "North and South America: Wednesday, April 7, 2027 Ordering deadline: Thursday, March 11, 2027 Contest overview Written annually by over 25 000 participants worldwide, the Euclid Conte",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "North and South America: Wednesday, April 7, 2027 Ordering deadline: Thursday, March 11, 2027 Contest overview Written annually by over 25 000 participants worldwide, the Euclid Conte",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cemc.uwaterloo.ca/contests/euclid.html",
    "reason": "官网已公布赛季时间线（deadline 2027-03-11），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cemc.uwaterloo.ca/contests/euclid.html",
    "reason": "官网已公布赛季时间线（deadline 2027-03-11），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "加拿大滑铁卢大学 CEMC 的 Cayley / Fermat / Gauss / Pascal 等中级数学竞赛系列，按年级分卷；60 分钟 25 道选择题（A/B/C 部分难度递增），答对得分、答错不扣分，满分 150 分，以学校为单位报名。",
  "rulesSrc": "official",
  "rulesNote": "各竞赛对应年级与考期以 CEMC 当年 contest calendar 为准。",
  "cycle": "每年 2-4 月（按各 contests 日历）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-03-11",
    "label": "deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "HMMT哈佛-麻省理工大学数学竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.hmmt.org"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.hmmt.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.hmmt.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.hmmt.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "哈佛-麻省理工数学锦标赛，每年 November 与 February 两场；设代数、几何、组合、数论等个人赛、团队赛与 Guts 轮，团队制报名，难度接近国际奥赛水平。February 场含团队 Proof Round。",
  "rulesSrc": "official",
  "rulesNote": "两场规则与报名窗口不同，以 hmmt.org 当年章程为准。",
  "cycle": "每年 11 月（November）、2 月（February）两场",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "DMMC杜克数学大赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://math.duke.edu/duke-math-meet"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://math.duke.edu/duke-math-meet",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://math.duke.edu/duke-math-meet",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://math.duke.edu/duke-math-meet",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Duke Math Meet 面向高中生的团队制竞赛，含个人赛 (Individual)、团队赛 (Team)、接力赛 (Relay) 与 Power Round 证明题，通常在杜克大学校园举办。",
  "rulesSrc": "official",
  "rulesNote": "赛制与考期以 math.duke.edu 当年公告为准。",
  "cycle": "每年 10-11 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "计算机类",
  "name": "CCC加拿大滑铁卢计算机竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://cemc.uwaterloo.ca/contests/ccc-cco.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-02-11",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "https://cemc.uwaterloo.ca/contests/ccc-cco.html",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-02-11",
      "kind": "deadline",
      "label": "deadline",
      "evidence": "rth and South America: Thursday, February 18, 2027 Ordering deadline: Thursday, February 11, 2027 Contest overview The Canadian Computing Competition (CCC) is a fun challenge for particip",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "rth and South America: Thursday, February 18, 2027 Ordering deadline: Thursday, February 11, 2027 Contest overview The Canadian Computing Competition (CCC) is a fun challenge for particip",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://cemc.uwaterloo.ca/contests/ccc-cco.html",
    "reason": "官网已公布赛季时间线（deadline 2027-02-11），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://cemc.uwaterloo.ca/contests/ccc-cco.html",
    "reason": "官网已公布赛季时间线（deadline 2027-02-11），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Canadian Computing Competition (CEMC)，分 Junior / Senior 两组；3 小时 5 道编程题，语言不限、自动评测，高分者受邀参加 CCO 及加拿大国家队选拔营。",
  "rulesSrc": "official",
  "rulesNote": "以 CEMC 当年赛程为准。",
  "cycle": "每年 2 月",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-02-11",
    "label": "deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "物理类",
  "name": "JPC英国物理初级挑战",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/jpc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.bpho.org.uk/bpho/JPC.html"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-11-10",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/jpc-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-11-21",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/jpc-en/"
   },
   {
    "n": "【中国大陆】JPC Final",
    "date": "2027-05-01",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/jpc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/JPC.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-10 · final 2026-11-21），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/JPC.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-10 · final 2026-11-21），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.bpho.org.uk/bpho/JPC.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-10 · final 2026-11-21），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Junior Physics Challenge，面向 Year 9-10；以选择题与趣味物理题为主，由 BPhO 体系组织，高分者获 JPC Final 邀请。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "赛程以 BPhO / 阿思丹当年公告为准。",
  "cycle": "每年 11 月（初赛）、次年 5 月（Final）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-11-10",
    "label": "Registration deadline",
    "tentative": false
   },
   {
    "date": "2026-11-21",
    "label": "final",
    "tentative": false
   }
  ]
 },
 {
  "cat": "物理类",
  "name": "CAP加拿大物理奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/cap-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/cap-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/cap-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/cap-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "CAP High School Prize Exam，由加拿大物理学会主办；约 2.5 小时的选择题与解答题，覆盖力学、电磁、光学与现代物理，高分者进入国家队选拔。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 CAP / 阿思丹当年试卷说明为准。",
  "cycle": "每年 3-4 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "生物类",
  "name": "IBO英国中级生物奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/ibo-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://ukbiologycompetitions.org/intermediatebiologyolympiad.html"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-11-02",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/ibo-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-11-07",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/ibo-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukbiologycompetitions.org/intermediatebiologyolympiad.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-02），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukbiologycompetitions.org/intermediatebiologyolympiad.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-02），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://ukbiologycompetitions.org/intermediatebiologyolympiad.html",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-11-02），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Intermediate Biology Olympiad，面向 Year 9-11；约 60 分钟选择题与图表分析，覆盖细胞、遗传、生态与生理。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "题量与时长以 UK Biology Competitions 当年规则为准。",
  "cycle": "每年 11 月",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-11-02",
    "label": "Registration deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "化学类",
  "name": "CCC 加拿大化学思维挑战",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.cheminst.ca/discover/canadian-chemistry-contest/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】CCC 报名截止 DDL",
    "date": "2027-04-12",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "n": "【中国大陆】CCC 正式考试",
    "date": "2027-04-21",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/ccc-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.cheminst.ca/discover/canadian-chemistry-contest/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Canadian Chemistry Challenge，由 CIC 主办，面向高中生；约 90 分钟选择题与简答题，覆盖无机、有机、物化与分析，高分者晋级 CCO。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "与 CCO 为不同轮次。",
  "cycle": "每年 4 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "语言类",
  "name": "IOLC 国际语言学活动",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "http://www.ioling.org.cn/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.ioling.org.cn/",
    "reason": "官网已公布赛季时间线（中国站 2027-04-16 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.ioling.org.cn/",
    "reason": "官网已公布赛季时间线（中国站 2027-04-16 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.ioling.org.cn/",
    "reason": "官网已公布赛季时间线（中国站 2027-04-16 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "国际语言学奥林匹克中国区活动，面向中学生；题目为自足式语言谜题，考察逻辑推理与语言结构分析，无需预先掌握该语言。含个人赛与团队赛，优胜者晋级 IOL 国际赛。",
  "rulesSrc": "summary",
  "rulesNote": "中国区选拔流程以 ioling.org.cn 当年公告为准。",
  "cycle": "每年 3-4 月（中国区）",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2027-04-16",
    "label": "中国站",
    "tentative": true
   }
  ]
 },
 {
  "cat": "数学类",
  "name": "CCL北美微积分测评",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.seedasdan.asia/en/ccl-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-04-04",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ccl-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-04-12",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "https://www.seedasdan.asia/en/ccl-en/"
   }
  ],
  "rules": "北美微积分测评 (Calculus Challenge / CCL)，面向修读微积分课程的高中生；以 AP / 大学先修微积分为范围，限时完成选择题与解答题。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "考纲与题目语言以当年官方说明为准。",
  "cycle": "每年 4 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "化学类",
  "name": "JCCO 加拿大初级化学奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/jcco-en/"
   },
   {
    "label": "海外 · 官方",
    "url": "https://www.jcco-occj.ca/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "2026-12-01",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/jcco-en/"
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "2026-12-12",
    "src": "verified",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/jcco-en/"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.jcco-occj.ca/",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-12-01），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.jcco-occj.ca/",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-12-01），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.jcco-occj.ca/",
    "reason": "官网已公布赛季时间线（Registration deadline 2026-12-01），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Junior Canadian Chemistry Olympiad，面向低年级高中生；以选择题与基础化学题为主，是 CCC / CCO 体系的入门轮。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 CIC / 阿思丹当年规则为准。",
  "cycle": "每年 12 月",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-12-01",
    "label": "Registration deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "化学类",
  "name": "ASOC 澳大利亚化学奥林匹克",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/asoc-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/asoc-en/",
    "reason": "官网已公布赛季时间线（Deadline 2026-10-06），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/asoc-en/",
    "reason": "官网已公布赛季时间线（Deadline 2026-10-06），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/asoc-en/",
    "reason": "官网已公布赛季时间线（Deadline 2026-10-06），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Australian Science Olympiads 化学方向，由 ASI 体系组织；笔试含选择题与综合简答，覆盖无机、有机、物化与分析，高分者进入国家队选拔营。中国大陆由阿思丹承办。",
  "rulesSrc": "official",
  "rulesNote": "以 ASI 当年试卷说明为准。",
  "cycle": "每年 10 月",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-10-06",
    "label": "Deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "物理类",
  "name": "SIN加拿大滑铁卢牛顿物理思维挑战",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.seedasdan.asia/en/sin-en/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/sin-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/sin-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.seedasdan.asia/en/sin-en/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Sir Isaac Newton Exam，由 CEMC 主办；约 90 分钟 12-16 道选择题与解答题，侧重力学与定量分析，面向高中生，以学校为单位报名。",
  "rulesSrc": "official",
  "rulesNote": "以 CEMC 当年赛程为准。",
  "cycle": "每年 5 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "物理类",
  "name": "F＝ma EXAM",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.aapt.org/physicsteam/2025/registration.cfm"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.aapt.org/physicsteam/2025/registration.cfm",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.aapt.org/physicsteam/2025/registration.cfm",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.aapt.org/physicsteam/2025/registration.cfm",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "F=ma Exam 是美国物理国家队 (US Physics Team) 选拔第一轮，由 AAPT 组织；75 分钟 25 道选择题，范围为力学（不含电磁/热学），答对 1 分、答错扣 0.25 分。高分者晋级 USAPhO。",
  "rulesSrc": "official",
  "rulesNote": "计分与晋级线以 AAPT 当年规则为准。",
  "cycle": "每年 1 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "SMO新加坡数学奥林匹克",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://sgmathsociety.org/singapore-mathematical-olympiad-smo/competition-schedule-2022/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://sgmathsociety.org/singapore-mathematical-olympiad-smo/competition-schedule-2022/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://sgmathsociety.org/singapore-mathematical-olympiad-smo/competition-schedule-2022/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://sgmathsociety.org/singapore-mathematical-olympiad-smo/competition-schedule-2022/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Singapore Mathematical Olympiad，由新加坡数学会主办；按 Junior / Senior / Open 分组，含第一轮短线题与第二轮证明题，是新加坡 IMO 国家队选拔基础，多经学校报名。",
  "rulesSrc": "official",
  "rulesNote": "报名与赛程以 SMS 当年公告为准。",
  "cycle": "每年 5-7 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "数学类",
  "name": "AIMO",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://amt.edu.au/aimo"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://amt.edu.au/aimo",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://amt.edu.au/aimo",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://amt.edu.au/aimo",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   }
  ],
  "rules": "Australian Intermediate Mathematics Olympiad，AMT 面向 Year 7-10 的奥赛性质笔试；约 4 小时 8-10 道证明题，强调完整推导与证明过程，是澳大利亚数学奥赛选拔链一环。",
  "rulesSrc": "official",
  "rulesNote": "以 AMT 当年规则为准。",
  "cycle": "每年 8-9 月",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "丘成桐",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "http://www.yau-awards.com/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.yau-awards.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.yau-awards.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "http://www.yau-awards.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "丘成桐中学科学奖设数学、物理、化学、生物、计算机、经济金融建模六个学科；以 1-3 人团队提交原创研究论文，经初审、分赛区答辩到全球总决赛答辩评审，重视研究过程、原创性与学术规范。",
  "rulesSrc": "summary",
  "rulesNote": "各学科规则与论文格式以 yau-awards.com 当年章程为准。",
  "cycle": "每年 5-9 月报名与提交、11-12 月答辩",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "ISEF再生元国际科学与工程大奖赛",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.societyforscience.org/isef/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/isef/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/isef/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/isef/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Regeneron ISEF 面向 9-12 年级学生；须先通过附属赛 / 地区赛晋级，提交研究论文、展板与伦理审查材料，现场答辩评审，按 17 个学科类别评奖。每年 5 月举办总决赛。",
  "rulesSrc": "official",
  "rulesNote": "参赛资格与附属赛晋级路径以 societyforscience.org 当年规则为准。",
  "cycle": "每年 1-3 月附属赛、5 月全球总决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "Regeneron Science Talent Search",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.societyforscience.org/regeneron-sts/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/regeneron-sts/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/regeneron-sts/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.societyforscience.org/regeneron-sts/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "面向美国高中毕业年级学生的科研竞赛；提交原创研究报告、成绩单与推荐信，评出 300 名学者 → 40 名决赛者，决赛在华盛顿进行答辩并决出前十名。",
  "rulesSrc": "official",
  "rulesNote": "资格限制严格（身份/学籍），中国学生通常经 ISEF 等其他通道参与。",
  "cycle": "每年 1 月申请截止、3 月决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "Marshall Society Essay Competition",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://docs.google.com/document/d/1mvv88C4Auy2NMnLq0X9dwWxvi_BEbUyVzBXMluYLIdQ/edit?tab=t.0#heading=h.eq31yd657gzj"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://docs.google.com/document/d/1mvv88C4Auy2NMnLq0X9dwWxvi_BEbUyVzBXMluYLIdQ/edit?tab=t.0#heading=h.eq31yd657gzj",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://docs.google.com/document/d/1mvv88C4Auy2NMnLq0X9dwWxvi_BEbUyVzBXMluYLIdQ/edit?tab=t.0#heading=h.eq31yd657gzj",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://docs.google.com/document/d/1mvv88C4Auy2NMnLq0X9dwWxvi_BEbUyVzBXMluYLIdQ/edit?tab=t.0#heading=h.eq31yd657gzj",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "剑桥大学 Marshall Society 经济学论文竞赛，围绕当年给定的经济学题目提交英文论文（通常 1500 词以内），评审看重经济推理、论证结构与原创性，设一等奖及入围奖。",
  "rulesSrc": "summary",
  "rulesNote": "题目、字数与资格每年更新，以 Marshall Society 当年公告为准。",
  "cycle": "每年 7-8 月（暑期提交）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "John Locke 写作比赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.johnlockeinstitute.com/essay-competition"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名开放",
    "date": "2026-02-02",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   },
   {
    "n": "【海外】报名截止 DDL",
    "date": "2026-03-31",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   },
   {
    "n": "【海外】提交截止 DDL",
    "date": "2026-05-31",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   },
   {
    "n": "【海外】晚提交截止 DDL",
    "date": "2026-06-07",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   },
   {
    "n": "【海外】入围通知",
    "date": "2026-07-07",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   },
   {
    "n": "【海外】颁奖典礼",
    "date": "2026-10-03",
    "src": "verified",
    "zone": "海外赛区",
    "site": "https://www.johnlockeinstitute.com/essay-competition"
   }
  ],
  "rules": "John Locke Institute 论文竞赛，面向 18 岁及以下（Junior 组 14 岁及以下）；设哲学、政治、经济、历史、心理、神学、法律七类题目，提交不超过 2000 词的英文论文，需先注册再提交，入围者受邀参加牛津颁奖典礼。",
  "rulesSrc": "official",
  "rulesNote": "题目与字数每年更新；晚提交需缴纳费用并在规定宽限期内完成。",
  "cycle": "每年 2 月开放、5 月底提交截止、7 月入围、10 月颁奖",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "纽约时报夏季读写比赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.nytimes.com/column/learning-contests?module=inline"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/column/learning-contests?module=inline",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/column/learning-contests?module=inline",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/column/learning-contests?module=inline",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "纽约时报 Learning Network 夏季读写比赛，暑期每周一期，学生就当周《纽约时报》内容提交 250 词以内的短评 / 写作，按周评选 Winners 与 Honorable Mentions，滚动参与、无统一报名截止。",
  "rulesSrc": "summary",
  "rulesNote": "每期主题与字数以当周 Learning Network 公告为准。",
  "cycle": "每年 6-8 月，按周滚动开题",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "纽约时报观点写作比赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.nytimes.com/2024/08/08/learning/open-letters-our-opinion-writing-contest.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/open-letters-our-opinion-writing-contest.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/open-letters-our-opinion-writing-contest.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/open-letters-our-opinion-writing-contest.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "纽约时报 Open Letters / Opinion Writing Contest，学生围绕公共议题撰写观点性短文（通常 400-450 词），按当期主题投稿，设 Winners 与 Honorable Mentions。",
  "rulesSrc": "summary",
  "rulesNote": "主题与截止以当期公告为准。",
  "cycle": "按当期主题滚动开赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "纽约时报个人叙事写作",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.nytimes.com/2024/08/08/learning/tiny-memoir-contest-for-students-write-a-100-word-personal-narrative.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/tiny-memoir-contest-for-students-write-a-100-word-personal-narrative.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/tiny-memoir-contest-for-students-write-a-100-word-personal-narrative.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/08/08/learning/tiny-memoir-contest-for-students-write-a-100-word-personal-narrative.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "纽约时报 Tiny Memoir 比赛，用 100 词以内写一段个人叙事，强调细节选取与叙事张力，篇幅极短、参与门槛低。",
  "rulesSrc": "summary",
  "rulesNote": "主题与截止以当期公告为准。",
  "cycle": "按当期主题滚动开赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "纽约时报学生评论比赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.nytimes.com/2024/07/25/learning/our-2024-25-student-contest-calendar.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/07/25/learning/our-2024-25-student-contest-calendar.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/07/25/learning/our-2024-25-student-contest-calendar.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.nytimes.com/2024/07/25/learning/our-2024-25-student-contest-calendar.html",
    "reason": "官网无法访问（请求超时（9s）），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "纽约时报学生评论比赛，学生对文化作品 / 新闻事件撰写评论短文，按当季公布的主题与字数投稿，全年分多轮滚动评选。",
  "rulesSrc": "summary",
  "rulesNote": "每轮主题与截止以 Learning Network 学生竞赛日历为准。",
  "cycle": "按学年赛季滚动开赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "The Concord Review",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://tcr.org/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://tcr.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://tcr.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://tcr.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "面向高中生发表历史研究论文（通常 4000-6000 词，含脚注与参考文献），按季刊滚动收稿，录用率约 5%；发表即可用于大学申请，全年可投、无固定赛季与统一截止日。",
  "rulesSrc": "official",
  "rulesNote": "投稿格式与审稿周期以 tcr.org 为准。",
  "cycle": "按季刊滚动收稿（春/夏/秋/冬），无固定截止",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "HIEEC哈佛国际经济学论文",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.thehuea.org/general-8"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.thehuea.org/general-8",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.thehuea.org/general-8",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.thehuea.org/general-8",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "哈佛国际经济学论文竞赛 (HIEEC / HUEA)，围绕当年给定的经济学议题提交英文论文（通常 1500-2000 词），由 HUEA 与相关学术社群评审，设金银铜奖与入围。",
  "rulesSrc": "summary",
  "rulesNote": "题目、字数与截止以 thehuea.org 当年公告为准。",
  "cycle": "按主办方赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "写作类",
  "name": "HIR哈佛国际评论学术写作",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "http://harvardinternationalreview.com"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "2027-01-02",
    "src": "fetch",
    "zone": "海外赛区",
    "site": "http://harvardinternationalreview.com",
    "reason": "",
    "reasonType": "",
    "candidates": [
     {
      "date": "2027-01-02",
      "kind": "deadline",
      "label": "Deadline",
      "evidence": "Defense Day October 5, 2026 Fall 2026 / Winter 2026 Article Submission Deadline January 2, 2027 HIR Defense Day February 5, 2027 Contest Prizes All submissions will receive a score from",
      "passed": false,
      "suggest": true
     }
    ],
    "confidence": "high",
    "evidence": "Defense Day October 5, 2026 Fall 2026 / Winter 2026 Article Submission Deadline January 2, 2027 HIR Defense Day February 5, 2027 Contest Prizes All submissions will receive a score from",
    "fetchedAt": "2026-12-10"
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://harvardinternationalreview.com",
    "reason": "官网已公布赛季时间线（Deadline 2026-05-31 · Deadline 2026-07-11 · Deadline 2026-08-24 · Deadline 2026-10-05），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": [
     {
      "date": "2027-02-05",
      "kind": "exam",
      "label": "Deadline",
      "evidence": "2026 / Winter 2026 Article Submission Deadline January 2, 2027 HIR Defense Day February 5, 2027 Contest Prizes All submissions will receive a score from the Harvard International Review",
      "passed": false,
      "suggest": false
     }
    ]
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://harvardinternationalreview.com",
    "reason": "官网已公布赛季时间线（Deadline 2026-05-31 · Deadline 2026-07-11 · Deadline 2026-08-24 · Deadline 2026-10-05），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Harvard International Review 学术写作竞赛，围绕国际关系 / 公共政策主题提交英文文章（通常 800-1200 词），分季征稿，评审看重论据质量与原创分析，设金银铜奖。",
  "rulesSrc": "summary",
  "rulesNote": "主题与字数以 HIR 当年征稿启事为准。",
  "cycle": "每年春 / 秋两季征稿",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-05-31",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2026-07-11",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2026-08-24",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2026-10-05",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-01-02",
    "label": "Deadline",
    "tentative": false
   },
   {
    "date": "2027-02-05",
    "label": "Deadline",
    "tentative": false
   }
  ]
 },
 {
  "cat": "写作类",
  "name": "Re: think论文竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://cambridge-research.org/essay-competition-2024/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://cambridge-research.org/essay-competition-2024/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://cambridge-research.org/essay-competition-2024/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://cambridge-research.org/essay-competition-2024/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "剑桥 Re:think 论文竞赛，围绕当年公布的主题提交英文短文，强调批判性思考与跨学科论证，按组别评选并收录优秀作品。",
  "rulesSrc": "summary",
  "rulesNote": "主题、字数与截止以 cambridge-research.org 当年公告为准。",
  "cycle": "按主办方赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "计算机类",
  "name": "Kaggle",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.kaggle.com/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.kaggle.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.kaggle.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.kaggle.com/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Kaggle 数据科学竞赛平台：按赛题独立开赛，团队 / 个人提交预测模型或 Notebook，按公开榜与私有榜评分；赛程、数据量、评奖规则均由各赛题页单独定义。",
  "rulesSrc": "official",
  "rulesNote": "无固定年度 DDL，需按具体赛题追踪。",
  "cycle": "按赛题滚动开赛，无统一赛季",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "CBPA未来商业领袖研习社",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://www.webloom.cn/bloom_web/#/GameData/SKT-CBPA?contestId=1127419795642359808&seasonId=1652158744366260224"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/SKT-CBPA?contestId=1127419795642359808&seasonId=1652158744366260224",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/SKT-CBPA?contestId=1127419795642359808&seasonId=1652158744366260224",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://www.webloom.cn/bloom_web/#/GameData/SKT-CBPA?contestId=1127419795642359808&seasonId=1652158744366260224",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   }
  ],
  "rules": "面向中学生的团队制商业素养挑战，含知识测评、商业案例与模拟运营 / 展示环节，由 Webloom / Bloom 平台承载报名与赛程。",
  "rulesSrc": "summary",
  "rulesNote": "平台赛程需登录查看；规则以主办方当年章程为准。",
  "cycle": "按平台赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "WGHS沃顿投资大赛",
  "sites": [
   {
    "label": "中国大陆 · 阿思丹",
    "url": "https://globalyouth.wharton.upenn.edu/competitions/investment-competition/"
   }
  ],
  "nodes": [
   {
    "n": "【中国大陆】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://globalyouth.wharton.upenn.edu/competitions/investment-competition/",
    "reason": "官网无法访问（ENOTFOUND），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【中国大陆】正式考试",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://globalyouth.wharton.upenn.edu/competitions/investment-competition/",
    "reason": "官网无法访问（ENOTFOUND），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【中国大陆】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "中国大陆赛区",
    "site": "https://globalyouth.wharton.upenn.edu/competitions/investment-competition/",
    "reason": "官网无法访问（ENOTFOUND），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "Wharton Global High School Investment Competition，7-12 年级学生组成 4-7 人团队，使用沃顿提供的虚拟交易系统（OTIS）在约 10 周内管理投资组合，提交中期报告与最终策略报告；评审按团队报告质量与合规表现综合评定，优秀队伍晋级全球决赛。",
  "rulesSrc": "official",
  "rulesNote": "团队人数与赛程节点每年微调，以 globalyouth.wharton.upenn.edu 当年规则为准。",
  "cycle": "每年 9 月开放、10 月组队、次年 1 月中期报告、3 月决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "SIC",
  "sites": [],
  "nodes": [
   {
    "n": "【官方】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "官方赛区",
    "site": "",
    "reason": "清单未提供官网地址，无法自动抓取；赛事赛程需人工确认",
    "reasonType": "badurl"
   },
   {
    "n": "【官方】正式考试",
    "date": "",
    "src": "pending",
    "zone": "官方赛区",
    "site": "",
    "reason": "清单未提供官网地址，无法自动抓取；赛事赛程需人工确认",
    "reasonType": "badurl"
   },
   {
    "n": "【官方】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "官方赛区",
    "site": "",
    "reason": "清单未提供官网地址，无法自动抓取；赛事赛程需人工确认",
    "reasonType": "badurl"
   }
  ],
  "rules": "（赛事信息待确认）清单中该条目未提供官网地址，无法确认赛事全称、主办方、参赛对象与赛制。",
  "rulesSrc": "pending",
  "rulesNote": "请补充官方网址或赛程文件后再录入规则与 DDL；当前不推测任何内容。",
  "cycle": "待确认",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "MEC全球模拟企业家大赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.officialmec.cn/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.officialmec.cn/",
    "reason": "官网无法访问（UNABLE_TO_VERIFY_LEAF_SIGNATURE），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.officialmec.cn/",
    "reason": "官网无法访问（UNABLE_TO_VERIFY_LEAF_SIGNATURE），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.officialmec.cn/",
    "reason": "官网无法访问（UNABLE_TO_VERIFY_LEAF_SIGNATURE），已回退内置快照",
    "reasonType": "network",
    "candidates": []
   }
  ],
  "rules": "面向中学生的团队制商业模拟竞赛，含商业方案、模拟经营与现场答辩，按年度赛季推进并设全国 / 全球站。",
  "rulesSrc": "summary",
  "rulesNote": "规则与赛程以 officialmec.cn 当年章程为准。",
  "cycle": "按主办方赛季公布",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "DC 钻石挑战赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://diamondchallenge.org/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://diamondchallenge.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://diamondchallenge.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://diamondchallenge.org/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Diamond Challenge 由特拉华大学 Horn Entrepreneurship 主办，面向高中生的团队制创业竞赛；提交商业 / 社会创新概念书，经初审、区域 Pitch 到全球总决赛。",
  "rulesSrc": "summary",
  "rulesNote": "赛程以 diamondchallenge.org 当年公告为准。",
  "cycle": "每年 11 月报名、次年 1 月提交、4 月全球决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "商科类",
  "name": "DECA全美高中生商业挑战赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.deca.org"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.deca.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.deca.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.deca.org",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "DECA 覆盖市场营销、金融、酒店管理、创业等赛道；按校内 → 区域 → 州 → 国际 (ICDC) 逐级晋级，含书面考试、角色扮演 (Role Play) 与团队项目。通常需通过学校 DECA 分会报名。",
  "rulesSrc": "official",
  "rulesNote": "参赛需学校分会资格；赛程以 deca.org 当年日历为准。",
  "cycle": "每年 1-2 月区域/州赛、4-5 月 ICDC 国际赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "综合类",
  "name": "CTB全球青年研究创新论坛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.chinathinksbig.com/?ndr=true"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinathinksbig.com/?ndr=true",
    "reason": "官网已公布赛季时间线（报名 2026-11-30 · 组队启动 2026-12-07 · 完成项目 2027-01-20 · 全国站 2027-02-26 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinathinksbig.com/?ndr=true",
    "reason": "官网已公布赛季时间线（报名 2026-11-30 · 组队启动 2026-12-07 · 完成项目 2027-01-20 · 全国站 2027-02-26 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.chinathinksbig.com/?ndr=true",
    "reason": "官网已公布赛季时间线（报名 2026-11-30 · 组队启动 2026-12-07 · 完成项目 2027-01-20 · 全国站 2027-02-26 暂定），但未标注该节点的具体 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "China Thinks Big 全球青年研究创新论坛，团队制（1-5 人）提交研究 / 创新课题，经线上提交、区域展演到全球论坛答辩，强调学术研究的规范性与社会落地。",
  "rulesSrc": "summary",
  "rulesNote": "赛季节点与课题要求以 chinathinksbig.com 当年章程为准。",
  "cycle": "每年 12 月-次年 3 月提交、夏季全球论坛",
  "season": "2026-27",
  "timeline": [
   {
    "date": "2026-11-30",
    "label": "报名",
    "tentative": false
   },
   {
    "date": "2026-12-07",
    "label": "组队启动",
    "tentative": false
   },
   {
    "date": "2027-01-20",
    "label": "完成项目",
    "tentative": false
   },
   {
    "date": "2027-02-26",
    "label": "全国站",
    "tentative": true
   },
   {
    "date": "2027-04-03",
    "label": "全球站",
    "tentative": true
   }
  ]
 },
 {
  "cat": "综合类",
  "name": "康莱德创新挑战赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "http://www.conradchallengechina.cn/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.conradchallengechina.cn/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.conradchallengechina.cn/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "http://www.conradchallengechina.cn/",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "Conrad Challenge 面向高中生的团队制 (2-5 人) 创新竞赛；围绕航空航天、网络技术、能源环境、健康营养等方向提出创新方案，经商业计划、创新提案到全球决赛 Pitch。",
  "rulesSrc": "summary",
  "rulesNote": "赛程以 conradchallengechina.cn 当年公告为准。",
  "cycle": "每年 11 月报名、次年 1 月提交、4 月全球决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "综合类",
  "name": "TG全球女性科技创新大赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://technovationchallenge.org/"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://technovationchallenge.org/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://technovationchallenge.org/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://technovationchallenge.org/",
    "reason": "官网反爬拦截（HTTP 403），需人工打开官网确认",
    "reasonType": "blocked",
    "candidates": []
   }
  ],
  "rules": "Technovation Girls 面向以女生为主的团队，开发一款解决社会问题的移动应用并提交商业计划与源码；按 Junior / Senior 组评审，晋级全球总决赛。",
  "rulesSrc": "summary",
  "rulesNote": "赛季节点与提交要求以 technovationchallenge.org 当年章程为准。",
  "cycle": "每年 11 月开放、次年 4 月提交、8 月全球总决赛",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "MidMCM美国中学生数学建模",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "www.himcmcontest.com"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   }
  ],
  "rules": "COMAP 主办、面向初中 / 低年级高中的数学建模竞赛；团队 2-4 人在规定窗口内从两道开放题中选一题，完成建模、求解与英文论文，按论文的模型合理性、分析与表达评奖。",
  "rulesSrc": "official",
  "rulesNote": "窗口期与题目以 himcmcontest.com 当年公告为准。",
  "cycle": "每年 11 月（约 3-4 天竞赛窗口）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "HiMCM -美国高中生数学建模竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "www.himcmcontest.com"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "www.himcmcontest.com",
    "reason": "官网为 JS 单页应用（静态 HTML 仅骨架），日期由接口动态加载，静态抓取取不到",
    "reasonType": "spa",
    "candidates": []
   }
  ],
  "rules": "COMAP 主办的 HiMCM，团队 2-4 人在连续窗口期内从 A / B 两题中选一题，提交英文建模论文；评审按建模、分析与表达分设若干奖项等级。",
  "rulesSrc": "official",
  "rulesNote": "窗口期与题目以 himcmcontest.com 当年公告为准。",
  "cycle": "每年 11 月（约 36-48 小时竞赛窗口）",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "IMMC/IM2C 国际数学建模挑战赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.immchallenge.org/Pages/Sample.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.immchallenge.org/Pages/Sample.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.immchallenge.org/Pages/Sample.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.immchallenge.org/Pages/Sample.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "国际数学建模挑战赛 (IMMC / IM2C)，面向中学生的团队制建模赛；团队在连续数日窗口内完成开放题建模并提交英文论文，优秀队伍晋级国际轮答辩。",
  "rulesSrc": "official",
  "rulesNote": "清单链接为 Sample 示例页，不是赛程页；赛程以 immchallenge.org 当年公告为准。",
  "cycle": "每年 1-3 月（中华赛区）、夏季国际轮",
  "season": "2026-27",
  "timeline": []
 },
 {
  "cat": "科创类",
  "name": "（MCM/ICM）全球大学生数模竞赛",
  "sites": [
   {
    "label": "海外 · 官方",
    "url": "https://www.comap.com/undergraduate/contests/index.html"
   }
  ],
  "nodes": [
   {
    "n": "【海外】报名截止 DDL",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.comap.com/undergraduate/contests/index.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】正式考试",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.comap.com/undergraduate/contests/index.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   },
   {
    "n": "【海外】成绩公布",
    "date": "",
    "src": "pending",
    "zone": "海外赛区",
    "site": "https://www.comap.com/undergraduate/contests/index.html",
    "reason": "官网未出现可确认的该赛区 DDL；已抓取官网复核，需人工确认",
    "reasonType": "notpublished",
    "candidates": []
   }
  ],
  "rules": "COMAP 主办的 MCM/ICM，本科团队 1-3 人在约 96 小时窗口内从 6 题中选一题提交英文论文；设 MCM（A/B/C）与 ICM（D/E/F）及 Outstanding Winner、Finalist 等奖项。",
  "rulesSrc": "official",
  "rulesNote": "面向本科生，需确认中学生参赛资格；窗口期以 comap.com 当年公告为准。",
  "cycle": "每年 1 月底至 2 月初（约 96 小时窗口）",
  "season": "2026-27",
  "timeline": []
 }
];
window.COMP_DATA_META={
 "generatedAt": "2026-12-10",
 "season": "2026-27",
 "source": "离线数据管道 tools/refresh-comp-sources.js",
 "comps": 73,
 "totalNodes": 271,
 "dated": 74,
 "gap": 197,
 "verified": 67,
 "fetched": 7,
 "candidates": 7,
 "rulesCovered": 72,
 "timelines": 16,
 "reasonTypes": {
  "notpublished": 134,
  "blocked": 18,
  "network": 27,
  "spa": 15,
  "badurl": 3
 },
 "lastFetch": "2026-12-10",
 "sitesFetched": 82,
 "autoFilled": 1,
 "note": "页面加载时自动装载本快照；举办期/暂定日期不冒充 DDL；抓不到的节点见 reason 并在「数据缺口」面板逐条列出。"
};
