const TOKEN_REFRESH_BEFORE_EXPIRY = 3 * 60;
let tokenInfo = {
    endpoint: null,
    token: null,
    expiredAt: null
};

// HTML 页面模板
const HTML_PAGE = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>VoiceCraft - AI 语音工作台</title>
<meta name="description" content="免费在线配音工具：基于 Microsoft Edge TTS 的文字转语音与 SenseVoice 语音转文字，支持 21 种中文音色与 MP3 下载。">
<style>
:root{
  --vc-bg:#0d1017; --vc-surface:#141926; --vc-raised:#1b2232; --vc-line:#273049;
  --vc-line-soft:#1e2536; --vc-text:#e9edf6; --vc-muted:#98a2ba; --vc-faint:#6b7590;
  --vc-accent:#4f7cff; --vc-accent-hover:#3f6cf2; --vc-accent-ink:#ffffff;
  --vc-teal:#38bdf8; --vc-ok:#34d399; --vc-warn:#f5b04c; --vc-err:#f27d7d;
  --vc-accent-soft:rgba(79,124,255,.13); --vc-ok-soft:rgba(52,211,153,.12);
  --vc-warn-soft:rgba(245,176,76,.12); --vc-err-soft:rgba(242,125,125,.12);
  --vc-gap:18px; --vc-radius:14px;
}
:root.vc-light{
  --vc-bg:#f2f4f9; --vc-surface:#ffffff; --vc-raised:#f7f9fd; --vc-line:#d9dfec;
  --vc-line-soft:#e7ebf4; --vc-text:#17203a; --vc-muted:#5b6780; --vc-faint:#8a93ab;
  --vc-accent:#3763eb; --vc-accent-hover:#2b55d8; --vc-accent-ink:#ffffff;
  --vc-teal:#0e9fd8; --vc-ok:#0d9f6e; --vc-warn:#c07f16; --vc-err:#d64545;
  --vc-accent-soft:rgba(55,99,235,.10); --vc-ok-soft:rgba(13,159,110,.10);
  --vc-warn-soft:rgba(192,127,22,.12); --vc-err-soft:rgba(214,69,69,.10);
}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--vc-bg);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;-webkit-font-smoothing:antialiased}
#vcApp{
  max-width:1180px;margin:0 auto;color:var(--vc-text);
  font-size:14px;line-height:1.55;padding:20px;position:relative;
}
#vcApp button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
#vcApp input,#vcApp select,#vcApp textarea{font:inherit;color:inherit}
#vcApp :focus-visible{outline:2px solid var(--vc-accent);outline-offset:2px;border-radius:6px}
#vcApp svg{display:block;flex:none}
#vcApp a{color:inherit;text-decoration:none}

/* ===== 顶栏 ===== */
#vcApp .vc-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:var(--vc-gap)}
#vcApp .vc-brand{display:flex;align-items:center;gap:12px}
#vcApp .vc-logo{width:42px;height:42px;border-radius:12px;background:var(--vc-accent);display:flex;align-items:center;justify-content:center;color:var(--vc-accent-ink)}
#vcApp .vc-brand h1{font-size:19px;font-weight:800;letter-spacing:.2px}
#vcApp .vc-brand .vc-tag{display:block;font-size:12px;color:var(--vc-muted);font-weight:500}
#vcApp .vc-top-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#vcApp .vc-pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid var(--vc-line);color:var(--vc-muted);background:var(--vc-surface);white-space:nowrap}
#vcApp .vc-pill .vc-dot{width:7px;height:7px;border-radius:50%;background:var(--vc-ok)}
#vcApp .vc-select-mini{background:var(--vc-surface);border:1px solid var(--vc-line);border-radius:8px;padding:5px 8px;font-size:12px;color:var(--vc-text)}

/* ===== 模式切换 ===== */
#vcApp .vc-modes{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--vc-surface);border:1px solid var(--vc-line);border-radius:14px;padding:6px;margin-bottom:var(--vc-gap)}
#vcApp .vc-mode{display:flex;align-items:center;justify-content:center;gap:10px;padding:12px 14px;border-radius:10px;color:var(--vc-muted);font-weight:600;transition:background .18s,color .18s}
#vcApp .vc-mode:hover{color:var(--vc-text)}
#vcApp .vc-mode[aria-selected="true"]{background:var(--vc-accent);color:var(--vc-accent-ink)}
#vcApp .vc-mode small{display:block;font-size:11px;font-weight:500;opacity:.8}
#vcApp .vc-mode .vc-mode-text{text-align:left;line-height:1.3}

/* ===== 布局与卡片 ===== */
#vcApp .vc-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:var(--vc-gap);align-items:start}
#vcApp .vc-card{background:var(--vc-surface);border:1px solid var(--vc-line);border-radius:var(--vc-radius);padding:18px}
#vcApp .vc-card + .vc-card{margin-top:var(--vc-gap)}
#vcApp .vc-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}
#vcApp .vc-card-title{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700}
#vcApp .vc-card-title svg{color:var(--vc-accent)}
#vcApp .vc-step{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;background:var(--vc-accent-soft);color:var(--vc-accent);font-size:12px;font-weight:700}

/* ===== 子标签 ===== */
#vcApp .vc-seg{display:inline-flex;gap:4px;background:var(--vc-raised);border:1px solid var(--vc-line-soft);border-radius:10px;padding:4px}
#vcApp .vc-seg button{padding:6px 12px;border-radius:7px;font-size:12.5px;font-weight:600;color:var(--vc-muted)}
#vcApp .vc-seg button[aria-selected="true"],#vcApp .vc-seg button[aria-pressed="true"]{background:var(--vc-accent);color:var(--vc-accent-ink)}

/* ===== 文本输入 ===== */
#vcApp .vc-textarea{width:100%;min-height:190px;resize:vertical;background:var(--vc-raised);border:1px solid var(--vc-line);border-radius:12px;padding:14px;color:var(--vc-text);font-size:14.5px;line-height:1.7}
#vcApp .vc-textarea::placeholder{color:var(--vc-faint)}
#vcApp .vc-textarea:focus{border-color:var(--vc-accent);outline:none;box-shadow:0 0 0 3px var(--vc-accent-soft)}
#vcApp .vc-text-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;flex-wrap:wrap}
#vcApp .vc-meta-left{display:flex;gap:8px;flex-wrap:wrap}
#vcApp .vc-chip{font-size:12px;color:var(--vc-muted);background:var(--vc-raised);border:1px solid var(--vc-line-soft);border-radius:999px;padding:4px 10px;font-variant-numeric:tabular-nums}
#vcApp .vc-chip b{color:var(--vc-text);font-weight:700}
#vcApp .vc-samples{display:flex;gap:6px;flex-wrap:wrap}
#vcApp .vc-sample{font-size:12px;color:var(--vc-accent);border:1px solid var(--vc-line);border-radius:999px;padding:4px 11px;background:transparent}
#vcApp .vc-sample:hover{background:var(--vc-accent-soft)}
#vcApp .vc-text-actions{display:flex;gap:8px;margin-top:10px}
#vcApp .vc-ghost{font-size:12.5px;color:var(--vc-muted);border:1px solid var(--vc-line);border-radius:8px;padding:5px 11px;background:var(--vc-surface)}
#vcApp .vc-ghost:hover{color:var(--vc-text);border-color:var(--vc-faint)}
#vcApp .vc-note{font-size:12px;color:var(--vc-faint);margin-top:8px}
#vcApp .vc-alert{display:none;margin-top:10px;font-size:13px;border-radius:10px;padding:10px 12px;border:1px solid;line-height:1.5}
#vcApp .vc-alert.show{display:block}
#vcApp .vc-alert.err{color:var(--vc-err);background:var(--vc-err-soft);border-color:var(--vc-err)}
#vcApp .vc-alert.warn{color:var(--vc-warn);background:var(--vc-warn-soft);border-color:var(--vc-warn)}
#vcApp .vc-alert.ok{color:var(--vc-ok);background:var(--vc-ok-soft);border-color:var(--vc-ok)}

/* ===== 上传区 ===== */
#vcApp .vc-drop{border:1.5px dashed var(--vc-line);border-radius:12px;background:var(--vc-raised);padding:30px 18px;text-align:center;cursor:pointer;transition:border-color .18s,background .18s;width:100%}
#vcApp .vc-drop:hover,#vcApp .vc-drop.drag{border-color:var(--vc-accent);background:var(--vc-accent-soft)}
#vcApp .vc-drop .vc-drop-icon{width:46px;height:46px;margin:0 auto 10px;border-radius:12px;background:var(--vc-accent-soft);color:var(--vc-accent);display:flex;align-items:center;justify-content:center}
#vcApp .vc-drop strong{display:block;font-size:14px;margin-bottom:4px}
#vcApp .vc-drop span{font-size:12px;color:var(--vc-muted)}
#vcApp .vc-file-row{display:flex;align-items:center;gap:10px;background:var(--vc-raised);border:1px solid var(--vc-line-soft);border-radius:10px;padding:10px 12px;margin-top:10px}
#vcApp .vc-file-row .vc-file-ic{color:var(--vc-accent)}
#vcApp .vc-file-name{font-size:13px;font-weight:600;word-break:break-all}
#vcApp .vc-file-size{font-size:12px;color:var(--vc-muted);font-variant-numeric:tabular-nums}
#vcApp .vc-file-x{margin-left:auto;color:var(--vc-muted);border-radius:6px;padding:4px}
#vcApp .vc-file-x:hover{color:var(--vc-err)}

