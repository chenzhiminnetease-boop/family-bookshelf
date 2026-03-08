# 家庭书架网站 - 设计系统文档

## 一、设计概述

### 设计理念
- **温暖书香**: 模拟纸质书的温暖触感，木质色调为主
- **家庭温馨**: 营造客厅书架的亲切氛围
- **简洁优雅**: 减少认知负担，长辈也能轻松使用
- **现代响应**: 完美适配桌面/平板/手机三端

### 设计原则
1. **可见性**: 重要功能一眼可见，不超过3步到达
2. **一致性**: 统一的视觉语言和交互模式
3. **反馈性**: 操作有即时反馈，状态变化清晰
4. **容错性**: 操作可撤销，重要操作有确认

---

## 二、色彩系统

### 主色调 - 温暖木质

| 颜色名称 | 色值 | 用途 |
|----------|------|------|
| **木色-深** | `#8B5A2B` | 主按钮、重点强调 |
| **木色-中** | `#A67B5B` | 次级按钮、图标 |
| **木色-浅** | `#C4A77D` | 边框、分隔线、hover状态 |
| **木色-淡** | `#E8DCC4` | 背景、卡片底色 |
| **纸白** | `#FDFBF7` | 页面背景、阅读区 |

### 状态色 - 阅读三态

| 状态 | 颜色 | 色值 | 用途 |
|------|------|------|------|
| 📖 **想读** | 静谧蓝 | `#5B8DB8` | "想读"标签、按钮 |
| 📗 **在读** | 活力橙 | `#E8913A` | "在读"标签、进度条 |
| 📘 **已读** | 完成绿 | `#5BA88C` | "已读"标签、勾选 |

### 功能色

| 颜色名称 | 色值 | 用途 |
|----------|------|------|
| **文字-主** | `#2C2416` | 标题、正文 |
| **文字-次** | `#6B5B45` | 辅助文字、描述 |
| **文字-弱** | `#9B8B75` | 占位符、禁用态 |
| **错误红** | `#C45B4A` | 错误提示、删除确认 |
| **成功绿** | `#5BA88C` | 成功提示、完成状态 |
| **提醒黄** | `#D4A03C` | 警告、提醒 |

### 渐变色

```
温暖渐变: linear-gradient(135deg, #E8DCC4 0%, #FDFBF7 100%)
卡片阴影: 0 4px 20px rgba(139, 90, 43, 0.08)
悬浮阴影: 0 8px 30px rgba(139, 90, 43, 0.15)
```

---

## 三、字体系统

### 字体栈

```css
/* 中文标题 */
font-family: 'Noto Serif SC', 'Source Han Serif SC', 'SimSun', serif;

/* 中文正文 */
font-family: 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;

/* 英文/数字 */
font-family: 'Inter', 'SF Pro Display', -apple-system, sans-serif;
```

### 字号规范（长辈友好 - 大字体）

| 层级 | 桌面端 | 移动端 | 字重 | 用途 |
|------|--------|--------|------|------|
| **H1** | 36px | 28px | 700 | 页面标题 |
| **H2** | 28px | 22px | 600 | 区块标题 |
| **H3** | 22px | 18px | 600 | 卡片标题 |
| **H4** | 18px | 16px | 600 | 小标题 |
| **正文大** | 18px | 16px | 400 | 重要正文、按钮文字 |
| **正文** | 16px | 15px | 400 | 常规正文 |
| **辅助** | 14px | 13px | 400 | 辅助信息 |
| **标签** | 13px | 12px | 500 | 标签、时间 |

### 行高
- 标题：1.3
- 正文：1.6（阅读舒适）
- 紧凑：1.4

---

## 四、间距系统

### 基础单位
基础单位 = 8px

| Token | 值 | 用途 |
|-------|-----|------|
| `xs` | 4px | 图标内边距、紧凑间距 |
| `sm` | 8px | 小组件间距 |
| `md` | 16px | 卡片内边距、元素间距 |
| `lg` | 24px | 区块间距 |
| `xl` | 32px | 大区块间距 |
| `2xl` | 48px | 页面级间距 |
| `3xl` | 64px | 最大间距 |

### 圆角规范

| Token | 值 | 用途 |
|-------|-----|------|
| `none` | 0 | 直角元素 |
| `sm` | 4px | 标签、小按钮 |
| `md` | 8px | 输入框、卡片 |
| `lg` | 12px | 大卡片、弹窗 |
| `xl` | 16px | 页面容器 |
| `full` | 9999px | 圆形元素（头像、按钮） |

