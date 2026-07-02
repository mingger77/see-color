# See Color

CSS 命名颜色可视化参考工具。

## 功能

- 以可视化方式展示全部 148 种 CSS 命名颜色
- 左侧按色相分组排列（10 组：红/橙/黄/绿/青/蓝/紫/品红/粉/中性色），组内按亮度排序
- 点击颜色名称，右侧实时显示对应颜色及其 Hex、RGB、HSL 值
- 搜索栏支持按颜色名称或 Hex 值实时过滤
- 颜色编辑器支持输入 HEX / RGB / HSL 预览自定义颜色
- 明暗主题切换
- Hex 值一键复制

## 使用

确保通过 HTTP 服务器打开（ES Modules 不支持 `file://` 协议）：

```bash
# Python
python -m http.server 8080

# Node.js (npx)
npx serve .
```

然后在浏览器访问 `http://localhost:8080`。

## 项目结构

```
see-color/
├── index.html              # 入口文件
├── css/
│   └── style.css           # 全部样式
├── js/
│   ├── colors.js           # 148 种颜色数据集 + HSL 转换
│   ├── grouping.js         # 颜色分组逻辑
│   ├── ui.js               # DOM 渲染与事件处理
│   └── app.js              # 入口
├── LICENSE
├── README.md               # 英文说明
└── README.zh-CN.md         # 中文说明
```

## 技术栈

原生 HTML + CSS + JavaScript (ES Modules)，零构建步骤，开箱即用。

## 浏览器兼容性

支持所有现代浏览器（Chrome 61+、Firefox 60+、Safari 11+、Edge 16+）。

## 许可

MIT
