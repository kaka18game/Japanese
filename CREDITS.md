# 日语岛 · 来源与授权

- 日语岛原版来自 [kaka18game/Japanese](https://github.com/kaka18game/Japanese)，保留为 classic.html。
- 学习界面、练习、学习记录、成就、阅读器、旅行地图与界面素材等改编自 [SisuMind/finnish-learn](https://github.com/SisuMind/finnish-learn/tree/b7a1266a2a324999b8663ff6af6306ab00db1bfd)，Copyright (c) 2026 Eelis Teng，MIT。完整条款在 LICENSE.finnish-learn。日语版改写了课程、词形、检索、复习活动与音频逻辑。京都篇《鴨川の風鈴》是日语岛原创故事，章节插画和封面为本项目绘制的 SVG。日本旅行路线采用 [Natural Earth](https://www.naturalearthdata.com/) 1:50m 国家轮廓数据（公有领域）简化绘制，仅供学习路线示意。
- 词汇与语法以 [OpenJLPT](https://github.com/evanclan/OpenJLPT) 和 [SeupLio/kotoba-jlpt](https://github.com/SeupLio/kotoba-jlpt/tree/6954fd8da36b4db3e420bc3d6a689f5ac7e5946e/data/processed) 为基础，包含 [Japanese-Chinese-thesaurus](https://github.com/lxl66566/Japanese-Chinese-thesaurus)（Unlicense）、[JMdict / EDRDG](https://www.edrdg.org/edrdg/licence.html) 与 [Tatoeba contributors](https://tatoeba.org/) 提供的词条、释义及例句。项目选取 N5–N3 数据，调整中文释义，增加例句、语法摘要、分组、练习目标、派生活用和图片关联。衍生的学习数据（app/data.js、app/grammar.js、CSV 以及文库中的词表）按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。图片另行授权。上游资料的作者与许可见上述原项目。
- Word Atlas contributors — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[Word Atlas](https://github.com/designfuchen/word-atlas/tree/707b475535483e45dacb65643fb7a13e445ac693/public/atlas/img) 插画部分直接选用，部分经 finnish-learn 提供。原图仅重命名并重新关联，分享与单文件版另制缩略图。符号卡使用设备字体显示 Unicode 字符。
- 背景音乐及界面提示音由 Sound 生成，做了分段与转码。京都篇新增四首原创器乐循环。
- 2,802 张词卡的中文例句译文通过本地 [OPUS-MT 英中模型](https://huggingface.co/gaudi/opus-mt-en-zh-ctranslate2/tree/dcd22168f08b99dd34c62bc2195e31dc2f04e90b) 从英语译文生成，界面标为机译，未逐条人工校对。部分例句保留了 Tatoeba 句子编号。配图采用自动匹配，活用使用规则推导，均可能有偏差。

## 日语例句和语音

- [SudachiPy](https://github.com/WorksApplications/sudachi.rs) 与 [SudachiDict-core](https://github.com/WorksApplications/SudachiDict) 用于离线词形分析。SudachiDict 使用 UniDic 数据，见[词典授权说明](https://github.com/WorksApplications/SudachiDict/blob/develop/LEGAL)。应用包含分析结果，未分发完整引擎和词典。日语岛另外合并了常用表达、量词和动词词尾，并补充语境规则、释义和人工例解。词典释义沿用上文所列数据。
- 内置语音与分角色合成服务使用 **VOICEVOX Nemo**，通过 [VOICEVOX Core 0.17.2](https://github.com/VOICEVOX/voicevox_core) 和[官方模型 n0.vvm 0.18.0](https://github.com/VOICEVOX/voicevox_vvm/blob/main/README.md) 在本地生成。仓库包含合成音频与索引，模型另行下载。使用、发布或转授权这些音频时请标注「VOICEVOX Nemo」，遵守[官方使用条款](https://voicevox.hiroshiba.jp/nemo/term/)，并要求后续使用者遵守其中第 3、4 项。上述学习数据许可不涵盖合成音频。
- 读音、重音与短语边界由 Open JTalk、[pyopenjtalk-plus](https://github.com/tsukumijima/pyopenjtalk-plus) 和日语岛规则共同推断，可能有重音、停顿或多音字偏差。
- 另可使用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 的 jf_alpha 音色补充未内置的语音。此选项使用 [ONNX Community 量化模型](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231)（Apache-2.0）和 [Misaki](https://github.com/hexgrad/misaki) 日语前端，模型参数由可选的 Python 服务首次启动时下载。