/* ===== 音色选择 ===== */
#vcApp .vc-voice-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
#vcApp .vc-search{flex:1;min-width:150px;display:flex;align-items:center;gap:7px;background:var(--vc-raised);border:1px solid var(--vc-line);border-radius:9px;padding:7px 10px;color:var(--vc-muted)}
#vcApp .vc-search input{flex:1;min-width:0;background:none;border:0;outline:none;font-size:13px;color:var(--vc-text)}
#vcApp .vc-search input::placeholder{color:var(--vc-faint)}
#vcApp .vc-filter{display:inline-flex;gap:4px;background:var(--vc-raised);border:1px solid var(--vc-line-soft);border-radius:9px;padding:3px}
#vcApp .vc-filter button{padding:4px 11px;border-radius:6px;font-size:12px;font-weight:600;color:var(--vc-muted)}
#vcApp .vc-filter button[aria-pressed="true"]{background:var(--vc-accent);color:var(--vc-accent-ink)}
#vcApp .vc-voice-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px;max-height:228px;overflow:auto;padding-right:4px}
#vcApp .vc-voice{display:flex;align-items:center;gap:9px;text-align:left;border:1px solid var(--vc-line-soft);background:var(--vc-raised);border-radius:10px;padding:8px 10px;transition:border-color .15s,background .15s;min-height:52px}
#vcApp .vc-voice:hover{border-color:var(--vc-faint)}
#vcApp .vc-voice[aria-pressed="true"]{border-color:var(--vc-accent);background:var(--vc-accent-soft)}
#vcApp .vc-avatar{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex:none}
#vcApp .vc-avatar.f{background:#b0568f}
#vcApp .vc-avatar.m{background:#3d74c4}
:root.vc-light .vc-avatar.f{background:#c06a9f}
:root.vc-light .vc-avatar.m{background:#4a7fd0}
#vcApp .vc-vname{font-size:13px;font-weight:700;line-height:1.25}
#vcApp .vc-vdesc{font-size:11px;color:var(--vc-muted)}
#vcApp .vc-voice[aria-pressed="true"] .vc-vname{color:var(--vc-accent)}
#vcApp .vc-empty{grid-column:1/-1;text-align:center;color:var(--vc-muted);padding:22px 10px;font-size:13px}
#vcApp .vc-empty button{color:var(--vc-accent);font-weight:600;text-decoration:underline}
#vcApp .vc-voice-count{font-size:12px;color:var(--vc-faint);margin-top:8px;font-variant-numeric:tabular-nums}
</style>
</head><style>
/* ===== 参数调节 ===== */
#vcApp .vc-param{margin-bottom:14px}
#vcApp .vc-param:last-of-type{margin-bottom:0}
#vcApp .vc-param-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
#vcApp .vc-param-head label{font-size:13px;font-weight:600;color:var(--vc-text)}
#vcApp .vc-param-head output{font-size:12.5px;font-weight:700;color:var(--vc-accent);font-variant-numeric:tabular-nums;background:var(--vc-accent-soft);padding:2px 9px;border-radius:999px}
#vcApp input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:22px;background:transparent;cursor:pointer}
#vcApp input[type=range]::-webkit-slider-runnable-track{height:5px;border-radius:3px;background:var(--vc-line)}
#vcApp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:16px;height:16px;border-radius:50%;background:var(--vc-accent);margin-top:-5.5px;border:3px solid var(--vc-surface);box-shadow:0 0 0 1px var(--vc-accent)}
#vcApp input[type=range]::-moz-range-track{height:5px;border-radius:3px;background:var(--vc-line)}
#vcApp input[type=range]::-moz-range-thumb{width:11px;height:11px;border-radius:50%;background:var(--vc-accent);border:3px solid var(--vc-surface);box-shadow:0 0 0 1px var(--vc-accent)}
#vcApp .vc-range-marks{display:flex;justify-content:space-between;font-size:11px;color:var(--vc-faint);margin-top:2px;font-variant-numeric:tabular-nums}
#vcApp .vc-style-select{width:100%;background:var(--vc-raised);border:1px solid var(--vc-line);border-radius:9px;padding:9px 10px;font-size:13.5px;color:var(--vc-text)}
#vcApp .vc-style-row{display:flex;align-items:center;gap:8px;margin-top:6px}
#vcApp .vc-reset{font-size:12px;color:var(--vc-muted);text-decoration:underline}
#vcApp .vc-reset:hover{color:var(--vc-accent)}

/* ===== 生成按钮与进度 ===== */
#vcApp .vc-generate{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;background:var(--vc-accent);color:var(--vc-accent-ink);font-size:15px;font-weight:700;border-radius:12px;padding:13px;margin-top:16px;transition:background .18s,transform .12s}
#vcApp .vc-generate:hover:not(:disabled){background:var(--vc-accent-hover)}
#vcApp .vc-generate:active:not(:disabled){transform:scale(.99)}
#vcApp .vc-generate:disabled{opacity:.55;cursor:not-allowed}
#vcApp .vc-progress{margin-top:14px}
#vcApp .vc-progress-track{height:6px;border-radius:3px;background:var(--vc-line-soft);overflow:hidden}
#vcApp .vc-progress-bar{height:100%;width:0%;border-radius:3px;background:var(--vc-accent);transition:width .25s}
#vcApp .vc-progress-text{display:flex;justify-content:space-between;font-size:12px;color:var(--vc-muted);margin-top:6px;font-variant-numeric:tabular-nums}
#vcApp .vc-spinner{width:15px;height:15px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:vcSpin .8s linear infinite}
@keyframes vcSpin{to{transform:rotate(360deg)}}

/* ===== 播放器 ===== */
#vcApp .vc-player-empty{text-align:center;color:var(--vc-faint);padding:30px 12px;font-size:13px}
#vcApp .vc-player-empty svg{margin:0 auto 10px;color:var(--vc-line)}
#vcApp .vc-now{display:flex;align-items:center;gap:12px;margin-bottom:12px}
#vcApp .vc-cover{width:52px;height:52px;border-radius:12px;background:var(--vc-accent-soft);color:var(--vc-accent);display:flex;align-items:center;justify-content:center;flex:none}
#vcApp .vc-now-title{font-size:14px;font-weight:700;line-height:1.35;word-break:break-all}
#vcApp .vc-now-sub{font-size:12px;color:var(--vc-muted)}
#vcApp .vc-wave{display:flex;align-items:flex-end;gap:2.5px;height:56px;padding:4px 0;cursor:pointer;border-radius:8px}
#vcApp .vc-wave i{flex:1;min-width:2px;border-radius:2px;background:var(--vc-line);transition:background .15s;transform-origin:bottom}
#vcApp .vc-wave i.on{background:var(--vc-accent)}
#vcApp .vc-wave.playing i.on{animation:vcPulse 1s ease-in-out infinite alternate}
@keyframes vcPulse{from{transform:scaleY(.82)}to{transform:scaleY(1)}}
#vcApp .vc-time{display:flex;justify-content:space-between;font-size:12px;color:var(--vc-muted);font-variant-numeric:tabular-nums;margin-top:4px}
#vcApp .vc-player-controls{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}
#vcApp .vc-play{width:46px;height:46px;border-radius:50%;background:var(--vc-accent);color:var(--vc-accent-ink);display:flex;align-items:center;justify-content:center;flex:none}
#vcApp .vc-play:hover{background:var(--vc-accent-hover)}
#vcApp .vc-mini{width:36px;height:36px;border-radius:10px;border:1px solid var(--vc-line);color:var(--vc-muted);display:flex;align-items:center;justify-content:center;background:var(--vc-surface)}
#vcApp .vc-mini:hover{color:var(--vc-text);border-color:var(--vc-faint)}
#vcApp .vc-download{margin-left:auto;display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:600;color:var(--vc-ok);border:1px solid var(--vc-ok);background:var(--vc-ok-soft);border-radius:9px;padding:8px 13px}
#vcApp .vc-download:hover{filter:brightness(1.1)}
#vcApp .vc-sim-badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--vc-warn);background:var(--vc-warn-soft);border:1px solid var(--vc-warn);border-radius:999px;padding:2px 9px;margin-left:8px}

/* ===== 历史列表 ===== */
#vcApp .vc-history-list{display:flex;flex-direction:column;gap:8px;max-height:220px;overflow:auto;padding-right:4px}
#vcApp .vc-hwrap{display:flex;gap:6px;align-items:stretch}
#vcApp .vc-hwrap .vc-hitem{flex:1;min-width:0}
#vcApp .vc-hwrap .vc-h-del{align-self:center;border:1px solid var(--vc-line-soft);background:var(--vc-raised)}
#vcApp .vc-hitem{display:flex;align-items:center;gap:10px;border:1px solid var(--vc-line-soft);background:var(--vc-raised);border-radius:10px;padding:9px 11px;text-align:left;width:100%}
#vcApp .vc-hitem:hover{border-color:var(--vc-faint)}
#vcApp .vc-hitem.active{border-color:var(--vc-accent);background:var(--vc-accent-soft)}
#vcApp .vc-hitem.active .vc-h-title{color:var(--vc-accent)}
#vcApp .vc-hitem .vc-avatar{width:26px;height:26px;font-size:11px}
#vcApp .vc-h-text{min-width:0;flex:1}
#vcApp .vc-h-title{display:inline-block;max-width:100%;vertical-align:bottom;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vcApp .vc-h-meta{font-size:11px;color:var(--vc-muted);font-variant-numeric:tabular-nums}
#vcApp .vc-h-dur{font-size:11.5px;color:var(--vc-muted);font-variant-numeric:tabular-nums;flex:none}
#vcApp .vc-h-del{color:var(--vc-faint);padding:4px;border-radius:6px;flex:none}
#vcApp .vc-h-del:hover{color:var(--vc-err)}
#vcApp .vc-history-empty{font-size:12.5px;color:var(--vc-faint);text-align:center;padding:14px 8px}
#vcApp .vc-link-danger{font-size:12px;color:var(--vc-muted);text-decoration:underline}
#vcApp .vc-link-danger:hover{color:var(--vc-err)}

/* ===== STT ===== */
#vcApp .vc-token-row{display:flex;flex-direction:column;gap:10px}
#vcApp .vc-token-input{width:100%;background:var(--vc-raised);border:1px solid var(--vc-line);border-radius:9px;padding:9px 12px;font-size:13px;color:var(--vc-text);font-family:ui-monospace,Consolas,monospace}
#vcApp .vc-token-input:focus{border-color:var(--vc-accent);outline:none}
#vcApp .vc-model-note{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--vc-muted);background:var(--vc-raised);border:1px solid var(--vc-line-soft);border-radius:9px;padding:9px 12px;margin-top:12px}
#vcApp .vc-model-note svg{color:var(--vc-teal)}
#vcApp .vc-result-text{width:100%;min-height:170px;resize:vertical;background:var(--vc-raised);border:1px solid var(--vc-line);border-radius:12px;padding:14px;font-size:14px;line-height:1.8;color:var(--vc-text)}
#vcApp .vc-result-text:focus{border-color:var(--vc-accent);outline:none}
#vcApp .vc-result-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#vcApp .vc-btn-sm{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;border:1px solid var(--vc-line);border-radius:8px;padding:7px 12px;color:var(--vc-text);background:var(--vc-surface)}
#vcApp .vc-btn-sm:hover{border-color:var(--vc-accent);color:var(--vc-accent)}
#vcApp .vc-btn-sm.primary{background:var(--vc-accent);border-color:var(--vc-accent);color:var(--vc-accent-ink)}
#vcApp .vc-btn-sm.primary:hover{background:var(--vc-accent-hover)}
#vcApp .vc-stt-empty{text-align:center;color:var(--vc-faint);padding:26px 12px;font-size:13px}
#vcApp .vc-stt-empty svg{margin:0 auto 10px;color:var(--vc-line)}

/* ===== 底部与提示 ===== */
#vcApp .vc-footer{margin-top:var(--vc-gap);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--vc-faint)}
#vcApp .vc-footer .vc-feats{display:flex;gap:14px;flex-wrap:wrap}
#vcApp .vc-footer .vc-feat{display:inline-flex;align-items:center;gap:5px}
#vcApp .vc-footer .vc-feat svg{color:var(--vc-ok)}
#vcApp [hidden]{display:none !important}
#vcApp .vc-toast{position:absolute;top:14px;right:14px;z-index:30;max-width:320px;font-size:12.5px;padding:9px 13px;border-radius:10px;border:1px solid var(--vc-line);background:var(--vc-raised);color:var(--vc-text);box-shadow:0 6px 24px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .2s}

/* ===== 响应式 ===== */
@media (max-width:860px){
  #vcApp .vc-grid{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:520px){
  #vcApp{padding:14px}
  #vcApp .vc-modes{grid-template-columns:1fr}
  #vcApp .vc-brand h1{font-size:17px}
  #vcApp .vc-voice-grid{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));max-height:200px}
  #vcApp .vc-download{margin-left:0;width:100%;justify-content:center}
}
@media (prefers-reduced-motion:reduce){
  #vcApp .vc-wave.playing i.on{animation:none}
  #vcApp *{transition:none !important}
}
</style>
<body>
<div id="vcApp">

<!-- ===== 顶栏 ===== -->
<header class="vc-top">
  <div class="vc-brand">
    <span class="vc-logo" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18"/><path d="M7 8v8"/><path d="M17 8v8"/><path d="M3 11v2"/><path d="M21 11v2"/></svg>
    </span>
    <div>
      <h1>VoiceCraft</h1>
      <span class="vc-tag">AI 语音工作台 · 基于 Microsoft Edge TTS</span>
    </div>
  </div>
  <div class="vc-top-right">
    <span class="vc-pill"><span class="vc-dot"></span>Edge TTS 已就绪 · 免费无限制</span>
    <label class="vc-pill" for="vcLang" style="gap:4px">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>
      <select id="vcLang" class="vc-select-mini" aria-label="界面语言" style="border:0;background:transparent;padding:0">
        <option value="zh" selected>简体中文</option>
        <option value="en">English</option>
        <option value="ja">日本語</option>
        <option value="ko">한국어</option>
        <option value="es">Español</option>
        <option value="fr">Français</option>
        <option value="de">Deutsch</option>
        <option value="ru">Русский</option>
      </select>
    </label>
    <button type="button" class="vc-mini" id="vcThemeBtn" aria-label="切换深浅色主题" title="切换深浅色主题">
      <svg id="vcThemeIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
    </button>
  </div>
</header>

<!-- ===== 模式切换 ===== -->
<div class="vc-modes" role="tablist" aria-label="功能模式" id="vcModeTabs">
  <button type="button" class="vc-mode" role="tab" id="vcTabTts" aria-controls="vcPanelTts" aria-selected="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/></svg>
    <span class="vc-mode-text">文字转语音<small>TTS · 21 种中文音色</small></span>
  </button>
  <button type="button" class="vc-mode" role="tab" id="vcTabStt" aria-controls="vcPanelStt" aria-selected="false">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M15 14l3 3 3-3"/></svg>
    <span class="vc-mode-text">语音转文字<small>STT · SenseVoice 高精度识别</small></span>
  </button>
</div><!-- ===== TTS 面板 ===== -->
<section id="vcPanelTts" role="tabpanel" aria-labelledby="vcTabTts">
  <div class="vc-grid">
    <div><!-- 左列：文本 + 音色 -->
      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">1</span>输入文本</span>
          <div class="vc-seg" role="tablist" aria-label="输入方式" id="vcInputTabs">
            <button type="button" role="tab" id="vcTabType" aria-controls="vcInputType" aria-selected="true">手动输入</button>
            <button type="button" role="tab" id="vcTabTxt" aria-controls="vcInputTxt" aria-selected="false">上传 TXT</button>
          </div>
        </div>
        <div id="vcInputType" role="tabpanel" aria-labelledby="vcTabType">
          <textarea id="vcText" class="vc-textarea" placeholder="请输入或粘贴要转换的文字，支持长文本自动分段合成…" aria-label="待转换文本"></textarea>
          <div class="vc-text-meta">
            <div class="vc-meta-left">
              <span class="vc-chip"><b id="vcCharCount">0</b> 字</span>
              <span class="vc-chip">预计时长 <b id="vcEstDur">0:00</b></span>
              <span class="vc-chip">分段 <b id="vcSegCount">0</b></span>
            </div>
            <div class="vc-samples" aria-label="示例文案">
              <button type="button" class="vc-sample" data-sample="intro">产品介绍</button>
              <button type="button" class="vc-sample" data-sample="news">新闻播报</button>
              <button type="button" class="vc-sample" data-sample="lesson">课件讲解</button>
            </div>
          </div>
          <div class="vc-text-actions">
            <button type="button" class="vc-ghost" id="vcPasteBtn">粘贴剪贴板</button>
            <button type="button" class="vc-ghost" id="vcClearTextBtn">清空</button>
          </div>
          <p class="vc-note">超过 1500 字自动分段、分批合成（最多 40 段），与后端策略一致。</p>
        </div>
        <div id="vcInputTxt" role="tabpanel" aria-labelledby="vcTabTxt" hidden>
          <button type="button" class="vc-drop" id="vcTxtDrop">
            <span class="vc-drop-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></svg></span>
            <strong>拖拽 TXT 文件到此处，或点击选择</strong>
            <span>仅支持 .txt 文本文件（UTF-8）· 最大 500KB</span>
          </button>
          <input type="file" id="vcTxtFile" accept=".txt,text/plain" hidden>
          <div class="vc-file-row" id="vcTxtInfo" hidden>
            <svg class="vc-file-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>
            <div><div class="vc-file-name" id="vcTxtName"></div><div class="vc-file-size" id="vcTxtSize"></div></div>
            <button type="button" class="vc-file-x" id="vcTxtRemove" aria-label="移除文件"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
          </div>
        </div>
        <div class="vc-alert err" id="vcTextAlert" role="alert"></div>
      </div>

      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">2</span>选择音色</span>
          <span class="vc-chip" id="vcVoiceSelChip">未选择</span>
        </div>
        <div class="vc-voice-tools">
          <label class="vc-search" for="vcVoiceSearch">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            <input id="vcVoiceSearch" type="text" placeholder="搜索音色，如：晓晓 / 温柔 / yunxi" autocomplete="off">
          </label>
          <div class="vc-filter" role="group" aria-label="按性别筛选" id="vcGenderFilter">
            <button type="button" data-gender="all" aria-pressed="true">全部</button>
            <button type="button" data-gender="f" aria-pressed="false">女声</button>
            <button type="button" data-gender="m" aria-pressed="false">男声</button>
          </div>
        </div>
        <div class="vc-voice-grid" id="vcVoiceGrid" role="group" aria-label="音色列表"></div>
        <div class="vc-voice-count" id="vcVoiceCount"></div>
      </div>
    </div>

    <div><!-- 右列：参数 + 生成 + 播放器 + 历史 -->
      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">3</span>参数调节</span>
          <button type="button" class="vc-reset" id="vcParamReset">恢复默认</button>
        </div>
        <div class="vc-param">
          <div class="vc-param-head"><label for="vcSpeed">语速</label><output id="vcSpeedOut" for="vcSpeed">1.0×</output></div>
          <input type="range" id="vcSpeed" min="0.5" max="2" step="0.05" value="1">
          <div class="vc-range-marks"><span>0.5× 慢</span><span>1.0×</span><span>2.0× 快</span></div>
        </div>
        <div class="vc-param">
          <div class="vc-param-head"><label for="vcPitch">音调</label><output id="vcPitchOut" for="vcPitch">0 Hz</output></div>
          <input type="range" id="vcPitch" min="-50" max="50" step="1" value="0">
          <div class="vc-range-marks"><span>-50 低沉</span><span>0</span><span>+50 高亢</span></div>
        </div>
        <div class="vc-param">
          <div class="vc-param-head"><label for="vcVolume">音量</label><output id="vcVolumeOut" for="vcVolume">100%</output></div>
          <input type="range" id="vcVolume" min="0" max="2" step="0.05" value="1">
          <div class="vc-range-marks"><span>0% 静音</span><span>100%</span><span>200% 增强</span></div>
        </div>
        <div class="vc-param">
          <div class="vc-param-head"><label for="vcStyle">语音风格</label></div>
          <select id="vcStyle" class="vc-style-select">
            <option value="general" selected>通用风格</option>
            <option value="assistant">智能助手</option>
            <option value="chat">聊天对话</option>
            <option value="customerservice">客服专业</option>
            <option value="newscast">新闻播报</option>
            <option value="affectionate">亲切温暖</option>
            <option value="calm">平静舒缓</option>
            <option value="cheerful">愉快欢乐</option>
            <option value="gentle">温和柔美</option>
            <option value="lyrical">抒情诗意</option>
            <option value="serious">严肃正式</option>
          </select>
          <div class="vc-style-row"><span class="vc-note" id="vcStyleHint" style="margin-top:0">风格效果因音色而异，晓晓、云希等支持最完整。</span></div>
        </div>
        <button type="button" class="vc-generate" id="vcGenerateBtn">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/></svg>
          <span id="vcGenerateLabel">开始生成语音</span>
        </button>
        <div class="vc-progress" id="vcProgress" hidden>
          <div class="vc-progress-track"><div class="vc-progress-bar" id="vcProgressBar"></div></div>
          <div class="vc-progress-text"><span id="vcProgressStage">准备中…</span><span id="vcProgressPct">0%</span></div>
        </div>
        <div class="vc-alert err" id="vcGenAlert" role="alert"></div>
      </div>

      <div class="vc-card" id="vcPlayerCard">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">4</span>试听与下载</span>
          <span class="vc-chip" id="vcPlayerMeta" hidden>MP3 · 24kHz · 48kbps</span>
        </div>
        <div class="vc-player-empty" id="vcPlayerEmpty">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 10v4M7 6v12M11 3v18M15 7v10M19 10v4M23 11v2" transform="translate(-1 0)"/></svg>
          生成后在此试听真实语音，可下载 MP3 文件
        </div>
        <div id="vcPlayerBody" hidden>
          <div class="vc-now">
            <span class="vc-cover"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>
            <div style="min-width:0">
              <div class="vc-now-title" id="vcNowTitle">—</div>
              <div class="vc-now-sub" id="vcNowSub">—</div>
            </div>
          </div>
          <div class="vc-wave" id="vcWave" role="slider" aria-label="播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"></div>
          <div class="vc-time"><span id="vcTimeCur">0:00</span><span id="vcTimeTotal">0:00</span></div>
          <div class="vc-player-controls">
            <button type="button" class="vc-play" id="vcPlayBtn" aria-label="播放">
              <svg id="vcPlayIcon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <button type="button" class="vc-mini" id="vcBackBtn" aria-label="后退 5 秒" title="后退 5 秒"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"/></svg></button>
            <button type="button" class="vc-mini" id="vcFwdBtn" aria-label="前进 5 秒" title="前进 5 秒"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13 17l5-5-5-5M6 17l5-5-5-5"/></svg></button>
            <a class="vc-download" id="vcDownloadBtn" download="voicecraft.mp3" href="#">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              下载 MP3
            </a>
          </div>
          <audio id="vcAudio" preload="metadata" style="display:none"></audio>
        </div>
      </div>

      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>生成历史 <span class="vc-chip" id="vcHistCount">0</span></span>
          <button type="button" class="vc-link-danger" id="vcHistClear">清空</button>
        </div>
        <div class="vc-history-list" id="vcHistoryList"></div>
        <div class="vc-history-empty" id="vcHistoryEmpty">暂无记录，生成的语音会出现在这里（仅保存在当前页面会话）</div>
      </div>
    </div>
  </div>
</section><!-- ===== STT 面板 ===== -->
<section id="vcPanelStt" aria-label="语音转文字" hidden>
  <div class="vc-grid">
    <div><!-- 左列：上传 + Token -->
      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">1</span>上传音频</span>
        </div>
        <button type="button" class="vc-drop" id="vcAudioDrop">
          <span class="vc-drop-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>
          <strong>拖拽音频文件到此处，或点击选择</strong>
          <span>支持 mp3 / wav / m4a / flac / aac / ogg / webm / amr / 3gp · 最大 10MB</span>
        </button>
        <input type="file" id="vcAudioFile" accept=".mp3,.wav,.m4a,.flac,.aac,.ogg,.webm,.amr,.3gp,audio/*" hidden>
        <div class="vc-file-row" id="vcAudioInfo" hidden>
          <svg class="vc-file-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          <div style="min-width:0"><div class="vc-file-name" id="vcAudioName"></div><div class="vc-file-size" id="vcAudioSize"></div></div>
          <button type="button" class="vc-file-x" id="vcAudioRemove" aria-label="移除音频文件"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
        </div>
        <div class="vc-alert err" id="vcAudioAlert" role="alert"></div>
        <div class="vc-model-note">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8z"/></svg>
          识别模型：FunAudioLLM/SenseVoiceSmall（硅基流动）· 自动选择
        </div>
      </div>

      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">2</span>Token 配置</span>
          <div class="vc-seg" role="group" aria-label="Token 来源" id="vcTokenSeg">
            <button type="button" id="vcTokenDefault" aria-pressed="true">默认 Token</button>
            <button type="button" id="vcTokenCustom" aria-pressed="false">自定义 Token</button>
          </div>
        </div>
        <div class="vc-token-row">
          <p class="vc-note" id="vcTokenHint" style="margin-top:0">使用服务内置的默认 Token，无需任何配置，开箱即用。</p>
          <div id="vcTokenCustomWrap" hidden>
            <label class="vc-param-head" for="vcTokenInput" style="margin-bottom:6px"><span style="font-size:13px;font-weight:600">硅基流动 API Token</span></label>
            <input type="password" id="vcTokenInput" class="vc-token-input" placeholder="sk-…" autocomplete="off" aria-label="硅基流动 API Token">
            <p class="vc-note">Token 仅随本次请求发送到你的 Worker，不会被页面存储。</p>
          </div>
        </div>
        <div class="vc-alert err" id="vcTokenAlert" role="alert"></div>
        <button type="button" class="vc-generate" id="vcTranscribeBtn">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M15 15l3 3 3-3"/></svg>
          <span id="vcTranscribeLabel">开始语音转录</span>
        </button>
        <div class="vc-progress" id="vcSttProgress" hidden>
          <div class="vc-progress-track"><div class="vc-progress-bar" id="vcSttProgressBar"></div></div>
          <div class="vc-progress-text"><span id="vcSttStage">准备中…</span><span id="vcSttPct">0%</span></div>
        </div>
      </div>
    </div>

    <div><!-- 右列：转录结果 -->
      <div class="vc-card">
        <div class="vc-card-head">
          <span class="vc-card-title"><span class="vc-step">3</span>转录结果</span>
          <span class="vc-chip" id="vcSttModelChip" hidden>SenseVoiceSmall</span>
        </div>
        <div class="vc-stt-empty" id="vcSttEmpty">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h7"/></svg>
          上传音频并开始转录后，识别出的文字会显示在这里，可直接编辑
        </div>
        <div id="vcSttBody" hidden>
          <textarea id="vcSttText" class="vc-result-text" aria-label="转录结果文本"></textarea>
          <div class="vc-text-meta">
            <div class="vc-meta-left">
              <span class="vc-chip"><b id="vcSttChars">0</b> 字</span>
              <span class="vc-chip">用时 <b id="vcSttTime">—</b></span>
              <span class="vc-chip">SenseVoiceSmall</span>
            </div>
          </div>
          <div class="vc-result-actions">
            <button type="button" class="vc-btn-sm" id="vcCopyBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>复制文本</button>
            <button type="button" class="vc-btn-sm" id="vcTxtDownBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>导出 TXT</button>
            <button type="button" class="vc-btn-sm primary" id="vcToTtsBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/></svg>转为语音</button>
          </div>
          <div class="vc-alert ok" id="vcSttAlert" role="status"></div>
        </div>
      </div>

      <div class="vc-card">
        <div class="vc-card-head"><span class="vc-card-title"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>使用提示</span></div>
        <ul style="list-style:none;display:flex;flex-direction:column;gap:9px;font-size:12.5px;color:var(--vc-muted)">
          <li style="display:flex;gap:8px"><span style="color:var(--vc-accent);font-weight:700">·</span>录音环境越安静，识别准确率越高；建议人声清晰、无背景音乐。</li>
          <li style="display:flex;gap:8px"><span style="color:var(--vc-accent);font-weight:700">·</span>支持中文、英文及中英混合音频，自动检测语种。</li>
          <li style="display:flex;gap:8px"><span style="color:var(--vc-accent);font-weight:700">·</span>转录完成后可一键「转为语音」，换个音色重新演绎内容。</li>
          <li style="display:flex;gap:8px"><span style="color:var(--vc-accent);font-weight:700">·</span>默认 Token 为公共额度，高频使用建议配置自己的硅基流动 Token。</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<!-- ===== 页脚 ===== -->
<footer class="vc-footer">
  <div class="vc-feats">
    <span class="vc-feat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>完全免费</span>
    <span class="vc-feat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>无需注册</span>
    <span class="vc-feat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>OpenAI API 兼容</span>
    <span class="vc-feat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 6L9 17l-5-5"/></svg>边缘计算 · 无数据存储</span>
  </div>
  <span>VoiceCraft · Cloudflare Workers + Edge TTS + SenseVoice</span>
</footer>

<div class="vc-toast" id="vcToast" role="status"></div>
</div>

<script>
(function(){
'use strict';
var root=document.getElementById('vcApp');
function $(id){return document.getElementById(id);}

/* ===== 数据：与后端一致的 21 个音色 ===== */
var VOICES=[
 {id:'zh-CN-XiaoxiaoNeural',n:'晓晓',g:'f',t:'温柔'},
 {id:'zh-CN-XiaoyiNeural',n:'晓伊',g:'f',t:'甜美'},
 {id:'zh-CN-XiaochenNeural',n:'晓辰',g:'f',t:'知性'},
 {id:'zh-CN-XiaohanNeural',n:'晓涵',g:'f',t:'优雅'},
 {id:'zh-CN-XiaomengNeural',n:'晓梦',g:'f',t:'梦幻'},
 {id:'zh-CN-XiaomoNeural',n:'晓墨',g:'f',t:'文艺'},
 {id:'zh-CN-XiaoqiuNeural',n:'晓秋',g:'f',t:'成熟'},
 {id:'zh-CN-XiaoruiNeural',n:'晓睿',g:'f',t:'智慧'},
 {id:'zh-CN-XiaoshuangNeural',n:'晓双',g:'f',t:'活泼'},
 {id:'zh-CN-XiaoxuanNeural',n:'晓萱',g:'f',t:'清新'},
 {id:'zh-CN-XiaoyanNeural',n:'晓颜',g:'f',t:'柔美'},
 {id:'zh-CN-XiaoyouNeural',n:'晓悠',g:'f',t:'悠扬'},
 {id:'zh-CN-XiaozhenNeural',n:'晓甄',g:'f',t:'端庄'},
 {id:'zh-CN-YunxiNeural',n:'云希',g:'m',t:'清朗'},
 {id:'zh-CN-YunyangNeural',n:'云扬',g:'m',t:'阳光'},
 {id:'zh-CN-YunjianNeural',n:'云健',g:'m',t:'稳重'},
 {id:'zh-CN-YunfengNeural',n:'云枫',g:'m',t:'磁性'},
 {id:'zh-CN-YunhaoNeural',n:'云皓',g:'m',t:'豪迈'},
 {id:'zh-CN-YunxiaNeural',n:'云夏',g:'m',t:'热情'},
 {id:'zh-CN-YunyeNeural',n:'云野',g:'m',t:'野性'},
 {id:'zh-CN-YunzeNeural',n:'云泽',g:'m',t:'深沉'}
];
var STYLES={general:'通用风格',assistant:'智能助手',chat:'聊天对话',customerservice:'客服专业',newscast:'新闻播报',affectionate:'亲切温暖',calm:'平静舒缓',cheerful:'愉快欢乐',gentle:'温和柔美',lyrical:'抒情诗意',serious:'严肃正式'};
var SAMPLES={
 intro:'VoiceCraft 是一款免费的在线配音工具，基于 Microsoft Edge TTS，提供二十一种自然流畅的中文音色。无论是短视频旁白、课件讲解，还是有声读物，输入文字即可一键生成高品质语音。',
 news:'各位听众大家好，欢迎收听今日资讯。人工智能语音技术正在快速发展，语音合成与识别已经广泛应用于内容创作、无障碍服务和智能客服等场景，为创作者带来更高效的工具。',
 lesson:'同学们好，今天我们来学习声音的数字化。声音是一种波，计算机通过采样和量化，把连续的声波转换成离散的数字信号。采样率越高，保留的声音细节就越丰富。'
};
var AUDIO_EXTS=['mp3','wav','m4a','flac','aac','ogg','webm','amr','3gp'];
var MAX_AUDIO=10*1024*1024;
var API_SPEECH='/v1/audio/speech';
var API_STT='/v1/audio/transcriptions';

/* ===== 单一状态模型 ===== */
var S={
 mode:'tts', inputMode:'type',
 voiceId:'zh-CN-XiaoxiaoNeural', gender:'all', query:'',
 speed:1, pitch:0, volume:1, style:'general',
 text:'', generating:false, genTimer:null, genAbort:null,
 clip:null, playing:false,
 history:[], seq:0,
 sttFile:null, tokenMode:'default', transcribing:false, sttTimer:null, sttAbort:null,
 theme:'dark'
};

/* ===== 工具函数 ===== */
function charsOf(s){return Array.from(s).length;}
function estDur(chars,speed){return chars/(4.2*speed);}
function fmtTime(sec){if(!isFinite(sec))sec=0;sec=Math.max(0,Math.round(sec));var m=Math.floor(sec/60),s=sec%60;return m+':'+(s<10?'0':'')+s;}
function fmtSize(b){if(b<1024)return b+' B';if(b<1048576)return (b/1024).toFixed(1)+' KB';return (b/1048576).toFixed(2)+' MB';}
function voiceById(id){for(var i=0;i<VOICES.length;i++)if(VOICES[i].id===id)return VOICES[i];return null;}
function showAlert(el,msg,kind){el.textContent=msg;el.className='vc-alert show '+kind;}
function hideAlert(el){el.className='vc-alert';el.textContent='';}
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function seededBars(seed){var h=hashStr(seed),arr=[];for(var i=0;i<48;i++){h=(Math.imul(h,1664525)+1013904223)>>>0;arr.push(18+(h%83));}return arr;}
function escapeHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad2(n){return n<10?'0'+n:''+n;}
function stamp(d){return ''+d.getFullYear()+pad2(d.getMonth()+1)+pad2(d.getDate())+'-'+pad2(d.getHours())+pad2(d.getMinutes())+pad2(d.getSeconds());}/* ===== 轻提示 ===== */
var toastTimer=null;
function toast(msg){var el=$('vcToast');el.textContent=msg;el.style.opacity='1';if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.style.opacity='0';},3000);}

/* ===== 偏好存储（仅非敏感偏好） ===== */
function loadPrefs(){try{return JSON.parse(localStorage.getItem('vc-prefs')||'{}');}catch(e){return {};}}
function savePrefs(){try{localStorage.setItem('vc-prefs',JSON.stringify({theme:S.theme}));}catch(e){}}

/* ===== 主题 ===== */
function applyTheme(t){
 S.theme=t;
 document.documentElement.classList.toggle('vc-light',t==='light');
 $('vcThemeIcon').innerHTML = t==='light'
  ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  : '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>';
}
$('vcThemeBtn').addEventListener('click',function(){
 applyTheme(S.theme==='dark'?'light':'dark');savePrefs();
});

/* ===== 语言选择 ===== */
$('vcLang').addEventListener('change',function(){
 if(this.value!=='zh'){
  toast('当前版本提供简体中文界面，多语言包将在后续版本上线。');
  this.value='zh';
 }
});

/* ===== 模式切换 ===== */
function setMode(m){
 S.mode=m;
 var tts=m==='tts';
 $('vcTabTts').setAttribute('aria-selected',String(tts));
 $('vcTabStt').setAttribute('aria-selected',String(!tts));
 $('vcPanelTts').hidden=!tts;
 $('vcPanelStt').hidden=tts;
}
$('vcTabTts').addEventListener('click',function(){setMode('tts');});
$('vcTabStt').addEventListener('click',function(){setMode('stt');});

/* ===== 输入方式切换 ===== */
function setInputMode(m){
 S.inputMode=m;
 var type=m==='type';
 $('vcTabType').setAttribute('aria-selected',String(type));
 $('vcTabTxt').setAttribute('aria-selected',String(!type));
 $('vcInputType').hidden=!type;
 $('vcInputTxt').hidden=type;
}
$('vcTabType').addEventListener('click',function(){setInputMode('type');});
$('vcTabTxt').addEventListener('click',function(){setInputMode('txt');});

/* ===== 文本与统计 ===== */
function updateTextMeta(){
 var c=charsOf(S.text);
 $('vcCharCount').textContent=c;
 $('vcEstDur').textContent=c?fmtTime(estDur(c,S.speed)):'0:00';
 $('vcSegCount').textContent=c?Math.ceil(c/1500):0;
}
$('vcText').addEventListener('input',function(){
 S.text=this.value;updateTextMeta();hideAlert($('vcTextAlert'));hideAlert($('vcGenAlert'));
});
var sampleBtns=root.querySelectorAll('.vc-sample');
for(var si=0;si<sampleBtns.length;si++){
 sampleBtns[si].addEventListener('click',function(){
  S.text=SAMPLES[this.getAttribute('data-sample')]||'';
  $('vcText').value=S.text;updateTextMeta();hideAlert($('vcTextAlert'));hideAlert($('vcGenAlert'));
  setInputMode('type');
 });
}
$('vcClearTextBtn').addEventListener('click',function(){
 S.text='';$('vcText').value='';updateTextMeta();hideAlert($('vcTextAlert'));$('vcText').focus();
});
$('vcPasteBtn').addEventListener('click',function(){
 if(navigator.clipboard&&navigator.clipboard.readText){
  navigator.clipboard.readText().then(function(t){
   if(t){S.text=t;$('vcText').value=t;updateTextMeta();toast('已粘贴剪贴板内容');}
   else toast('剪贴板为空');
  }).catch(function(){toast('浏览器未授权读取剪贴板，请在文本框中直接粘贴（Ctrl+V）');$('vcText').focus();});
 }else{toast('请在文本框中直接粘贴（Ctrl+V）');$('vcText').focus();}
});

/* ===== TXT 上传（与后端一致：500KB / 10000 字） ===== */
function loadTxtFile(file){
 if(!file)return;
 hideAlert($('vcTextAlert'));
 if(!/\.txt$/i.test(file.name)&&file.type!=='text/plain'){
  showAlert($('vcTextAlert'),'仅支持 .txt 文本文件，当前文件：'+file.name,'err');return;
 }
 if(file.size>500*1024){
  showAlert($('vcTextAlert'),'TXT 文件 '+fmtSize(file.size)+' 超过 500KB 上限（与后端一致），请精简后重试。','err');return;
 }
 var reader=new FileReader();
 reader.onload=function(){
  var t=String(reader.result||'');
  if(charsOf(t)>10000){
   showAlert($('vcTextAlert'),'文本 '+charsOf(t)+' 字超过 10000 字上限（与后端一致），请分次生成。','err');return;
  }
  S.text=t;
  $('vcText').value=t;updateTextMeta();
  $('vcTxtName').textContent=file.name;
  $('vcTxtSize').textContent=fmtSize(file.size)+' · '+charsOf(t)+' 字';
  $('vcTxtInfo').hidden=false;
  showAlert($('vcTextAlert'),'文本已载入，可切回「手动输入」继续编辑。','ok');
 };
 reader.onerror=function(){showAlert($('vcTextAlert'),'文件读取失败，请重试。','err');};
 reader.readAsText(file,'UTF-8');
}
$('vcTxtDrop').addEventListener('click',function(){$('vcTxtFile').click();});
$('vcTxtFile').addEventListener('change',function(){loadTxtFile(this.files[0]);this.value='';});
$('vcTxtRemove').addEventListener('click',function(){
 $('vcTxtInfo').hidden=true;S.text='';$('vcText').value='';updateTextMeta();hideAlert($('vcTextAlert'));
});
['dragover','dragenter'].forEach(function(ev){
 $('vcTxtDrop').addEventListener(ev,function(e){e.preventDefault();this.classList.add('drag');});
});
['dragleave','drop'].forEach(function(ev){
 $('vcTxtDrop').addEventListener(ev,function(e){e.preventDefault();this.classList.remove('drag');});
});
$('vcTxtDrop').addEventListener('drop',function(e){
 if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])loadTxtFile(e.dataTransfer.files[0]);
});

