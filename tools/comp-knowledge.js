/* =============================================================================
   赛事静态知识库（离线数据管道的「已核实人工知识」层）
   -----------------------------------------------------------------------------
   · 本文件是唯一需要人工维护的知识来源；官网自动抓取只负责「补日期」。
   · r     : 赛事规则要点（结构化整理，非官方原文；具体以当年官方手册为准）
   · s     : official=官方长期公开的稳定规则 | summary=公开资料整理摘要 | pending=信息不足
   · note  : 复核提示 / 规则出处说明
   · cycle : 赛季周期提示，用于「DDL 待确认」时给用户参考，不冒充官方日期
   · gap   : 该赛事官网无法自动取到 DDL 的主因（脚本抓取失败时会按实测结果覆盖）
   ============================================================================= */
const K = {

/* ---------------- 数学类 ---------------- */
'JMC英国初级数学挑战':{s:'official',cycle:'每年 4-5 月（英国本土），中国大陆赛区以阿思丹公告为准',
 r:'UKMT Junior Mathematical Challenge，面向 13 岁及以下（Year 8 及以下）学生；60 分钟 25 道选择题，满分 125 分，答对得分、答错不扣分。高分者获证书并可选拔参加 Junior Mathematical Olympiad (JMO)。中国大陆由阿思丹承办，考期与英国本土不同。',
 note:'计分细则与 JMO 晋级线以当年 UKMT / 阿思丹官方手册为准。',gap:'英国本土官网按学年更新，中国大陆赛区 DDL 以阿思丹页面为准'},
'UKChO 英国化学奥林匹克':{s:'official',cycle:'每年 1-2 月',
 r:'英国皇家化学会 (RSC) 主办，面向 A-Level / 同等年级学生；笔试约 2 小时，涵盖无机、有机、物理化学与分析综合题，允许使用非编程计算器。中国大陆由阿思丹承办，高分者进入英国国家队选拔链。',
 note:'题型与时长每年微调，以 RSC 当年试卷说明为准。',gap:'海外赛区（RSC）未统一公布新赛季日期，需分别确认'},
'BPhO英国物理奥林匹克':{s:'official',cycle:'每年 11 月（Round 1）、次年 2 月（Round 2）',
 r:'英国物理奥林匹克，面向高中各年级。Round 1 约 2 小时 40 分钟，分 Section 1 短题与 Section 2 长题，覆盖力学、电磁、热学与现代物理；中国大陆由阿思丹承办并增设 Round 0 预热/选拔，Round 1 高分者获邀 Round 2。',
 note:'Round 0 为近年新增环节，赛制以 BPhO 官网当年说明为准。',gap:'bpho.org.uk 对静态请求返回 403 反爬拦截，海外赛区日期需人工打开官网确认'},
'IPC&SPC':{s:'official',cycle:'每年 1-3 月（MCQ → 正式考试 → Final）',
 r:'英国物理奥赛体系中的 Intermediate / Senior Physics Challenge，面向 Year 10-11 / Year 12-13；以 MCQ 选择题与计算题结合，考察物理概念与定量分析。中国大陆由阿思丹承办，含在线 MCQ、线下正式考试与 Final 进阶环节。',
 note:'IPC / SPC 与 Online MCQ 的晋级关系以当年赛程为准。',gap:'海外赛区（bpho.org.uk）403 反爬，日期需人工确认'},
'AMC8':{s:'official',cycle:'每年 1 月（北美赛区），中国大陆赛区以阿思丹公告为准',
 r:'MAA 主办，面向 8 年级及以下、比赛日未满 14.5 岁的学生；40 分钟 25 道选择题，答对 1 分、答错或不答 0 分，满分 25 分。不晋级 AIME，高分者获 Honor Roll 等荣誉。中国大陆由阿思丹承办，考期与北美不同。',
 note:'年龄/年级门槛与赛区考期以 MAA 及阿思丹当年公告为准。',gap:'MAA 官网对静态请求返回 403，北美赛区日期需人工确认'},
'AMC10&AMC12':{s:'official',cycle:'每年 11 月（A/B 两套卷），次年 2 月 AIME',
 r:'MAA 主办：AMC10 面向 10 年级及以下、AMC12 面向 12 年级及以下，比赛日均未满 19.5 岁；75 分钟 25 道选择题，答对 6 分、不答 1.5 分、答错 0 分，满分 150 分。每年 A/B 两套卷，高分者晋级 AIME。中国大陆由阿思丹承办。',
 note:'AIME 晋级分数线每年按卷面难度划定。',gap:'阿思丹页面未公布 2026-27 赛季具体日期；MAA 官网 403 反爬'},
'澳大利亚AMC':{s:'official',cycle:'每年 7-8 月（澳洲），中国大陆赛区多为 9 月',
 r:'澳大利亚数学信托 (AMT) 主办，按年级分 Middle Primary / Upper Primary / Junior / Intermediate / Senior 五个级别；75 分钟 30 题（前 25 题选择、后 5 题填空），答对得分、答错不扣分。中国大陆由阿思丹承办。',
 note:'分级与题量以 AMT 当年手册为准。',gap:'AMT 官网未公布新赛季具体日期，需按赛区分别确认'},
'UKMT-SMC英国高级数学挑战':{s:'official',cycle:'每年 10-11 月',
 r:'UKMT Senior Mathematical Challenge，面向 16-19 岁（Year 13 及以下）；90 分钟 25 道选择题，答对 5 分、答错扣 1 分（前 15 题答错不扣分），满分 125 分。高分者晋级 BMO Round 1。中国大陆由阿思丹承办。',
 note:'扣分规则与 BMO 晋级线以当年官方说明为准。',gap:'ukmt.org.uk 域名解析失败，海外赛区日期需人工确认'},
'剑桥STEP':{s:'official',cycle:'每年 5 月报名、6 月考试、8 月出分',
 r:'剑桥大学数学系入学加试，分 STEP 2 / STEP 3，各 3 小时、12 题选答 6 题；基于 A-Level 数学与进阶数学，侧重证明与非常规解题。成绩分 S/1/2/3/U 等级，作为数学及相关专业 conditional offer 条件。',
 note:'2021 年起仅保留 Paper 2 / 3；考务由 OCR 承接，以当年 key dates 为准。',gap:''},
'BMO英国数学奥林匹克竞赛':{s:'official',cycle:'每年 11 月（Round 1）、次年 1 月（Round 2）',
 r:'British Mathematical Olympiad Round 1：3.5 小时 6 道证明题，满分 60 分；高分者（通常约前 100 名）晋级 Round 2（3.5 小时 4 题）。BMO 是英国 IMO 国家队选拔链的第一环。中国大陆由阿思丹承办。',
 note:'晋级名额每年由 UKMT 划定。',gap:'ukmt.org.uk 域名解析失败，海外赛区日期需人工确认'},
'TMUA-10月考期':{s:'official',cycle:'每年 10 月（10 月考期）',
 r:'Test of Mathematics for University Admission，2 小时 30 分钟、共 40 道选择题（两部分各 20 题、各 75 分钟），考察数学推理与逻辑，成绩 1.0–9.0。用于剑桥、帝国理工、LSE 等数学/经济相关专业申请筛选。',
 note:'2024 年起由 UAT-UK 统一组织；部分院校只接受特定考期成绩。',gap:'剑桥官网 403 反爬，考期页面需人工确认'},
'TMUA-1月考期':{s:'official',cycle:'每年 1 月（1 月考期）',
 r:'TMUA 1 月考期为同赛季的第二个考期，题型、时长与计分和 10 月考期一致（2 小时 30 分钟 / 40 题 / 1.0–9.0）。成绩用于剑桥、帝国理工、LSE 等数学与经济类专业的申请评估。',
 note:'需确认目标院校是否接受 1 月考期成绩；考务以 UAT-UK 当年公告为准。',gap:'剑桥官网 403 反爬，考期页面需人工确认'},
'袋鼠数学':{s:'official',cycle:'每年 3-4 月（国际赛），中国大陆赛区以阿思丹公告为准',
 r:'Math Kangaroo 国际数学思维挑战，按年级分 12 个级别（Ecolier 至 Student）；75 分钟 24-30 道趣味选择题，强调逻辑与创造性而非计算量，答错通常扣分、不答 0 分。中国大陆由阿思丹承办。',
 note:'级别划分与计分以 Math Kangaroo 当年规则为准。',gap:'清单中的中国大陆链接为站内搜索页，不是固定赛事页，无法定位 DDL'},
'AIME美国数学邀请赛':{s:'official',cycle:'每年 2 月（AIME I / II）',
 r:'American Invitational Mathematics Examination，由 AMC10/12 高分者晋级；3 小时 15 道填空题，答案均为 000-999 的整数，每题 1 分、满分 15 分。AIME I / II 两场，成绩与 AMC 分数合成 USAMO / USAJMO 选拔指数。中国大陆由阿思丹承办。',
 note:'晋级与选拔指数公式每年由 MAA 公布。',gap:'seedasdan.org 旧域名未提供 AIME 独立赛程页'},
'牛津MAT考试':{s:'official',cycle:'每年 10-11 月（随申请季）',
 r:'牛津大学数学、计算机、数学与统计等专业的入学笔试，2 小时 30 分钟；含选择题与简答证明题，基于 A-Level 数学（不要求进阶数学）。成绩用于面试筛选，近年改为在线机考。',
 note:'2024 年起考务由 CAAT 承接，形式以牛津官网当年公告为准。',gap:'ox.ac.uk 对静态请求返回 403 反爬拦截'},
'IMC英国数学测评（中级）':{s:'official',cycle:'每年 1-2 月（IMC）、3 月（CMO/HMO/MMO）',
 r:'UKMT Intermediate Mathematical Challenge，面向 Year 11 及以下；60 分钟 25 道选择题，答对 5 分、答错扣 1 分（前 15 题不扣），满分 125 分。高分者晋级 CMO / HMO / MMO 等中级奥赛。中国大陆由阿思丹承办。',
 note:'晋级线每年划定。',gap:'ukmt.org.uk 域名解析失败，海外赛区日期需人工确认'},
'加拿大滑铁卢大学中（高）级数学竞赛CI(S)MC':{s:'official',cycle:'每年 2-4 月（按各 contests 日历）',
 r:'加拿大滑铁卢大学 CEMC 的 Cayley / Fermat / Gauss / Pascal 等中级数学竞赛系列，按年级分卷；60 分钟 25 道选择题（A/B/C 部分难度递增），答对得分、答错不扣分，满分 150 分，以学校为单位报名。',
 note:'各竞赛对应年级与考期以 CEMC 当年 contest calendar 为准。',gap:'清单链接指向 Euclid 页面，未对应 CISMC 专属赛程页'},
'HMMT哈佛-麻省理工大学数学竞赛':{s:'official',cycle:'每年 11 月（November）、2 月（February）两场',
 r:'哈佛-麻省理工数学锦标赛，每年 November 与 February 两场；设代数、几何、组合、数论等个人赛、团队赛与 Guts 轮，团队制报名，难度接近国际奥赛水平。February 场含团队 Proof Round。',
 note:'两场规则与报名窗口不同，以 hmmt.org 当年章程为准。',gap:'hmmt.org 首页不直接列出赛程，需进入对应 tournament 子页'},
'DMMC杜克数学大赛':{s:'official',cycle:'每年 10-11 月',
 r:'Duke Math Meet 面向高中生的团队制竞赛，含个人赛 (Individual)、团队赛 (Team)、接力赛 (Relay) 与 Power Round 证明题，通常在杜克大学校园举办。',
 note:'赛制与考期以 math.duke.edu 当年公告为准。',gap:'官网未公布新赛季具体日期'},
'CCL北美微积分测评':{s:'official',cycle:'每年 4 月',
 r:'北美微积分测评 (Calculus Challenge / CCL)，面向修读微积分课程的高中生；以 AP / 大学先修微积分为范围，限时完成选择题与解答题。中国大陆由阿思丹承办。',
 note:'考纲与题目语言以当年官方说明为准。',gap:''},
'SMO新加坡数学奥林匹克':{s:'official',cycle:'每年 5-7 月',
 r:'Singapore Mathematical Olympiad，由新加坡数学会主办；按 Junior / Senior / Open 分组，含第一轮短线题与第二轮证明题，是新加坡 IMO 国家队选拔基础，多经学校报名。',
 note:'报名与赛程以 SMS 当年公告为准。',gap:'清单链接为 2022 年存档赛程页，新赛季日期未发布'},
'AIMO':{s:'official',cycle:'每年 8-9 月',
 r:'Australian Intermediate Mathematics Olympiad，AMT 面向 Year 7-10 的奥赛性质笔试；约 4 小时 8-10 道证明题，强调完整推导与证明过程，是澳大利亚数学奥赛选拔链一环。',
 note:'以 AMT 当年规则为准。',gap:'AMT 官网未公布新赛季具体日期'},
'Euclid欧几里得数学竞赛':{s:'official',cycle:'每年 3 月订购、4 月考试（非美洲赛区考期不同）',
 r:'加拿大滑铁卢大学 CEMC 欧几里得数学竞赛，面向 12 年级及以下、主要申请北美理工科的学生；2.5 小时 10 道大题（按完整解题过程评分），满分 100 分，侧重代数、几何、数论与组合证明。',
 note:'非美洲赛区需通过授权考点报名，考期与美洲不同。',gap:''},

/* ---------------- 物理类 ---------------- */
'IPC&SPC MCQ':{s:'official',cycle:'每年 1-2 月（Online MCQ）',
 r:'IPC / SPC Online MCQ 为英国物理挑战的在线选择题轮，面向 Year 10-11 / Year 12-13；以限时 MCQ 考察物理概念与快速定量判断，成绩用于后续正式考试与进阶选拔。中国大陆由阿思丹承办。',
 note:'与线下 IPC/SPC 正式考试的晋级关系以当年赛程为准。',gap:'bpho.org.uk 403 反爬，海外赛区日期需人工确认'},
'ASOP澳大利亚科学奥林匹克竞赛 - 物理':{s:'official',cycle:'每年 10 月',
 r:'澳大利亚科学奥林匹克 (ASI) 物理方向，笔试含选择题与综合解答，覆盖力学、电磁、波动、热学与现代物理；高分者进入澳大利亚国家队选拔营。中国大陆由阿思丹承办。',
 note:'以 ASI / 阿思丹当年试卷说明为准。',gap:'asi.edu.au 官网未公布新赛季具体日期'},
'Physics Bowl物理杯':{s:'official',cycle:'每年 2 月报名、3-4 月考试',
 r:'AAPT 美国物理教师协会主办的物理杯，面向高中生；45 分钟 40 道选择题，分 Division 1 / Division 2 两个难度组，按年级与选课背景报考，团队取前 5 名成绩计分。',
 note:'报名与考期由 aapt.org 每年 1-2 月公布。',gap:''},
'JPC英国物理初级挑战':{s:'official',cycle:'每年 11 月（初赛）、次年 5 月（Final）',
 r:'Junior Physics Challenge，面向 Year 9-10；以选择题与趣味物理题为主，由 BPhO 体系组织，高分者获 JPC Final 邀请。中国大陆由阿思丹承办。',
 note:'赛程以 BPhO / 阿思丹当年公告为准。',gap:'bpho.org.uk 403 反爬，海外赛区日期需人工确认'},
'CAP加拿大物理奥林匹克':{s:'official',cycle:'每年 3-4 月',
 r:'CAP High School Prize Exam，由加拿大物理学会主办；约 2.5 小时的选择题与解答题，覆盖力学、电磁、光学与现代物理，高分者进入国家队选拔。中国大陆由阿思丹承办。',
 note:'以 CAP / 阿思丹当年试卷说明为准。',gap:'阿思丹页面未公布 2026-27 赛季具体日期'},
'SIN加拿大滑铁卢牛顿物理思维挑战':{s:'official',cycle:'每年 5 月',
 r:'Sir Isaac Newton Exam，由 CEMC 主办；约 90 分钟 12-16 道选择题与解答题，侧重力学与定量分析，面向高中生，以学校为单位报名。',
 note:'以 CEMC 当年赛程为准。',gap:'阿思丹页面未公布 2026-27 赛季具体日期'},
'F＝ma EXAM':{s:'official',cycle:'每年 1 月',
 r:'F=ma Exam 是美国物理国家队 (US Physics Team) 选拔第一轮，由 AAPT 组织；75 分钟 25 道选择题，范围为力学（不含电磁/热学），答对 1 分、答错扣 0.25 分。高分者晋级 USAPhO。',
 note:'计分与晋级线以 AAPT 当年规则为准。',gap:'清单链接为 2025 年注册页（往届存档），新赛季日期未发布'},

/* ---------------- 化学类 ---------------- */
'CCO':{s:'official',cycle:'每年 9 月',
 r:'Canadian Chemistry Olympiad，由加拿大化学会 (CIC) 主办；面向高中生，含笔试与实验环节，高分者进入国家队选拔参加 IChO。中国大陆由阿思丹承办 CCC / CCO 系列。',
 note:'CCC 与 CCO 属不同轮次，晋级关系以当年赛程为准。',gap:'cheminst.ca 未公布新赛季具体日期'},
'CCC 加拿大化学思维挑战':{s:'official',cycle:'每年 4 月',
 r:'Canadian Chemistry Challenge，由 CIC 主办，面向高中生；约 90 分钟选择题与简答题，覆盖无机、有机、物化与分析，高分者晋级 CCO。中国大陆由阿思丹承办。',
 note:'与 CCO 为不同轮次。',gap:'cheminst.ca 未公布新赛季具体日期'},
'JCCO 加拿大初级化学奥林匹克':{s:'official',cycle:'每年 12 月',
 r:'Junior Canadian Chemistry Olympiad，面向低年级高中生；以选择题与基础化学题为主，是 CCC / CCO 体系的入门轮。中国大陆由阿思丹承办。',
 note:'以 CIC / 阿思丹当年规则为准。',gap:'jcco-occj.ca 未公布新赛季具体日期'},
'ASOC 澳大利亚化学奥林匹克':{s:'official',cycle:'每年 10 月',
 r:'Australian Science Olympiads 化学方向，由 ASI 体系组织；笔试含选择题与综合简答，覆盖无机、有机、物化与分析，高分者进入国家队选拔营。中国大陆由阿思丹承办。',
 note:'以 ASI 当年试卷说明为准。',gap:'阿思丹页面未公布 2026-27 赛季具体日期'},

/* ---------------- 生物类 ---------------- */
'ASOB澳大利亚生物奥林匹克':{s:'official',cycle:'每年 10 月',
 r:'澳大利亚科学奥林匹克 (ASI) 生物方向，笔试含选择题与简答，覆盖细胞、遗传、生态、生理与进化，高分者进入国家队选拔营。中国大陆由阿思丹承办。',
 note:'以 ASI / 阿思丹当年试卷说明为准。',gap:''},
'BBO英国生物奥林匹克':{s:'official',cycle:'每年 1 月',
 r:'British Biology Olympiad，由 UK Biology Competitions 主办；约 2 小时的多类型题目（选择、填空、图表分析），覆盖分子生物学、遗传、生态与生理。中国大陆由阿思丹承办。',
 note:'题量与时长每年微调。',gap:''},
'BIO USACN美国生物奥林匹克':{s:'official',cycle:'每年 3-4 月（Open Exam）',
 r:'USABO 中国赛区：Open Exam → Semifinal → National Finals → IBO 国家队选拔。Open Exam 为 50 分钟 50 道选择题，覆盖细胞、遗传、生态、进化与生理。中国大陆由阿思丹承办。',
 note:'以 USABO-TRC 当年赛程为准。',gap:'清单链接为 usabo-2025-calendar（往届存档），新赛季日期未发布'},
'Brainbee脑科学挑战-地区活动':{s:'official',cycle:'每年 2-4 月（地区活动）',
 r:'国际脑科学挑战面向 13-18 岁中学生；地区/全国活动以笔试为主，覆盖神经解剖、神经生理、感知、学习记忆与脑疾病，进阶为国际总决赛。中国区由 Brain Bee 中国组委会组织。',
 note:'地区→全国→国际三级赛程以组委会当年公告为准。',gap:'chinabrainbee.com 未公布新赛季具体日期'},
'iHOSA 健康与公益未来领袖研习社':{s:'summary',cycle:'按平台赛季公布',
 r:'HOSA-Future Health Professionals 体系的中国区研习活动，面向对生物医学 / 健康公益感兴趣的中学生；含知识测评、公益实践项目与团队展示，由 Webloom / Bloom 平台承载报名与赛程。',
 note:'平台为单页应用，赛程需登录平台查看；规则以主办方当年章程为准。',gap:'webloom.cn 为 JS 单页应用（静态 HTML 仅 3KB），日期由接口动态加载，静态抓取取不到'},
'IBO英国中级生物奥林匹克':{s:'official',cycle:'每年 11 月',
 r:'Intermediate Biology Olympiad，面向 Year 9-11；约 60 分钟选择题与图表分析，覆盖细胞、遗传、生态与生理。中国大陆由阿思丹承办。',
 note:'题量与时长以 UK Biology Competitions 当年规则为准。',gap:'ukbiologycompetitions.org 未公布新赛季具体日期'},

/* ---------------- 计算机类 ---------------- */
'USACO美国信息学奥林匹克':{s:'official',cycle:'每赛季 12 月 / 1 月 / 2 月月赛 + 3 月 US Open（滚动开放，无报名 DDL）',
 r:'美国信息学奥林匹克，线上算法竞赛；每赛季 12 月、1 月、2 月各一次月赛加 3 月 US Open，按 Bronze → Silver → Gold → Platinum 分级晋级，提交程序自动评测。免费参加、无固定报名截止。',
 note:'赛期由 usaco.org 每赛季更新；属滚动机制，不宜设「报名截止 DDL」。',gap:'滚动赛制，无固定报名截止；具体月赛窗口由官网当季公布'},
'CCC加拿大滑铁卢计算机竞赛':{s:'official',cycle:'每年 2 月',
 r:'Canadian Computing Competition (CEMC)，分 Junior / Senior 两组；3 小时 5 道编程题，语言不限、自动评测，高分者受邀参加 CCO 及加拿大国家队选拔营。',
 note:'以 CEMC 当年赛程为准。',gap:'CEMC 页面未公布新赛季具体日期'},
'Kaggle':{s:'official',cycle:'按赛题滚动开赛，无统一赛季',
 r:'Kaggle 数据科学竞赛平台：按赛题独立开赛，团队 / 个人提交预测模型或 Notebook，按公开榜与私有榜评分；赛程、数据量、评奖规则均由各赛题页单独定义。',
 note:'无固定年度 DDL，需按具体赛题追踪。',gap:'滚动赛制，不存在全站统一的报名截止 / 考试 / 出分日期'},

/* ---------------- 商科类 ---------------- */
'CNEC经济学素养研习活动':{s:'summary',cycle:'按平台赛季公布',
 r:'面向中学生的团队制经济学素养研习活动，含知识测评、案例分析与团队展示环节，由 Webloom / Bloom 平台承载报名与赛程。',
 note:'平台赛程需登录查看；规则以主办方当年章程为准。',gap:'webloom.cn 为 JS 单页应用，日期由接口动态加载，静态抓取取不到；且 URL 为带 # 的前端路由'},
'IEOC国际经济学奥林匹克':{s:'summary',cycle:'按主办方赛季公布',
 r:'国际经济学奥林匹克 (IEO) 中国区选拔，面向中学生团队，含经济学知识测评、案例 / 商业方案与团队展示；报名通过金数据表单与平台完成。',
 note:'表单页不公开完整赛程，需向主办方索取赛程表。',gap:'清单链接为金数据报名表单，仅收集报名信息，不公布赛程与 DDL'},
'CBPA未来商业领袖研习社':{s:'summary',cycle:'按平台赛季公布',
 r:'面向中学生的团队制商业素养挑战，含知识测评、商业案例与模拟运营 / 展示环节，由 Webloom / Bloom 平台承载报名与赛程。',
 note:'平台赛程需登录查看；规则以主办方当年章程为准。',gap:'webloom.cn 为 JS 单页应用，日期由接口动态加载，静态抓取取不到'},
'SIC':{s:'pending',cycle:'待确认',
 r:'（赛事信息待确认）清单中该条目未提供官网地址，无法确认赛事全称、主办方、参赛对象与赛制。',
 note:'请补充官方网址或赛程文件后再录入规则与 DDL；当前不推测任何内容。',gap:'清单未提供官网地址，无法自动抓取；赛事身份与规则均需人工确认'},
'MEC全球模拟企业家大赛':{s:'summary',cycle:'按主办方赛季公布',
 r:'面向中学生的团队制商业模拟竞赛，含商业方案、模拟经营与现场答辩，按年度赛季推进并设全国 / 全球站。',
 note:'规则与赛程以 officialmec.cn 当年章程为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'WGHS沃顿投资大赛':{s:'official',cycle:'每年 9 月开放、10 月组队、次年 1 月中期报告、3 月决赛',
 r:'Wharton Global High School Investment Competition，7-12 年级学生组成 4-7 人团队，使用沃顿提供的虚拟交易系统（OTIS）在约 10 周内管理投资组合，提交中期报告与最终策略报告；评审按团队报告质量与合规表现综合评定，优秀队伍晋级全球决赛。',
 note:'团队人数与赛程节点每年微调，以 globalyouth.wharton.upenn.edu 当年规则为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'DC 钻石挑战赛':{s:'summary',cycle:'每年 11 月报名、次年 1 月提交、4 月全球决赛',
 r:'Diamond Challenge 由特拉华大学 Horn Entrepreneurship 主办，面向高中生的团队制创业竞赛；提交商业 / 社会创新概念书，经初审、区域 Pitch 到全球总决赛。',
 note:'赛程以 diamondchallenge.org 当年公告为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'DECA全美高中生商业挑战赛':{s:'official',cycle:'每年 1-2 月区域/州赛、4-5 月 ICDC 国际赛',
 r:'DECA 覆盖市场营销、金融、酒店管理、创业等赛道；按校内 → 区域 → 州 → 国际 (ICDC) 逐级晋级，含书面考试、角色扮演 (Role Play) 与团队项目。通常需通过学校 DECA 分会报名。',
 note:'参赛需学校分会资格；赛程以 deca.org 当年日历为准。',gap:'官网未公布 2026-27 赛季具体日期；且需学校分会报名窗口'},

/* ---------------- 法律 / 语言类 ---------------- */
'LNAT':{s:'official',cycle:'每年 9 月开放注册、10 月起多轮考试（随申请季滚动）',
 r:'英国法学院入学测试，机考 135 分钟：Section A 为 12 篇阅读 + 42 道选择题（95 分钟），Section B 为三选一议论文（40 分钟）。成绩用于牛津、剑桥、UCL、KCL 等法学专业的申请筛选。',
 note:'考期与注册窗口按申请季分批开放，以 lnat.ac.uk 当年公告为准。',gap:'lnat.ac.uk 注册页未列出完整考期日历，需按申请季批次分别确认'},
'IOLC 国际语言学活动':{s:'summary',cycle:'每年 3-4 月（中国区）',
 r:'国际语言学奥林匹克中国区活动，面向中学生；题目为自足式语言谜题，考察逻辑推理与语言结构分析，无需预先掌握该语言。含个人赛与团队赛，优胜者晋级 IOL 国际赛。',
 note:'中国区选拔流程以 ioling.org.cn 当年公告为准。',gap:'官网未公布新赛季具体日期'},

/* ---------------- 科创类 ---------------- */
'丘成桐':{s:'summary',cycle:'每年 5-9 月报名与提交、11-12 月答辩',
 r:'丘成桐中学科学奖设数学、物理、化学、生物、计算机、经济金融建模六个学科；以 1-3 人团队提交原创研究论文，经初审、分赛区答辩到全球总决赛答辩评审，重视研究过程、原创性与学术规范。',
 note:'各学科规则与论文格式以 yau-awards.com 当年章程为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'ISEF再生元国际科学与工程大奖赛':{s:'official',cycle:'每年 1-3 月附属赛、5 月全球总决赛',
 r:'Regeneron ISEF 面向 9-12 年级学生；须先通过附属赛 / 地区赛晋级，提交研究论文、展板与伦理审查材料，现场答辩评审，按 17 个学科类别评奖。每年 5 月举办总决赛。',
 note:'参赛资格与附属赛晋级路径以 societyforscience.org 当年规则为准。',gap:'官网未公布 2027 总决赛具体日期'},
'Regeneron Science Talent Search':{s:'official',cycle:'每年 1 月申请截止、3 月决赛',
 r:'面向美国高中毕业年级学生的科研竞赛；提交原创研究报告、成绩单与推荐信，评出 300 名学者 → 40 名决赛者，决赛在华盛顿进行答辩并决出前十名。',
 note:'资格限制严格（身份/学籍），中国学生通常经 ISEF 等其他通道参与。',gap:'官网未公布 2027 赛季具体日期；且资格限制需先确认'},
'MidMCM美国中学生数学建模':{s:'official',cycle:'每年 11 月（约 3-4 天竞赛窗口）',
 r:'COMAP 主办、面向初中 / 低年级高中的数学建模竞赛；团队 2-4 人在规定窗口内从两道开放题中选一题，完成建模、求解与英文论文，按论文的模型合理性、分析与表达评奖。',
 note:'窗口期与题目以 himcmcontest.com 当年公告为准。',gap:'清单网址缺少协议头（www.himcmcontest.com），且官网未公布 2026 赛季具体日期'},
'HiMCM -美国高中生数学建模竞赛':{s:'official',cycle:'每年 11 月（约 36-48 小时竞赛窗口）',
 r:'COMAP 主办的 HiMCM，团队 2-4 人在连续窗口期内从 A / B 两题中选一题，提交英文建模论文；评审按建模、分析与表达分设若干奖项等级。',
 note:'窗口期与题目以 himcmcontest.com 当年公告为准。',gap:'清单网址缺少协议头（www.himcmcontest.com），且官网未公布 2026 赛季具体日期'},
'IMMC/IM2C 国际数学建模挑战赛':{s:'official',cycle:'每年 1-3 月（中华赛区）、夏季国际轮',
 r:'国际数学建模挑战赛 (IMMC / IM2C)，面向中学生的团队制建模赛；团队在连续数日窗口内完成开放题建模并提交英文论文，优秀队伍晋级国际轮答辩。',
 note:'清单链接为 Sample 示例页，不是赛程页；赛程以 immchallenge.org 当年公告为准。',gap:'清单链接指向 Sample 示例页，未包含赛程与 DDL'},
'（MCM/ICM）全球大学生数模竞赛':{s:'official',cycle:'每年 1 月底至 2 月初（约 96 小时窗口）',
 r:'COMAP 主办的 MCM/ICM，本科团队 1-3 人在约 96 小时窗口内从 6 题中选一题提交英文论文；设 MCM（A/B/C）与 ICM（D/E/F）及 Outstanding Winner、Finalist 等奖项。',
 note:'面向本科生，需确认中学生参赛资格；窗口期以 comap.com 当年公告为准。',gap:'官网未公布 2027 竞赛窗口具体日期'},

/* ---------------- 写作类 ---------------- */
'Marshall Society Essay Competition':{s:'summary',cycle:'每年 7-8 月（暑期提交）',
 r:'剑桥大学 Marshall Society 经济学论文竞赛，围绕当年给定的经济学题目提交英文论文（通常 1500 词以内），评审看重经济推理、论证结构与原创性，设一等奖及入围奖。',
 note:'题目、字数与资格每年更新，以 Marshall Society 当年公告为准。',gap:'清单链接为 Google Docs 文档（需权限/动态渲染），静态抓取取不到赛程'},
'John Locke 写作比赛':{s:'official',cycle:'每年 2 月开放、5 月底提交截止、7 月入围、10 月颁奖',
 r:'John Locke Institute 论文竞赛，面向 18 岁及以下（Junior 组 14 岁及以下）；设哲学、政治、经济、历史、心理、神学、法律七类题目，提交不超过 2000 词的英文论文，需先注册再提交，入围者受邀参加牛津颁奖典礼。',
 note:'题目与字数每年更新；晚提交需缴纳费用并在规定宽限期内完成。',gap:''},
'纽约时报夏季读写比赛':{s:'summary',cycle:'每年 6-8 月，按周滚动开题',
 r:'纽约时报 Learning Network 夏季读写比赛，暑期每周一期，学生就当周《纽约时报》内容提交 250 词以内的短评 / 写作，按周评选 Winners 与 Honorable Mentions，滚动参与、无统一报名截止。',
 note:'每期主题与字数以当周 Learning Network 公告为准。',gap:'滚动周赛制，无固定报名 DDL；清单链接为栏目页而非当期赛程'},
'纽约时报观点写作比赛':{s:'summary',cycle:'按当期主题滚动开赛',
 r:'纽约时报 Open Letters / Opinion Writing Contest，学生围绕公共议题撰写观点性短文（通常 400-450 词），按当期主题投稿，设 Winners 与 Honorable Mentions。',
 note:'主题与截止以当期公告为准。',gap:'清单链接为 2024 年往届活动页（存档），新赛季主题与日期未发布'},
'纽约时报个人叙事写作':{s:'summary',cycle:'按当期主题滚动开赛',
 r:'纽约时报 Tiny Memoir 比赛，用 100 词以内写一段个人叙事，强调细节选取与叙事张力，篇幅极短、参与门槛低。',
 note:'主题与截止以当期公告为准。',gap:'清单链接为 2024 年往届活动页（存档），新赛季主题与日期未发布'},
'纽约时报学生评论比赛':{s:'summary',cycle:'按学年赛季滚动开赛',
 r:'纽约时报学生评论比赛，学生对文化作品 / 新闻事件撰写评论短文，按当季公布的主题与字数投稿，全年分多轮滚动评选。',
 note:'每轮主题与截止以 Learning Network 学生竞赛日历为准。',gap:'清单链接为 2024-25 学年往届日历（存档），2026-27 赛季日历未发布'},
'The Concord Review':{s:'official',cycle:'按季刊滚动收稿（春/夏/秋/冬），无固定截止',
 r:'面向高中生发表历史研究论文（通常 4000-6000 词，含脚注与参考文献），按季刊滚动收稿，录用率约 5%；发表即可用于大学申请，全年可投、无固定赛季与统一截止日。',
 note:'投稿格式与审稿周期以 tcr.org 为准。',gap:'滚动收稿季刊，不存在统一的报名截止 / 考试 / 出分日期'},
'HIEEC哈佛国际经济学论文':{s:'summary',cycle:'按主办方赛季公布',
 r:'哈佛国际经济学论文竞赛 (HIEEC / HUEA)，围绕当年给定的经济学议题提交英文论文（通常 1500-2000 词），由 HUEA 与相关学术社群评审，设金银铜奖与入围。',
 note:'题目、字数与截止以 thehuea.org 当年公告为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'HIR哈佛国际评论学术写作':{s:'summary',cycle:'每年春 / 秋两季征稿',
 r:'Harvard International Review 学术写作竞赛，围绕国际关系 / 公共政策主题提交英文文章（通常 800-1200 词），分季征稿，评审看重论据质量与原创分析，设金银铜奖。',
 note:'主题与字数以 HIR 当年征稿启事为准。',gap:'清单链接为主站首页，未直接公布征稿截止'},
'Re: think论文竞赛':{s:'summary',cycle:'按主办方赛季公布',
 r:'剑桥 Re:think 论文竞赛，围绕当年公布的主题提交英文短文，强调批判性思考与跨学科论证，按组别评选并收录优秀作品。',
 note:'主题、字数与截止以 cambridge-research.org 当年公告为准。',gap:'清单链接为 2024 年往届存档页，新赛季日期未发布'},

/* ---------------- 综合类 ---------------- */
'CTB全球青年研究创新论坛':{s:'summary',cycle:'每年 12 月-次年 3 月提交、夏季全球论坛',
 r:'China Thinks Big 全球青年研究创新论坛，团队制（1-5 人）提交研究 / 创新课题，经线上提交、区域展演到全球论坛答辩，强调学术研究的规范性与社会落地。',
 note:'赛季节点与课题要求以 chinathinksbig.com 当年章程为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'康莱德创新挑战赛':{s:'summary',cycle:'每年 11 月报名、次年 1 月提交、4 月全球决赛',
 r:'Conrad Challenge 面向高中生的团队制 (2-5 人) 创新竞赛；围绕航空航天、网络技术、能源环境、健康营养等方向提出创新方案，经商业计划、创新提案到全球决赛 Pitch。',
 note:'赛程以 conradchallengechina.cn 当年公告为准。',gap:'官网未公布 2026-27 赛季具体日期'},
'TG全球女性科技创新大赛':{s:'summary',cycle:'每年 11 月开放、次年 4 月提交、8 月全球总决赛',
 r:'Technovation Girls 面向以女生为主的团队，开发一款解决社会问题的移动应用并提交商业计划与源码；按 Junior / Senior 组评审，晋级全球总决赛。',
 note:'赛季节点与提交要求以 technovationchallenge.org 当年章程为准。',gap:'官网未公布 2026-27 赛季具体日期'}
};

