// ============================================================
// 剪贴板读写封装
//
// 优先使用异步 Clipboard API（GitHub Pages 为 https，可用）；
// 写入失败（非安全上下文 / 权限被拒）时回退到隐藏 textarea +
// execCommand('copy')，兼容 Wails WebView 等环境。
// ============================================================

/** 读取剪贴板文本；不可用或被拒绝时抛错，由调用方提示用户手动 Ctrl+V。 */
export async function readClipboardText(): Promise<string> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.readText) {
    throw new Error('Clipboard API unavailable')
  }
  return navigator.clipboard.readText()
}

/** 写入剪贴板；返回是否成功。 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // 继续尝试回退方案
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '-9999px'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}