/* ===== 音色列表 ===== */
function filteredVoices(){
 var q=S.query.trim().toLowerCase();
 return VOICES.filter(function(v){
  if(S.gender!=='all'&&v.g!==S.gender)return false;
  if(!q)return true;
  var gl=v.g==='f'?'女声':'男声';
  return v.n.toLowerCase().indexOf(q)>=0||v.t.toLowerCase().indexOf(q)>=0||v.id.toLowerCase().indexOf(q)>=0||gl.indexOf(q)>=0;
 });
}
function renderVoices(){
 var grid=$('vcVoiceGrid');grid.innerHTML='';
 var list=filteredVoices();
 if(!list.length){
  var em=document.createElement('div');em.className='vc-empty';
  em.innerHTML='没有匹配的音色。<button type="button" id="vcFilterClear">清除筛选</button>';
  grid.appendChild(em);
  $('vcFilterClear').addEventListener('click',function(){
   S.query='';S.gender='all';$('vcVoiceSearch').value='';
   var fb=$('vcGenderFilter').querySelectorAll('button');
   for(var i=0;i<fb.length;i++)fb[i].setAttribute('aria-pressed',String(fb[i].getAttribute('data-gender')==='all'));
   renderVoices();$('vcVoiceSearch').focus();
  });
 }else{
  list.forEach(function(v){
   var b=document.createElement('button');
   b.type='button';b.className='vc-voice';b.setAttribute('data-vid',v.id);
   b.setAttribute('aria-pressed',String(v.id===S.voiceId));
   b.innerHTML='<span class="vc-avatar '+v.g+'">'+v.n.charAt(0)+'</span><span><span class="vc-vname">'+v.n+'</span><br><span class="vc-vdesc">'+(v.g==='f'?'女声':'男声')+' · '+v.t+'</span></span>';
   b.addEventListener('click',function(){selectVoice(v.id);});
   grid.appendChild(b);
  });
 }
 $('vcVoiceCount').textContent='显示 '+list.length+' / '+VOICES.length+' 个音色';
}
function selectVoice(id){
 S.voiceId=id;
 var btns=$('vcVoiceGrid').querySelectorAll('.vc-voice');
 for(var i=0;i<btns.length;i++)btns[i].setAttribute('aria-pressed',String(btns[i].getAttribute('data-vid')===id));
 var v=voiceById(id);
 $('vcVoiceSelChip').innerHTML=v?('<b>'+v.n+'</b> · '+v.t):'未选择';
}
$('vcVoiceSearch').addEventListener('input',function(){S.query=this.value;renderVoices();});
var genderBtns=$('vcGenderFilter').querySelectorAll('button');
for(var gi=0;gi<genderBtns.length;gi++){
 genderBtns[gi].addEventListener('click',function(){
  S.gender=this.getAttribute('data-gender');
  for(var i=0;i<genderBtns.length;i++)genderBtns[i].setAttribute('aria-pressed',String(genderBtns[i]===this));
  renderVoices();
 });
}