---

## 五、组件库

### 5.1 按钮

#### 主按钮（Primary）
```
背景: #8B5A2B
文字: #FFFFFF
高度: 48px (移动端44px)
圆角: 8px
内边距: 0 24px
字体: 16px, weight 500
阴影: 0 2px 8px rgba(139, 90, 43, 0.25)
Hover: 背景变深 #7A4F25
禁用: 背景 #C4A77D, 透明度 0.5
```

#### 次按钮（Secondary）
```
背景: 透明
边框: 2px solid #A67B5B
文字: #8B5A2B
Hover: 背景 #E8DCC4
```

#### 文字按钮（Text）
```
背景: 透明
文字: #8B5A2B
Hover: 下划线
```

#### 图标按钮（Icon）
```
尺寸: 40px x 40px
圆角: 8px
背景: 透明
Hover: 背景 #E8DCC4
```

### 5.2 卡片

#### 图书卡片（Book Card）
```
背景: #FFFFFF
圆角: 12px
阴影: 0 4px 20px rgba(139, 90, 43, 0.08)
Hover阴影: 0 8px 30px rgba(139, 90, 43, 0.15)
内边距: 16px
结构:
  - 封面图 (比例 2:3)
  - 书名 (单行省略)
  - 作者 (辅助色)
  - 状态标签 (底部)
```

#### 书评卡片（Review Card）
```
背景: #FDFBF7
边框: 1px solid #E8DCC4
圆角: 12px
内边距: 20px
结构:
  - 用户信息行（头像+昵称+时间）
  - 评分星星
  - 书评内容（最多4行）
  - 互动按钮（点赞、回复）
```

### 5.3 表单元素

#### 输入框（Input）
```
高度: 48px (移动端44px)
边框: 2px solid #E8DCC4
圆角: 8px
内边距: 0 16px
字体: 16px
Focus: 边框色 #8B5A2B, 阴影 0 0 0 3px rgba(139, 90, 43, 0.1)
占位符: #9B8B75
```

#### 文本域（Textarea）
```
最小高度: 120px
同输入框样式
resize: vertical
```

#### 选择器（Select）
```
同输入框高度
右侧下拉箭头图标
下拉菜单圆角: 8px
```

### 5.4 标签

#### 阅读状态标签
```
想读: 背景 rgba(91, 141, 184, 0.15), 文字 #5B8DB8
在读: 背景 rgba(232, 145, 58, 0.15), 文字 #E8913A
已读: 背景 rgba(91, 168, 140, 0.15), 文字 #5BA88C
圆角: 4px
内边距: 4px 12px
字体: 13px, weight 500
```

#### 分类标签
```
背景: #E8DCC4
文字: #6B5B45
圆角: 9999px (胶囊形)
内边距: 6px 16px
```

### 5.5 导航

#### 顶部导航（桌面端）
```
高度: 64px
背景: #FFFFFF
阴影: 0 1px 0 #E8DCC4
Logo区: 左侧
导航链接: 居中
用户区: 右侧
链接样式: 16px, #6B5B45, Hover #8B5A2B
激活态: 底部2px下划线 #8B5A2B
```

#### 底部导航（移动端）
```
高度: 56px + safe-area
背景: #FFFFFF
边框顶部: 1px solid #E8DCC4
5个Tab项:
  - 首页
  - 发现
  - 添加（突出按钮）
  - 书单
  - 我的
图标+文字
激活态: 图标和文字变木色
```

### 5.6 其他组件

#### 头像
```
小: 32px (列表中)
中: 48px (卡片中)
大: 64px (个人页)
边框: 2px solid #E8DCC4
圆角: 50%
```

#### 评分星星
```
尺寸: 20px (可点击) / 16px (只读)
颜色:
  - 选中: #E8913A (橙色)
  - 未选: #E8DCC4 (浅灰)
间距: 4px
```

#### 进度条
```
高度: 8px
背景: #E8DCC4
填充: 渐变色 linear-gradient(90deg, #E8913A, #5BA88C)
圆角: 4px
```

#### 空状态
```
插图: 书籍相关插画（简约线条风）
标题: 18px, #2C2416
描述: 14px, #6B5B45
操作按钮: 次按钮样式
```

---

## 六、图标系统

### 图标风格
- 线性图标（Line style）
- 2px 描边
- 圆角端点
- 24px 标准尺寸
- 20px 紧凑尺寸