/* 按「官网 URL / 节点赛区」补充的通用原因，优先级低于上面的 gap */
const SITE_REASON = [
  {re:/webloom\.cn|#\//i,                 txt:'平台为 JS 单页应用（前端路由），日期由接口动态返回，静态抓取取不到'},
  {re:/jinshuju\.com/i,                    txt:'链接为报名表单页，只收集报名信息，不公布赛程与 DDL'},
  {re:/docs\.google\.com/i,               txt:'链接为 Google 文档，需权限且内容动态加载，静态抓取取不到'},
  {re:/nytimes\.com\/20\d\d\//i,          txt:'链接为往届活动存档页，新赛季主题与日期尚未发布'},
  {re:/20(2[0-5])\D*(calendar|schedule|contest)/i, txt:'链接指向往届赛程存档页，新赛季赛程未发布'},
  {re:/\/Sample\.html|\/sample/i,         txt:'链接为示例页（Sample），不含赛程与 DDL'},
  {re:/\?s=|search/i,                     txt:'链接为站内搜索页，不是固定赛事页面，无法定位 DDL'},
  {re:/^www\./i,                           txt:'网址缺少 http(s) 协议头，自动抓取无法发起请求'},
  {re:/ukmt\.org\.uk|bpho\.org\.uk|ox\.ac\.uk|maa\.org/i, txt:'官网对静态请求返回 403 / 拒绝连接，需人工打开官网确认'},
  {re:/kaggle\.com|usaco\.org|tcr\.org/i, txt:'滚动赛制，无固定报名截止 / 考试 / 出分日期'}
];

/* 赛区补充语：多官网赛事的海外/大陆节点需分别确认 */
function zoneSuffix(zone, siteCount){
  if(siteCount>1) return '；该赛事有多个官网/赛区，各赛区日期不同，需分别确认';
  return '';
}

/* =============================================================================
   CONFIRMED：官网静态抓取不可达（403），但已从官方文件人工确证的日期。
   -----------------------------------------------------------------------------
   · 这些日期不自动写入 date，只作为「候选」交给用户在缺口面板确认采纳。
   · 每条都带 evidence 说明出处；notes 用于官方只给月份 / 区间、不肯编单日的节点。
   · reset：已知被上一版抓取错配到别赛区的日期，重铺时清回空，避免继续显示错日期。
   ============================================================================= */
const CONFIRMED = {
  'AMC10&AMC12': {
    src:'MAA《2026-2027 AMC 8/10/12 Official Rules and Policies》及中国赛区承办方（阿思丹 / AMC-China）2026-27 赛程公告',
    url:'https://maa.org/wp-content/uploads/2026/10/2026-2027-AMC-8-10-12-Policies.pdf',
    reset:[],
    notes:{
      '【中国大陆】成绩公布':'中国赛区承办方仅注明「竞赛结束后 6-8 周」可查分，未公布具体日期；不填单日',
      '【海外】成绩公布':'MAA 官方仅注明 mid-December 2026 成绩定稿并发出 AIME 邀请，未给具体日期；不填单日'
    },
    nodes:{
      '【中国大陆】报名截止 DDL':[
        {date:'2026-10-26',evidence:'中国赛区 AMC10/12 A 卷报名截止 2026-10-26（承办方 2026-27 赛程）'},
        {date:'2026-11-03',evidence:'中国赛区 AMC10/12 B 卷报名截止 2026-11-03（承办方 2026-27 赛程）'}
      ],
      '【中国大陆】正式考试':[
        {date:'2026-11-06',evidence:'中国赛区 A 卷 2026-11-06 17:00-18:15；MAA 美东对应 11-05。另有承办方公告写 11-05，以报名点准考证为准'},
        {date:'2026-11-14',evidence:'中国赛区 B 卷 2026-11-14 17:00-18:15；MAA 美东对应 11-13'}
      ],
      '【海外】报名截止 DDL':[
        {date:'2026-10-28',evidence:'MAA 官方 Late registration closes 2026-10-28（最后一个报名 DDL）'},
        {date:'2026-10-15',evidence:'MAA 官方 Regular registration closes 2026-10-15；早鸟为 2026-09-30'}
      ],
      '【海外】正式考试':[
        {date:'2026-11-05',evidence:'MAA 官方 Competition day: AMC 10A / 12A — November 5, 2026'},
        {date:'2026-11-13',evidence:'MAA 官方 Competition day: AMC 10B / 12B — November 13, 2026'}
      ]
    }
  },
  'AMC8': {
    src:'MAA《2026-2027 AMC 8/10/12 Official Rules and Policies》及中国赛区承办方公告',
    url:'https://maa.org/wp-content/uploads/2026/10/2026-2027-AMC-8-10-12-Policies.pdf',
    reset:['【海外】报名截止 DDL'],
    notes:{
      '【海外】成绩公布':'MAA 官方仅注明 early March 2027 成绩定稿，未给具体日期；不填单日'
    },
    nodes:{
      '【海外】报名截止 DDL':[
        {date:'2027-01-05',evidence:'MAA 官方 Regular registration closes 2027-01-05'},
        {date:'2027-01-14',evidence:'MAA 官方 Late registration closes 2027-01-14；早鸟 2026-10-28'}
      ],
      '【海外】正式考试':[
        {date:'2027-01-21',evidence:'MAA 官方 AMC 8 Competition Week 2027-01-21 ~ 01-27；此处取考试周首日，具体考位日期以报名点为准'}
      ]
    }
  }
};

module.exports = {K, SITE_REASON, zoneSuffix, CONFIRMED};