/* ===== 参数（音量 UI 为绝对百分比 0-200%，发送时转为偏移倍数 volume-1，匹配后端 ×100 的 SSML 偏移语义） ===== */
function fmtSpeed(v){return parseFloat(v.toFixed(2))+'×';}
function updateParamOuts(){
 $('vcSpeedOut').textContent=fmtSpeed(S.speed);
 $('vcPitchOut').textContent=(S.pitch>0?'+':'')+S.pitch+' Hz';
 $('vcVolumeOut').textContent=Math.round(S.volume*100)+'%';
}
$('vcSpeed').addEventListener('input',function(){S.speed=parseFloat(this.value);updateParamOuts();updateTextMeta();});
$('vcPitch').addEventListener('input',function(){S.pitch=parseInt(this.value,10);updateParamOuts();});
$('vcVolume').addEventListener('input',function(){S.volume=parseFloat(this.value);updateParamOuts();});
$('vcStyle').addEventListener('change',function(){S.style=this.value;});
$('vcParamReset').addEventListener('click',function(){
 S.speed=1;S.pitch=0;S.volume=1;S.style='general';
 $('vcSpeed').value='1';$('vcPitch').value='0';$('vcVolume').value='1';$('vcStyle').value='general';
 updateParamOuts();updateTextMeta();toast('参数已恢复默认');
});/* ===== 生成语音：真实调用 Worker /v1/audio/speech ===== */
function setGenUI(busy){
 S.generating=busy;
 var btn=$('vcGenerateBtn');btn.disabled=busy;
 $('vcGenerateLabel').textContent=busy?'正在合成…':'开始生成语音';
 $('vcProgress').hidden=!busy;
 var ic=btn.querySelector('svg');if(ic)ic.style.display=busy?'none':'';
 var sp=btn.querySelector('.vc-spinner');
 if(busy&&!sp){sp=document.createElement('span');sp.className='vc-spinner';btn.insertBefore(sp,btn.firstChild);}
 if(!busy&&sp)sp.remove();
}
function startGenProgress(segs){
 var pct=0;
 $('vcProgressBar').style.width='0%';$('vcProgressPct').textContent='0%';
 $('vcProgressStage').textContent='连接 Edge TTS 服务…';
 S.genTimer=setInterval(function(){
  pct+=1.5+Math.random()*2.5;if(pct>92)pct=92;
  $('vcProgressBar').style.width=pct+'%';
  $('vcProgressPct').textContent=Math.round(pct)+'%';
  $('vcProgressStage').textContent=pct<20?'连接 Edge TTS 服务…':(segs>1?('分段合成中（约 '+segs+' 段，长文本需稍候）…'):'云端合成中…');
 },220);
}
function finishGenProgress(){
 if(S.genTimer){clearInterval(S.genTimer);S.genTimer=null;}
 $('vcProgressBar').style.width='100%';$('vcProgressPct').textContent='100%';
 $('vcProgressStage').textContent='合成完成';
}
$('vcGenerateBtn').addEventListener('click',function(){
 if(S.generating)return;
 hideAlert($('vcTextAlert'));hideAlert($('vcGenAlert'));
 var text=S.text.trim();
 if(!text){showAlert($('vcTextAlert'),'请先输入要转换的文字，或点击上方示例文案快速体验。','err');$('vcText').focus();return;}
 var c=charsOf(text);
 if(c>60000){showAlert($('vcTextAlert'),'文本 '+c+' 字过长：后端最多支持 40 个分段（约 6 万字），请分次生成。','err');return;}
 var v=voiceById(S.voiceId);
 var segs=Math.ceil(c/1500);
 stopPlayback();
 setGenUI(true);startGenProgress(segs);
 S.genAbort=new AbortController();
 var t0=Date.now();
 fetch(API_SPEECH,{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  signal:S.genAbort.signal,
  body:JSON.stringify({input:text,voice:v.id,speed:S.speed,pitch:String(S.pitch),volume:String(Math.round((S.volume-1)*100)/100),style:S.style})
 }).then(function(res){
  var ct=res.headers.get('content-type')||'';
  if(!res.ok||ct.indexOf('application/json')>=0){
   return res.json().catch(function(){return null;}).then(function(j){
    var msg=(j&&j.error&&j.error.message)||('合成服务返回异常（HTTP '+res.status+'）');
    throw new Error(msg);
   });
  }
  return res.blob();
 }).then(function(blob){
  if(!blob||blob.size===0)throw new Error('合成结果为空，请重试');
  finishGenProgress();setGenUI(false);
  var url=URL.createObjectURL(blob);
  S.seq+=1;
  var clip={
   id:'g'+S.seq+'-'+Date.now(),
   title:text.length>26?text.slice(0,26)+'…':text,
   text:text, voiceId:v.id, voiceName:v.n, gender:v.g, trait:v.t,
   speed:S.speed, pitch:S.pitch, volume:S.volume, style:S.style,
   chars:c, url:url, size:blob.size, dur:estDur(c,S.speed),
   bars:seededBars(v.id+'|'+text+'|'+S.speed+'|'+S.pitch),
   elapsed:((Date.now()-t0)/1000).toFixed(1),
   ts:new Date()
  };
  S.history.unshift(clip);
  if(S.history.length>30){var old=S.history.pop();if(old.url)URL.revokeObjectURL(old.url);}
  loadClip(clip,true);
  renderHistory();
  toast('合成完成：'+v.n+' · '+fmtSize(blob.size)+' · 用时 '+clip.elapsed+'s');
 }).catch(function(err){
  if(S.genTimer){clearInterval(S.genTimer);S.genTimer=null;}
  setGenUI(false);
  if(err&&err.name==='AbortError'){toast('已取消本次合成');return;}
  showAlert($('vcGenAlert'),'语音合成失败：'+(err&&err.message?err.message:'网络错误，请检查 Worker 服务是否可用'),'err');
 });
});