### 核心图标列表

| 图标 | 用途 |
|------|------|
| 🏠 Home | 首页 |
| 🔍 Search | 搜索 |
| ➕ Plus | 添加 |
| 📚 Book | 书籍 |
| 📖 BookOpen | 阅读中 |
| ✅ Check | 完成 |
| 👤 User | 个人 |
| 👥 Users | 家庭 |
| 💬 Message | 书评 |
| ⭐ Star | 评分 |
| ❤️ Heart | 点赞 |
| ↗️ Share | 分享 |
| ⋮ More | 更多 |
| ✕ Close | 关闭 |
| ← Back | 返回 |
| 📷 Camera | 扫码 |
| 🔗 Link | 链接 |
| 🔔 Bell | 通知 |
| ⚙️ Settings | 设置 |
| 🗑️ Trash | 删除 |
| ✏️ Edit | 编辑 |

### 图标库推荐
- **Phosphor Icons** - 优雅简洁
- **Feather Icons** - 轻量精致
- **Heroicons** - 现代友好

---

## 七、动画与交互

### 过渡时间
```
快速: 150ms (按钮、图标)
正常: 200ms (卡片、面板)
慢速: 300ms (页面、弹窗)
缓动函数: cubic-bezier(0.4, 0, 0.2, 1)
```

### 交互动画

#### 按钮
```css
transition: all 150ms ease;
hover: transform: translateY(-1px);
active: transform: translateY(0);
```

#### 卡片
```css
transition: box-shadow 200ms ease, transform 200ms ease;
hover: 
  box-shadow: 0 8px 30px rgba(139, 90, 43, 0.15);
  transform: translateY(-2px);
```

#### 页面过渡
```css
/* 页面进入 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
/* 时长: 300ms */
```

#### 加载状态
```
骨架屏: 脉冲动画
时长: 1.5s 循环
背景渐变: linear-gradient(90deg, #E8DCC4 0%, #F5F0E8 50%, #E8DCC4 100%)
```

### 手势操作（移动端）
- **左滑卡片**: 快速操作（编辑/删除）
- **下拉刷新**: 列表刷新
- **上拉加载**: 分页加载

---

## 八、响应式断点

| 断点 | 范围 | 设备 |
|------|------|------|
| **Mobile** | < 640px | 手机 |
| **Tablet** | 640px - 1024px | 平板 |
| **Desktop** | > 1024px | 桌面 |

### 布局适配

#### 图书网格
- 桌面: 5-6列
- 平板: 3-4列
- 手机: 2列

#### 导航
- 桌面: 顶部导航栏
- 手机: 底部Tab栏

#### 侧边栏
- 桌面: 固定左侧（256px）
- 平板/手机: 抽屉式（可收起）

---

## 九、无障碍设计

### 色彩对比度
- 正文文字对比度 ≥ 4.5:1
- 大文字对比度 ≥ 3:1
- 交互元素对比度 ≥ 3:1

### 字体大小
- 正文最小 15px（移动端）/ 16px（桌面）
- 支持浏览器字体放大

### 交互
- 按钮最小点击区域 44x44px
- 支持键盘导航（Tab键）
- 图片提供 alt 文本

### 屏幕阅读器
- 正确使用 heading 层级
- 表单元素关联 label
- 状态变化有 aria-live 提示

---

## 十、设计工具资源

### Figma 变量命名
```
颜色:
  color/wood/dark
  color/wood/medium
  color/status/want
  color/status/reading
  color/status/read

间距:
  spacing/xs (4)
  spacing/sm (8)
  spacing/md (16)
  spacing/lg (24)
  spacing/xl (32)

圆角:
  radius/sm (4)
  radius/md (8)
  radius/lg (12)
  radius/full (9999)
```

### Tailwind 配置参考
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        wood: {
          dark: '#8B5A2B',
          medium: '#A67B5B',
          light: '#C4A77D',
          pale: '#E8DCC4',
        },
        status: {
          want: '#5B8DB8',
          reading: '#E8913A',
          read: '#5BA88C',
        },
        paper: '#FDFBF7',
        text: {
          primary: '#2C2416',
          secondary: '#6B5B45',
          muted: '#9B8B75',
        }
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'serif'],
        sans: ['Noto Sans SC', 'sans-serif'],
      },
    },
  },
}
```

---

*文档版本: v1.0*
*创建日期: 2026-03-08*
*设计师: UI/UX Designer Agent*
