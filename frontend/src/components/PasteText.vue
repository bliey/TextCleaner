<script setup lang="ts">
import { computed, ref } from 'vue'
import SectionCard from './SectionCard.vue'
import { useI18n } from '../i18n'
import { useFiles } from '../composables/useFiles'
import { usePreview } from '../composables/usePreview'
import { useBatch } from '../composables/useBatch'
import { readClipboardText } from '../core/clipboard'

// ============================================================
// 粘贴文本：无需文件，直接粘贴/输入文本参与处理。
// 添加后会被包装成虚拟 .txt 条目进入文件列表，
// 复用现有的预览、规则、批量处理与导出管线。
// ============================================================

const { t } = useI18n()
const { addPastedText } = useFiles()
const { preview } = usePreview()
const { running } = useBatch()

const draft = ref('')
const notice = ref('')
const errorMsg = ref('')

const charCount = computed(() => draft.value.length)
const lineCount = computed(() =>
  draft.value === '' ? 0 : draft.value.split(/\r\n|\r|\n/).length,
)
const canAdd = computed(() => draft.value.length > 0 && !running.value)

function onInput() {
  notice.value = ''
  errorMsg.value = ''
}

function add() {
  if (!canAdd.value) return
  const entry = addPastedText(draft.value)
  if (!entry) return
  draft.value = ''
  errorMsg.value = ''
  notice.value = t('paste.added', { name: entry.name })
  // 立即生成预览：粘贴后可直接看到处理结果
  void preview(entry.path)
}

async function pasteFromClipboard() {
  errorMsg.value = ''
  notice.value = ''
  try {
    const text = await readClipboardText()
    if (!text) {
      errorMsg.value = t('paste.clipboardEmpty')
      return
    }
    draft.value = text
  } catch {
    errorMsg.value = t('paste.clipboardDenied')
  }
}

function clearDraft() {
  draft.value = ''
  errorMsg.value = ''
  notice.value = ''
}
</script>

<template>
  <SectionCard :title="t('paste.title')" :hint="t('paste.hint')">
    <textarea
      v-model="draft"
      class="paste-input"
      spellcheck="false"
      :placeholder="t('paste.placeholder')"
      @input="onInput"
      @keydown.ctrl.enter.prevent="add"
      @keydown.meta.enter.prevent="add"
    />

    <div class="paste-toolbar">
      <button class="btn btn-sm" :disabled="running" @click="pasteFromClipboard">
        {{ t('paste.fromClipboard') }}
      </button>
      <button class="btn btn-sm btn-primary" :disabled="!canAdd" @click="add">
        {{ t('paste.add') }}
      </button>
      <button class="btn btn-sm" :disabled="draft === ''" @click="clearDraft">
        {{ t('paste.clear') }}
      </button>
      <span class="spacer" />
      <span class="paste-meta">{{ t('paste.meta', { chars: charCount, lines: lineCount }) }}</span>
    </div>

    <p v-if="errorMsg" class="paste-msg paste-err">⚠ {{ errorMsg }}</p>
    <p v-else-if="notice" class="paste-msg paste-ok">✓ {{ notice }}</p>
    <p class="paste-tip">{{ t('paste.tip') }}</p>
  </SectionCard>
</template>

<style scoped>
.paste-input {
  min-height: 140px;
}
.paste-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 8px;
}
.paste-meta {
  font-size: 12px;
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
}
.paste-msg {
  margin: 8px 0 0;
  font-size: 12.5px;
}
.paste-ok {
  color: var(--success);
}
.paste-err {
  color: var(--danger);
}
.paste-tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--text-3);
}
</style>