/* ===== 播放器：真实音频 ===== */
var audio=$('vcAudio');
function renderWave(){
 var w=$('vcWave');w.innerHTML='';
 if(!S.clip)return;
 var bars=S.clip.bars;
 for(var i=0;i<bars.length;i++){
  var b=document.createElement('i');
  b.style.height=bars[i]+'%';
  w.appendChild(b);
 }
 paintWave();
}
function clipDur(){
 if(S.clip&&isFinite(audio.duration)&&audio.duration>0)return audio.duration;
 return S.clip?S.clip.dur:0;
}
function paintWave(){
 if(!S.clip)return;
 var w=$('vcWave'),bars=w.children;
 var dur=clipDur();
 var frac=dur>0?audio.currentTime/dur:0;
 var lit=Math.floor(frac*bars.length);
 for(var i=0;i<bars.length;i++)bars[i].className=i<lit?'on':'';
 w.classList.toggle('playing',S.playing);
 w.setAttribute('aria-valuenow',String(Math.round(frac*100)));
 $('vcTimeCur').textContent=fmtTime(audio.currentTime);
 $('vcTimeTotal').textContent=fmtTime(dur);
}
function setPlayIcon(){
 $('vcPlayIcon').innerHTML=S.playing?'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>':'<path d="M8 5v14l11-7z"/>';
 $('vcPlayBtn').setAttribute('aria-label',S.playing?'暂停':'播放');
}
function loadClip(clip,autoplay){
 stopPlayback();
 S.clip=clip;
 $('vcPlayerEmpty').hidden=true;
 $('vcPlayerBody').hidden=false;
 $('vcPlayerMeta').hidden=false;
 $('vcNowTitle').textContent=clip.title;
 $('vcNowSub').textContent=clip.voiceName+'（'+(clip.gender==='f'?'女声':'男声')+'·'+clip.trait+'） · '+fmtSpeed(clip.speed)+' · '+(clip.pitch>0?'+':'')+clip.pitch+'Hz · 音量'+Math.round(clip.volume*100)+'% · '+STYLES[clip.style]+' · '+clip.chars+' 字';
 var dl=$('vcDownloadBtn');
 dl.href=clip.url;
 dl.setAttribute('download','voicecraft-'+clip.voiceName+'-'+stamp(clip.ts)+'.mp3');
 audio.src=clip.url;
 audio.currentTime=0;
 renderWave();
 if(autoplay){
  audio.play().then(function(){S.playing=true;setPlayIcon();paintWave();})
  .catch(function(){S.playing=false;setPlayIcon();paintWave();toast('浏览器拦截了自动播放，请点击播放按钮试听');});
 }else{paintWave();}
}
function stopPlayback(){
 if(!audio.paused)audio.pause();
 S.playing=false;setPlayIcon();paintWave();
}
audio.addEventListener('loadedmetadata',function(){paintWave();});
audio.addEventListener('timeupdate',function(){paintWave();});
audio.addEventListener('play',function(){S.playing=true;setPlayIcon();paintWave();});
audio.addEventListener('pause',function(){S.playing=false;setPlayIcon();paintWave();});
audio.addEventListener('ended',function(){S.playing=false;setPlayIcon();paintWave();});
audio.addEventListener('error',function(){
 if(S.clip&&audio.src){showAlert($('vcGenAlert'),'音频加载失败，请重新生成。','err');}
});
$('vcPlayBtn').addEventListener('click',function(){
 if(!S.clip)return;
 if(audio.paused){
  if(audio.ended)audio.currentTime=0;
  audio.play().catch(function(){toast('播放失败，请重新生成后再试');});
 }else audio.pause();
});
$('vcBackBtn').addEventListener('click',function(){if(S.clip){audio.currentTime=Math.max(0,audio.currentTime-5);paintWave();}});
$('vcFwdBtn').addEventListener('click',function(){if(S.clip){audio.currentTime=Math.min(clipDur(),audio.currentTime+5);paintWave();}});
function seekFromEvent(e){
 if(!S.clip)return;
 var r=$('vcWave').getBoundingClientRect();
 var frac=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
 var dur=clipDur();
 if(isFinite(dur)&&dur>0){audio.currentTime=frac*dur;paintWave();}
}
$('vcWave').addEventListener('pointerdown',function(e){
 seekFromEvent(e);
 var w=this;
 try{w.setPointerCapture(e.pointerId);}catch(err){}
 function mv(ev){seekFromEvent(ev);}
 function up(){w.removeEventListener('pointermove',mv);w.removeEventListener('pointerup',up);w.removeEventListener('pointercancel',up);}
 w.addEventListener('pointermove',mv);w.addEventListener('pointerup',up);w.addEventListener('pointercancel',up);
});
$('vcWave').addEventListener('keydown',function(e){
 if(!S.clip)return;
 var dur=clipDur();
 if(e.key==='ArrowRight'){audio.currentTime=Math.min(dur,audio.currentTime+2);paintWave();e.preventDefault();}
 if(e.key==='ArrowLeft'){audio.currentTime=Math.max(0,audio.currentTime-2);paintWave();e.preventDefault();}
 if(e.key==='Home'){audio.currentTime=0;paintWave();e.preventDefault();}
 if(e.key==='End'){audio.currentTime=dur;paintWave();e.preventDefault();}
});
$('vcDownloadBtn').addEventListener('click',function(){
 if(!S.clip)return;
 toast('开始下载 MP3：'+$('vcDownloadBtn').getAttribute('download'));
});

