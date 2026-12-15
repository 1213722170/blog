# 刘澈的博客

使用 Node.js 22。首次安装运行 `npm ci`，写作时运行 `npm run dev`，打开 http://localhost:3101 。新增文件后如果没有刷新，请重启开发服务。

`npm run build` 生成静态站点 `out/`。用 HTTP 服务预览，不能直接双击 HTML。已保留原 GitHub Pages 工作流，默认部署路径是 /blog。推送到启用 Pages 的仓库 main 分支会触发部署。换仓库名时在 .github/workflows/deploy.yml 更新 NEXT_PUBLIC_BASE_PATH，使用独立域名根路径时留空。

## 本地写作室

Windows 双击 `启动写作室.cmd`，会启动缺少的本地服务并打开 http://127.0.0.1:3102/ 。使用期间保留启动窗口。也可以分别运行 `npm run studio` 和 `npm run dev`。写作室只监听本机，独立于博客静态导出。

- 点「＋ 博文」或「＋ 音乐」，音乐可选「我的创作」和「收藏」。留空文件名会自动生成，首次保存后固定。左侧搜索并点击已有内容即可修改。
- 「存为草稿」会隐藏该内容。「保存到博客」会写入本地 Markdown 并去掉草稿标记。Ctrl + S 保留当前状态，新内容默认存草稿。刷新博客查看，若仍未更新可重启开发服务。线上部署仍需单独推送。
- 「预览」渲染 Markdown 正文，原始 HTML 请在本地博客查看。音频最大 100 MB，封面和插图每张最大 15 MB。上传立即写入 public，放弃编辑或存为草稿都不会移除这些文件。
- 手动添加音乐时用 `essay: 随笔标题` 设置音乐文章标题。

## 发布音乐

把音频放进 public/music，封面放进 public/images。用小写英文、数字和连字符命名文件。比如新建 music/sea-at-4am.md，文件名去掉扩展名就是作品编号。

```yaml
---
title: 凌晨四点的海
artist: 刘澈
date: "2026-12-14"
cover: /images/sea.webp
audio: /music/sea.mp3
genre: [钢琴, 氛围]
---

在这里写作品介绍。支持 Markdown。
```

默认归入「我的创作」下的单曲。填写 `album: 专辑名` 会按专辑分组。收藏别人的作品时写上原艺人并添加 `collection: true`，歌曲会显示在「收藏」区。封面可以省略，音频必填。

## 写笔记或创作手记

在 posts 下新建一个 Markdown 文件。文件名决定文章网址，发布后建议保持不变。

```yaml
---
title: 写在录音之后
date: "2026-12-14"
description: 关于结尾的几秒留白
tags: [录音, 钢琴]
music: [sea-at-4am]
---

这里是正文。
```

在 music 数组里可以填多个作品编号。关联后文章顶部自动显示播放器入口，作品详情自动列出相关文章。普通笔记省去 music，写上 `category: 学习笔记` 等自选分类即可。相同 series 的文章按 seriesOrder 组成系列目录。

博文图片放在 public/images/posts 下，用 `![说明](/images/posts/example.png)` 引用。支持 GFM 表格、代码高亮和 KaTeX 数学公式。只使用自己信任的 Markdown 和 HTML。

文章和作品都可以写 `draft: true` 隐藏。公开文章不能引用草稿作品。public 下的媒体文件会直接公开，草稿标记不会隐藏这些文件。