/* ===== 历史记录 ===== */
function renderHistory(){
 var list=$('vcHistoryList');list.innerHTML='';
 $('vcHistCount').textContent=S.history.length;
 $('vcHistoryEmpty').hidden=S.history.length>0;
 $('vcHistClear').style.visibility=S.history.length?'visible':'hidden';
 S.history.forEach(function(h){
  var row=document.createElement('div');row.className='vc-hwrap';
  var b=document.createElement('button');
  b.type='button';b.className='vc-hitem'+(S.clip&&S.clip.id===h.id?' active':'');
  b.setAttribute('data-hid',h.id);
  b.innerHTML='<span class="vc-avatar '+h.gender+'">'+h.voiceName.charAt(0)+'</span><span class="vc-h-text"><span class="vc-h-title">'+escapeHtml(h.title)+'</span><br><span class="vc-h-meta">'+h.voiceName+' · '+fmtSpeed(h.speed)+' · '+h.chars+' 字 · '+fmtSize(h.size)+'</span></span><span class="vc-h-dur">'+fmtTime(h.dur)+'</span>';
  b.addEventListener('click',function(){loadClip(h,false);renderHistory();});
  var del=document.createElement('button');
  del.type='button';del.className='vc-h-del';del.setAttribute('aria-label','删除该记录');
  del.innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
  del.addEventListener('click',function(){
   var wasCurrent=S.clip&&S.clip.id===h.id;
   S.history=S.history.filter(function(x){return x.id!==h.id;});
   if(h.url)URL.revokeObjectURL(h.url);
   if(wasCurrent){stopPlayback();S.clip=null;audio.removeAttribute('src');audio.load();$('vcPlayerBody').hidden=true;$('vcPlayerEmpty').hidden=false;$('vcPlayerMeta').hidden=true;}
   renderHistory();
   toast('已删除该记录');
  });
  row.appendChild(b);row.appendChild(del);
  list.appendChild(row);
 });
}
$('vcHistClear').addEventListener('click',function(){
 if(!S.history.length)return;
 stopPlayback();
 S.history.forEach(function(h){if(h.url)URL.revokeObjectURL(h.url);});
 S.history=[];S.clip=null;
 audio.removeAttribute('src');audio.load();
 $('vcPlayerBody').hidden=true;$('vcPlayerEmpty').hidden=false;$('vcPlayerMeta').hidden=true;
 renderHistory();toast('历史已清空');
});/* ===== STT：音频上传（与后端一致：9 格式 / 10MB） ===== */
function loadAudioFile(file){
 if(!file)return;
 hideAlert($('vcAudioAlert'));
 var ext=(file.name.split('.').pop()||'').toLowerCase();
 if(AUDIO_EXTS.indexOf(ext)<0){
  showAlert($('vcAudioAlert'),'不支持的格式「.'+ext+'」。支持：'+AUDIO_EXTS.join(' / '),'err');return;
 }
 if(file.size>MAX_AUDIO){
  showAlert($('vcAudioAlert'),'文件 '+fmtSize(file.size)+' 超过 10MB 上限，请压缩或截取后重试。','err');return;
 }
 if(file.size===0){
  showAlert($('vcAudioAlert'),'文件为空，请重新选择。','err');return;
 }
 S.sttFile=file;
 $('vcAudioName').textContent=file.name;
 $('vcAudioSize').textContent=fmtSize(file.size)+' · '+ext.toUpperCase();
 $('vcAudioInfo').hidden=false;
}
$('vcAudioDrop').addEventListener('click',function(){$('vcAudioFile').click();});
$('vcAudioFile').addEventListener('change',function(){loadAudioFile(this.files[0]);this.value='';});
$('vcAudioRemove').addEventListener('click',function(){
 S.sttFile=null;$('vcAudioInfo').hidden=true;hideAlert($('vcAudioAlert'));
});
['dragover','dragenter'].forEach(function(ev){
 $('vcAudioDrop').addEventListener(ev,function(e){e.preventDefault();this.classList.add('drag');});
});
['dragleave','drop'].forEach(function(ev){
 $('vcAudioDrop').addEventListener(ev,function(e){e.preventDefault();this.classList.remove('drag');});
});
$('vcAudioDrop').addEventListener('drop',function(e){
 if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])loadAudioFile(e.dataTransfer.files[0]);
});

/* ===== STT：Token ===== */
function setTokenMode(m){
 S.tokenMode=m;
 $('vcTokenDefault').setAttribute('aria-pressed',String(m==='default'));
 $('vcTokenCustom').setAttribute('aria-pressed',String(m==='custom'));
 $('vcTokenCustomWrap').hidden=m!=='custom';
 $('vcTokenHint').textContent=m==='default'
  ?'使用服务内置的默认 Token，无需任何配置，开箱即用。'
  :'填入你自己的硅基流动 API Token，适合高频或大批量转录。';
 hideAlert($('vcTokenAlert'));
}
$('vcTokenDefault').addEventListener('click',function(){setTokenMode('default');});
$('vcTokenCustom').addEventListener('click',function(){setTokenMode('custom');$('vcTokenInput').focus();});

/* ===== STT：真实调用 Worker /v1/audio/transcriptions ===== */
function setSttUI(busy){
 S.transcribing=busy;
 var btn=$('vcTranscribeBtn');btn.disabled=busy;
 $('vcTranscribeLabel').textContent=busy?'正在转录…':'开始语音转录';
 $('vcSttProgress').hidden=!busy;
 var ic=btn.querySelector('svg');if(ic)ic.style.display=busy?'none':'';
 var sp=btn.querySelector('.vc-spinner');
 if(busy&&!sp){sp=document.createElement('span');sp.className='vc-spinner';btn.insertBefore(sp,btn.firstChild);}
 if(!busy&&sp)sp.remove();
}
function startSttProgress(){
 var pct=0;
 $('vcSttProgressBar').style.width='0%';$('vcSttPct').textContent='0%';
 $('vcSttStage').textContent='上传音频到边缘节点…';
 S.sttTimer=setInterval(function(){
  pct+=1.5+Math.random()*2.5;if(pct>92)pct=92;
  $('vcSttProgressBar').style.width=pct+'%';
  $('vcSttPct').textContent=Math.round(pct)+'%';
  $('vcSttStage').textContent=pct<25?'上传音频到边缘节点…':'SenseVoice 识别中…';
 },220);
}
function updateSttMeta(){
 $('vcSttChars').textContent=charsOf($('vcSttText').value);
}
$('vcSttText').addEventListener('input',updateSttMeta);
$('vcTranscribeBtn').addEventListener('click',function(){
 if(S.transcribing)return;
 hideAlert($('vcAudioAlert'));hideAlert($('vcTokenAlert'));hideAlert($('vcSttAlert'));
 if(!S.sttFile){showAlert($('vcAudioAlert'),'请先上传音频文件（支持拖拽），再开始转录。','err');return;}
 var customTok='';
 if(S.tokenMode==='custom'){
  customTok=$('vcTokenInput').value.trim();
  if(!customTok){showAlert($('vcTokenAlert'),'请输入自定义 Token，或切换回「默认 Token」。','err');$('vcTokenInput').focus();return;}
 }
 setSttUI(true);startSttProgress();
 S.sttAbort=new AbortController();
 var t0=Date.now();
 var fd=new FormData();
 fd.append('file',S.sttFile,S.sttFile.name);
 if(customTok)fd.append('token',customTok);
 fetch(API_STT,{method:'POST',body:fd,signal:S.sttAbort.signal}).then(function(res){
  return res.json().catch(function(){return null;}).then(function(j){
   if(!res.ok||(j&&j.error)){
    var msg=(j&&j.error&&j.error.message)||('转录服务返回异常（HTTP '+res.status+'）');
    throw new Error(msg);
   }
   if(!j||typeof j.text!=='string')throw new Error('转录结果格式异常，请重试');
   return j;
  });
 }).then(function(j){
  if(S.sttTimer){clearInterval(S.sttTimer);S.sttTimer=null;}
  $('vcSttProgressBar').style.width='100%';$('vcSttPct').textContent='100%';
  $('vcSttStage').textContent='转录完成';
  setSttUI(false);
  $('vcSttText').value=j.text;
  $('vcSttTime').textContent=((Date.now()-t0)/1000).toFixed(1)+'s';
  updateSttMeta();
  $('vcSttEmpty').hidden=true;
  $('vcSttBody').hidden=false;
  $('vcSttModelChip').hidden=false;
  showAlert($('vcSttAlert'),'转录完成，可直接编辑、复制或转为语音。','ok');
 }).catch(function(err){
  if(S.sttTimer){clearInterval(S.sttTimer);S.sttTimer=null;}
  setSttUI(false);
  if(err&&err.name==='AbortError'){toast('已取消本次转录');return;}
  showAlert($('vcAudioAlert'),'语音转录失败：'+(err&&err.message?err.message:'网络错误，请检查 Worker 服务是否可用'),'err');
 });
});

/* ===== STT：结果操作 ===== */
$('vcCopyBtn').addEventListener('click',function(){
 var t=$('vcSttText').value;
 if(!t){toast('暂无可复制的文本');return;}
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(t).then(function(){toast('已复制 '+charsOf(t)+' 字到剪贴板');})
  .catch(function(){$('vcSttText').select();toast('浏览器未授权自动复制，已选中文本，请按 Ctrl+C');});
 }else{$('vcSttText').select();toast('已选中文本，请按 Ctrl+C 复制');}
});
$('vcTxtDownBtn').addEventListener('click',function(){
 var t=$('vcSttText').value;
 if(!t){toast('暂无可导出的文本');return;}
 var blob=new Blob(['\ufeff'+t],{type:'text/plain;charset=utf-8'});
 var url=URL.createObjectURL(blob);
 var a=document.createElement('a');
 a.href=url;a.download='transcription-'+stamp(new Date())+'.txt';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(function(){URL.revokeObjectURL(url);},4000);
 toast('已导出 TXT 文本文件');
});
$('vcToTtsBtn').addEventListener('click',function(){
 var t=$('vcSttText').value.trim();
 if(!t){toast('转录结果为空，无法转为语音');return;}
 S.text=t;$('vcText').value=t;updateTextMeta();
 setInputMode('type');setMode('tts');hideAlert($('vcTextAlert'));hideAlert($('vcGenAlert'));
 toast('已带入文字转语音，选择音色后即可生成');
 $('vcText').focus();
});

/* ===== 初始化（唯一路径） ===== */
(function init(){
 var prefs=loadPrefs();
 applyTheme(prefs.theme==='light'?'light':'dark');
 setMode('tts');setInputMode('type');setTokenMode('default');
 renderVoices();selectVoice(S.voiceId);
 updateParamOuts();updateTextMeta();renderHistory();setPlayIcon();
})();
})();
</script>
</body>
</html>
`;

export default {
    async fetch(request, env, ctx) {
        return handleRequest(request);
    }
};

async function handleRequest(request) {
    if (request.method === "OPTIONS") {
        return handleOptions(request);
    }




    const requestUrl = new URL(request.url);
    const path = requestUrl.pathname;

    // 返回前端页面
    if (path === "/" || path === "/index.html") {
        return new Response(HTML_PAGE, {
            headers: {
                "Content-Type": "text/html; charset=utf-8",
                ...makeCORSHeaders()
            }
        });
    }

    if (path === "/v1/audio/transcriptions") {
        try {
            return await handleAudioTranscription(request);
        } catch (error) {
            console.error("Audio transcription error:", error);
            return new Response(JSON.stringify({
                error: {
                    message: error.message,
                    type: "api_error",
                    param: null,
                    code: "transcription_error"
                }
            }), {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }
    }

    if (path === "/v1/audio/speech") {
        try {
            const contentType = request.headers.get("content-type") || "";
            
            // 处理文件上传
            if (contentType.includes("multipart/form-data")) {
                return await handleFileUpload(request);
            }
            
            // 处理JSON请求（原有功能）
            const requestBody = await request.json();
            const {
                input,
                voice = "zh-CN-XiaoxiaoNeural",
                speed = '1.0',
                volume = '0',
                pitch = '0',
                style = "general"
            } = requestBody;

            let rate = parseInt(String((parseFloat(speed) - 1.0) * 100));
            let numVolume = parseInt(String(parseFloat(volume) * 100));
            let numPitch = parseInt(pitch);
            const response = await getVoice(
                input,
                voice,
                rate >= 0 ? `+${rate}%` : `${rate}%`,
                numPitch >= 0 ? `+${numPitch}Hz` : `${numPitch}Hz`,
                numVolume >= 0 ? `+${numVolume}%` : `${numVolume}%`,
                style,
                "audio-24khz-48kbitrate-mono-mp3"
            );

            return response;

        } catch (error) {
            console.error("Error:", error);
            return new Response(JSON.stringify({
                error: {
                    message: error.message,
                    type: "api_error",
                    param: null,
                    code: "edge_tts_error"
                }
            }), {
                status: 500,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }
    }

    // 默认返回 404
    return new Response("Not Found", { status: 404 });
}

async function handleOptions(request) {
    return new Response(null, {
        status: 204,
        headers: {
            ...makeCORSHeaders(),
            "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
            "Access-Control-Allow-Headers": request.headers.get("Access-Control-Request-Headers") || "Authorization"
        }
    });
}

// 添加延迟函数
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 优化文本分块函数
function optimizedTextSplit(text, maxChunkSize = 1500) {
    const chunks = [];
    const sentences = text.split(/[。！？\n]/);
    let currentChunk = '';
    
    for (const sentence of sentences) {
        const trimmedSentence = sentence.trim();
        if (!trimmedSentence) continue;
        
        // 如果单个句子就超过最大长度，按字符分割
        if (trimmedSentence.length > maxChunkSize) {
            if (currentChunk) {
                chunks.push(currentChunk.trim());
                currentChunk = '';
            }
            
            // 按字符分割长句子
            for (let i = 0; i < trimmedSentence.length; i += maxChunkSize) {
                chunks.push(trimmedSentence.slice(i, i + maxChunkSize));
            }
        } else if ((currentChunk + trimmedSentence).length > maxChunkSize) {
            // 当前块加上新句子会超过限制，先保存当前块
            if (currentChunk) {
                chunks.push(currentChunk.trim());
            }
            currentChunk = trimmedSentence;
        } else {
            // 添加到当前块
            currentChunk += (currentChunk ? '。' : '') + trimmedSentence;
        }
    }
    
    // 添加最后一个块
    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }
    
    return chunks.filter(chunk => chunk.length > 0);
}

// 批量处理音频块
async function processBatchedAudioChunks(chunks, voiceName, rate, pitch, volume, style, outputFormat, batchSize = 3, delayMs = 1000) {
    const audioChunks = [];
    
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const batchPromises = batch.map(async (chunk, index) => {
            try {
                // 为每个请求添加小延迟，避免同时发送
                if (index > 0) {
                    await delay(index * 200);
                }
                return await getAudioChunk(chunk, voiceName, rate, pitch, volume, style, outputFormat);
            } catch (error) {
                console.error(`处理音频块失败 (批次 ${Math.floor(i/batchSize) + 1}, 块 ${index + 1}):`, error);
                throw error;
            }
        });
        
        try {
            const batchResults = await Promise.all(batchPromises);
            audioChunks.push(...batchResults);
            
            // 批次间延迟
            if (i + batchSize < chunks.length) {
                await delay(delayMs);
            }
        } catch (error) {
            console.error(`批次处理失败:`, error);
            throw error;
        }
    }
    
    return audioChunks;
}

async function getVoice(text, voiceName = "zh-CN-XiaoxiaoNeural", rate = '+0%', pitch = '+0Hz', volume = '+0%', style = "general", outputFormat = "audio-24khz-48kbitrate-mono-mp3") {
    try {
        // 文本预处理
        const cleanText = text.trim();
        if (!cleanText) {
            throw new Error("文本内容为空");
        }
        
        // 如果文本很短，直接处理
        if (cleanText.length <= 1500) {
            const audioBlob = await getAudioChunk(cleanText, voiceName, rate, pitch, volume, style, outputFormat);
            return new Response(audioBlob, {
                headers: {
                    "Content-Type": "audio/mpeg",
                    ...makeCORSHeaders()
                }
            });
        }

        // 优化的文本分块
        const chunks = optimizedTextSplit(cleanText, 1500);
        
        // 检查分块数量，防止超过CloudFlare限制
        if (chunks.length > 40) {
            throw new Error(`文本过长，分块数量(${chunks.length})超过限制。请缩短文本或分批处理。`);
        }
        
        console.log(`文本已分为 ${chunks.length} 个块进行处理`);

        // 批量处理音频块，控制并发数量和频率
        const audioChunks = await processBatchedAudioChunks(
            chunks, 
            voiceName, 
            rate, 
            pitch, 
            volume, 
            style, 
            outputFormat,
            3,  // 每批处理3个
            800 // 批次间延迟800ms
        );

        // 将音频片段拼接起来
        const concatenatedAudio = new Blob(audioChunks, { type: 'audio/mpeg' });
        return new Response(concatenatedAudio, {
            headers: {
                "Content-Type": "audio/mpeg",
                ...makeCORSHeaders()
            }
        });

    } catch (error) {
        console.error("语音合成失败:", error);
        return new Response(JSON.stringify({
            error: {
                message: error.message || String(error),
                type: "api_error",
                param: `${voiceName}, ${rate}, ${pitch}, ${volume}, ${style}, ${outputFormat}`,
                code: "edge_tts_error"
            }
        }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                ...makeCORSHeaders()
            }
        });
    }
}



//获取单个音频数据（增强错误处理和重试机制）
async function getAudioChunk(text, voiceName, rate, pitch, volume, style, outputFormat = 'audio-24khz-48kbitrate-mono-mp3', maxRetries = 3) {
    const retryDelay = 500; // 重试延迟500ms
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const endpoint = await getEndpoint();
            const url = `https://${endpoint.r}.tts.speech.microsoft.com/cognitiveservices/v1`;
            
            // 处理文本中的延迟标记
            let m = text.match(/\[(\d+)\]\s*?$/);
            let slien = 0;
            if (m && m.length == 2) {
                slien = parseInt(m[1]);
                text = text.replace(m[0], '');
            }
            
            // 验证文本长度
            if (!text.trim()) {
                throw new Error("文本块为空");
            }
            
            if (text.length > 2000) {
                throw new Error(`文本块过长: ${text.length} 字符，最大支持2000字符`);
            }
            
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": endpoint.t,
                    "Content-Type": "application/ssml+xml",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 Edg/127.0.0.0",
                    "X-Microsoft-OutputFormat": outputFormat
                },
                body: getSsml(text, voiceName, rate, pitch, volume, style, slien)
            });

            if (!response.ok) {
                const errorText = await response.text();
                
                // 根据错误类型决定是否重试
                if (response.status === 429) {
                    // 频率限制，需要重试
                    if (attempt < maxRetries) {
                        console.log(`频率限制，第${attempt + 1}次重试，等待${retryDelay * (attempt + 1)}ms`);
                        await delay(retryDelay * (attempt + 1));
                        continue;
                    }
                    throw new Error(`请求频率过高，已重试${maxRetries}次仍失败`);
                } else if (response.status >= 500) {
                    // 服务器错误，可以重试
                    if (attempt < maxRetries) {
                        console.log(`服务器错误，第${attempt + 1}次重试，等待${retryDelay * (attempt + 1)}ms`);
                        await delay(retryDelay * (attempt + 1));
                        continue;
                    }
                    throw new Error(`Edge TTS服务器错误: ${response.status} ${errorText}`);
                } else {
                    // 客户端错误，不重试
                    throw new Error(`Edge TTS API错误: ${response.status} ${errorText}`);
                }
            }

            return await response.blob();
            
        } catch (error) {
            if (attempt === maxRetries) {
                // 最后一次重试失败
                throw new Error(`音频生成失败（已重试${maxRetries}次）: ${error.message}`);
            }
            
            // 如果是网络错误或其他可重试错误
            if (error.message.includes('fetch') || error.message.includes('network')) {
                console.log(`网络错误，第${attempt + 1}次重试，等待${retryDelay * (attempt + 1)}ms`);
                await delay(retryDelay * (attempt + 1));
                continue;
            }
            
            // 其他错误直接抛出
            throw error;
        }
    }
}

// XML文本转义函数
function escapeXmlText(text) {
    return text
        .replace(/&/g, '&amp;')   // 必须首先处理 &
        .replace(/</g, '&lt;')    // 处理 <
        .replace(/>/g, '&gt;')    // 处理 >
        .replace(/"/g, '&quot;')  // 处理 "
        .replace(/'/g, '&apos;'); // 处理 '
}

function getSsml(text, voiceName, rate, pitch, volume, style, slien = 0) {
    // 对文本进行XML转义
    const escapedText = escapeXmlText(text);
    
    let slien_str = '';
    if (slien > 0) {
        slien_str = `<break time="${slien}ms" />`
    }
    return `<speak xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" version="1.0" xml:lang="zh-CN"> 
                <voice name="${voiceName}"> 
                    <mstts:express-as style="${style}"  styledegree="2.0" role="default" > 
                        <prosody rate="${rate}" pitch="${pitch}" volume="${volume}">${escapedText}</prosody> 
                    </mstts:express-as> 
                    ${slien_str}
                </voice> 
            </speak>`;

}

async function getEndpoint() {
    const now = Date.now() / 1000;

    if (tokenInfo.token && tokenInfo.expiredAt && now < tokenInfo.expiredAt - TOKEN_REFRESH_BEFORE_EXPIRY) {
        return tokenInfo.endpoint;
    }

    // 获取新token
    const endpointUrl = "https://dev.microsofttranslator.com/apps/endpoint?api-version=1.0";
    const clientId = crypto.randomUUID().replace(/-/g, "");

    try {
        const response = await fetch(endpointUrl, {
            method: "POST",
            headers: {
                "Accept-Language": "zh-Hans",
                "X-ClientVersion": "4.0.530a 5fe1dc6c",
                "X-UserId": "0f04d16a175c411e",
                "X-HomeGeographicRegion": "zh-Hans-CN",
                "X-ClientTraceId": clientId,
                "X-MT-Signature": await sign(endpointUrl),
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 Edg/127.0.0.0",
                "Content-Type": "application/json; charset=utf-8",
                "Content-Length": "0",
                "Accept-Encoding": "gzip"
            }
        });

        if (!response.ok) {
            throw new Error(`获取endpoint失败: ${response.status}`);
        }

        const data = await response.json();
        const jwt = data.t.split(".")[1];
        const decodedJwt = JSON.parse(atob(jwt));

        tokenInfo = {
            endpoint: data,
            token: data.t,
            expiredAt: decodedJwt.exp
        };

        return data;

    } catch (error) {
        console.error("获取endpoint失败:", error);
        // 如果有缓存的token，即使过期也尝试使用
        if (tokenInfo.token) {
            console.log("使用过期的缓存token");
            return tokenInfo.endpoint;
        }
        throw error;
    }
}



function makeCORSHeaders() {
    return {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, x-api-key",
        "Access-Control-Max-Age": "86400"
    };
}

async function hmacSha256(key, data) {
    const cryptoKey = await crypto.subtle.importKey(
        "raw",
        key,
        { name: "HMAC", hash: { name: "SHA-256" } },
        false,
        ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
    return new Uint8Array(signature);
}

async function base64ToBytes(base64) {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function bytesToBase64(bytes) {
    return btoa(String.fromCharCode.apply(null, bytes));
}

function uuid() {
    return crypto.randomUUID().replace(/-/g, "");
}

async function sign(urlStr) {
    const url = urlStr.split("://")[1];
    const encodedUrl = encodeURIComponent(url);
    const uuidStr = uuid();
    const formattedDate = dateFormat();
    const bytesToSign = `MSTranslatorAndroidApp${encodedUrl}${formattedDate}${uuidStr}`.toLowerCase();
    const decode = await base64ToBytes("oik6PdDdMnOXemTbwvMn9de/h9lFnfBaCWbGMMZqqoSaQaqUOqjVGm5NqsmjcBI1x+sS9ugjB55HEJWRiFXYFw==");
    const signData = await hmacSha256(decode, bytesToSign);
    const signBase64 = await bytesToBase64(signData);
    return `MSTranslatorAndroidApp::${signBase64}::${formattedDate}::${uuidStr}`;
}

function dateFormat() {
    const formattedDate = (new Date()).toUTCString().replace(/GMT/, "").trim() + " GMT";
    return formattedDate.toLowerCase();
}

// 处理文件上传的函数
async function handleFileUpload(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        const voice = formData.get('voice') || 'zh-CN-XiaoxiaoNeural';
        const speed = formData.get('speed') || '1.0';
        const volume = formData.get('volume') || '0';
        const pitch = formData.get('pitch') || '0';
        const style = formData.get('style') || 'general';

        // 验证文件
        if (!file) {
            return new Response(JSON.stringify({
                error: {
                    message: "未找到上传的文件",
                    type: "invalid_request_error",
                    param: "file",
                    code: "missing_file"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 验证文件类型
        if (!file.type.includes('text/') && !file.name.toLowerCase().endsWith('.txt')) {
            return new Response(JSON.stringify({
                error: {
                    message: "不支持的文件类型，请上传txt文件",
                    type: "invalid_request_error",
                    param: "file",
                    code: "invalid_file_type"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 验证文件大小（限制为500KB）
        if (file.size > 500 * 1024) {
            return new Response(JSON.stringify({
                error: {
                    message: "文件大小超过限制（最大500KB）",
                    type: "invalid_request_error",
                    param: "file",
                    code: "file_too_large"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 读取文件内容
        const text = await file.text();
        
        // 验证文本内容
        if (!text.trim()) {
            return new Response(JSON.stringify({
                error: {
                    message: "文件内容为空",
                    type: "invalid_request_error",
                    param: "file",
                    code: "empty_file"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 文本长度限制（10000字符）
        if (text.length > 10000) {
            return new Response(JSON.stringify({
                error: {
                    message: "文本内容过长（最大10000字符）",
                    type: "invalid_request_error",
                    param: "file",
                    code: "text_too_long"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 处理参数格式，与原有逻辑保持一致
        let rate = parseInt(String((parseFloat(speed) - 1.0) * 100));
        let numVolume = parseInt(String(parseFloat(volume) * 100));
        let numPitch = parseInt(pitch);

        // 调用TTS服务
        return await getVoice(
            text,
            voice,
            rate >= 0 ? `+${rate}%` : `${rate}%`,
            numPitch >= 0 ? `+${numPitch}Hz` : `${numPitch}Hz`,
            numVolume >= 0 ? `+${numVolume}%` : `${numVolume}%`,
            style,
            "audio-24khz-48kbitrate-mono-mp3"
        );

    } catch (error) {
        console.error("文件上传处理失败:", error);
        return new Response(JSON.stringify({
            error: {
                message: "文件处理失败",
                type: "api_error",
                param: null,
                code: "file_processing_error"
            }
        }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                ...makeCORSHeaders()
            }
        });
    }
}

// 处理语音转录的函数
async function handleAudioTranscription(request) {
    try {
        // 验证请求方法
        if (request.method !== 'POST') {
            return new Response(JSON.stringify({
                error: {
                    message: "只支持POST方法",
                    type: "invalid_request_error",
                    param: "method",
                    code: "method_not_allowed"
                }
            }), {
                status: 405,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        const contentType = request.headers.get("content-type") || "";
        
        // 验证Content-Type
        if (!contentType.includes("multipart/form-data")) {
            return new Response(JSON.stringify({
                error: {
                    message: "请求必须使用multipart/form-data格式",
                    type: "invalid_request_error",
                    param: "content-type",
                    code: "invalid_content_type"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 解析FormData
        const formData = await request.formData();
        const audioFile = formData.get('file');
        const customToken = formData.get('token');

        // 验证音频文件
        if (!audioFile) {
            return new Response(JSON.stringify({
                error: {
                    message: "未找到音频文件",
                    type: "invalid_request_error",
                    param: "file",
                    code: "missing_file"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 验证文件大小（限制为10MB）
        if (audioFile.size > 10 * 1024 * 1024) {
            return new Response(JSON.stringify({
                error: {
                    message: "音频文件大小不能超过10MB",
                    type: "invalid_request_error",
                    param: "file",
                    code: "file_too_large"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 验证音频文件格式
        const allowedTypes = [
            'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a', 'audio/flac', 'audio/aac',
            'audio/ogg', 'audio/webm', 'audio/amr', 'audio/3gpp'
        ];
        
        const isValidType = allowedTypes.some(type => 
            audioFile.type.includes(type) || 
            audioFile.name.toLowerCase().match(/\.(mp3|wav|m4a|flac|aac|ogg|webm|amr|3gp)$/i)
        );

        if (!isValidType) {
            return new Response(JSON.stringify({
                error: {
                    message: "不支持的音频文件格式，请上传mp3、wav、m4a、flac、aac、ogg、webm、amr或3gp格式的文件",
                    type: "invalid_request_error",
                    param: "file",
                    code: "invalid_file_type"
                }
            }), {
                status: 400,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 使用默认token或用户提供的token
        const token = customToken || 'sk-wtldsvuprmwltxpbspbmawtolbacghzawnjhtlzlnujjkfhh';

        // 构建发送到硅基流动API的FormData
        const apiFormData = new FormData();
        apiFormData.append('file', audioFile);
        apiFormData.append('model', 'FunAudioLLM/SenseVoiceSmall');

        // 发送请求到硅基流动API
        const apiResponse = await fetch('https://api.siliconflow.cn/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: apiFormData
        });

        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            console.error('硅基流动API错误:', apiResponse.status, errorText);
            
            let errorMessage = '语音转录服务暂时不可用';
            
            if (apiResponse.status === 401) {
                errorMessage = 'API Token无效，请检查您的配置';
            } else if (apiResponse.status === 429) {
                errorMessage = '请求过于频繁，请稍后再试';
            } else if (apiResponse.status === 413) {
                errorMessage = '音频文件太大，请选择较小的文件';
            }

            return new Response(JSON.stringify({
                error: {
                    message: errorMessage,
                    type: "api_error",
                    param: null,
                    code: "transcription_api_error"
                }
            }), {
                status: apiResponse.status,
                headers: {
                    "Content-Type": "application/json",
                    ...makeCORSHeaders()
                }
            });
        }

        // 获取转录结果
        const transcriptionResult = await apiResponse.json();

        // 返回转录结果
        return new Response(JSON.stringify(transcriptionResult), {
            headers: {
                "Content-Type": "application/json",
                ...makeCORSHeaders()
            }
        });

    } catch (error) {
        console.error("语音转录处理失败:", error);
        return new Response(JSON.stringify({
            error: {
                message: "语音转录处理失败",
                type: "api_error",
                param: null,
                code: "transcription_processing_error"
            }
        }), {
            status: 500,
            headers: {
                "Content-Type": "application/json",
                ...makeCORSHeaders()
            }
        });
    }
}

