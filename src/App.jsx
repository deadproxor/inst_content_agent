import { useState, useRef } from 'react'
import { callClaude, fileToBase64 } from './api'
import {
  RUBRICS, RUBRIC_EN, RUBRIC_DESC,
  CAPTION_STRUCTURES, SYSTEM_PROMPT,
  CHIPS_PROMPT, CONTEXT_VARIANTS_PROMPT
} from './prompts'
import styles from './App.module.css'

const STEPS = ['setup', 'chips', 'context', 'caption']

export default function App() {
  const [step, setStep] = useState('setup')
  const [rubric, setRubric] = useState(null)
  const [photos, setPhotos] = useState([])
  const [status, setStatus] = useState(null)
  const [chips, setChips] = useState([])
  const [selectedChips, setSelectedChips] = useState([])
  const [extraContext, setExtraContext] = useState('')
  const [contextVariants, setContextVariants] = useState([])
  const [selectedContext, setSelectedContext] = useState(null)
  const [editedContext, setEditedContext] = useState('')
  const [price, setPrice] = useState('')
  const [shipping, setShipping] = useState('')
  const [caption, setCaption] = useState('')
  const [copied, setCopied] = useState(false)
  const dropRef = useRef()
  const fileInputRef = useRef()

  // ── Photos ──────────────────────────────────────────────
  async function handleFiles(files) {
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/'))
    const converted = await Promise.all(imgs.map(fileToBase64))
    setPhotos(prev => [...prev, ...converted])
  }

  function removePhoto(i) {
    setPhotos(prev => prev.filter((_, idx) => idx !== i))
  }

  function onDrop(e) {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  // ── Step 1 → Analyse photos for chips ───────────────────
  async function analysePhotos() {
    if (!rubric || photos.length === 0) return
    setStatus({ type: 'loading', text: 'Analysing photos…' })

    try {
      const content = [
        ...photos.map(p => ({ type: 'image', source: { type: 'base64', media_type: p.type, data: p.base64 } })),
        { type: 'text', text: CHIPS_PROMPT }
      ]
      const raw = await callClaude({ system: SYSTEM_PROMPT, messages: [{ role: 'user', content }], maxTokens: 400 })
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
      setChips(parsed)
      setSelectedChips(parsed)
      setStep('chips')
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  // ── Step 2 → Generate context variants ──────────────────
  async function generateContextVariants() {
    setStatus({ type: 'loading', text: 'Generating context variants…' })
    try {
      const prompt = CONTEXT_VARIANTS_PROMPT(rubric, selectedChips, extraContext)
      const raw = await callClaude({ system: SYSTEM_PROMPT, messages: [{ role: 'user', content: prompt }], maxTokens: 600 })
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
      setContextVariants(parsed)
      setSelectedContext(0)
      setEditedContext(parsed[0])
      setStep('context')
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  async function refreshContextVariants() {
    setStatus({ type: 'loading', text: 'Refreshing variants…' })
    try {
      const prompt = CONTEXT_VARIANTS_PROMPT(rubric, selectedChips, extraContext)
      const raw = await callClaude({ system: SYSTEM_PROMPT, messages: [{ role: 'user', content: prompt }], maxTokens: 600 })
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
      setContextVariants(parsed)
      setSelectedContext(0)
      setEditedContext(parsed[0])
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  function selectContextVariant(i) {
    setSelectedContext(i)
    setEditedContext(contextVariants[i])
  }

  // ── Step 3 → Generate caption ────────────────────────────
  async function generateCaption() {
    setStatus({ type: 'loading', text: 'Generating caption…' })
    const practical = [price && `Price: ${price}`, shipping && `Shipping: ${shipping}`].filter(Boolean).join(' · ')

    const userPrompt = `Write a caption for the "${rubric}" category.

${CAPTION_STRUCTURES[rubric]}

Context: ${editedContext}
${practical ? `Practical info: ${practical}` : ''}

Return ONLY the finished caption. No preamble, no explanation.`

    try {
      const content = [
        ...photos.map(p => ({ type: 'image', source: { type: 'base64', media_type: p.type, data: p.base64 } })),
        { type: 'text', text: userPrompt }
      ]
      const result = await callClaude({ system: SYSTEM_PROMPT, messages: [{ role: 'user', content }], maxTokens: 1000 })
      setCaption(result)
      setStep('caption')
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  function copyCaption() {
    navigator.clipboard.writeText(caption).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  function reset() {
    setStep('setup')
    setRubric(null)
    setPhotos([])
    setStatus(null)
    setChips([])
    setSelectedChips([])
    setExtraContext('')
    setContextVariants([])
    setSelectedContext(null)
    setEditedContext('')
    setPrice('')
    setShipping('')
    setCaption('')
    setCopied(false)
  }

  // ── Progress indicator ───────────────────────────────────
  const stepIndex = STEPS.indexOf(step)

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoKanji}>陶</span>
          <span className={styles.logoText}>Caption Agent</span>
        </div>
        {step !== 'setup' && (
          <button className={styles.resetBtn} onClick={reset}>↩ restart</button>
        )}
      </header>

      {/* Progress */}
      <div className={styles.progress}>
        {['Photos & rubric', 'Keywords', 'Context', 'Caption'].map((label, i) => (
          <div key={i} className={`${styles.progressStep} ${i <= stepIndex ? styles.progressActive : ''}`}>
            <div className={styles.progressDot} />
            <span className={styles.progressLabel}>{label}</span>
          </div>
        ))}
      </div>

      <main className={styles.main}>

        {/* ── STEP: SETUP ── */}
        {step === 'setup' && (
          <div className={styles.section}>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Rubric</label>
              <div className={styles.rubricGrid}>
                {RUBRICS.map(r => (
                  <button
                    key={r}
                    className={`${styles.rubricBtn} ${rubric === r ? styles.rubricBtnActive : ''}`}
                    onClick={() => setRubric(r)}
                  >
                    <span className={styles.rubricName}>{r}</span>
                    <span className={styles.rubricDesc}>{RUBRIC_DESC[r]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Photos</label>
              <div
                ref={dropRef}
                className={styles.dropZone}
                onDrop={onDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileInputRef.current.click()}
              >
                <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }}
                  onChange={e => handleFiles(e.target.files)} />
                {photos.length === 0 ? (
                  <div className={styles.dropText}>
                    <span className={styles.dropIcon}>⊕</span>
                    <span>drop photos or click to select</span>
                  </div>
                ) : (
                  <div className={styles.photoGrid} onClick={e => e.stopPropagation()}>
                    {photos.map((p, i) => (
                      <div key={i} className={styles.photoItem}>
                        <img src={p.dataUrl} alt="" className={styles.photoThumb} />
                        <button className={styles.photoRemove} onClick={() => removePhoto(i)}>×</button>
                      </div>
                    ))}
                    <div className={styles.photoAdd} onClick={() => fileInputRef.current.click()}>
                      <span>+</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {status && <StatusBar status={status} />}

            <button
              className={styles.primaryBtn}
              disabled={!rubric || photos.length === 0 || status?.type === 'loading'}
              onClick={analysePhotos}
            >
              {status?.type === 'loading' ? status.text : 'Analyse photos →'}
            </button>
          </div>
        )}

        {/* ── STEP: CHIPS ── */}
        {step === 'chips' && (
          <div className={styles.section}>
            <div className={styles.stepHeader}>
              <div className={styles.stepTitle}>Keywords detected</div>
              <div className={styles.stepSub}>Select what's relevant for this post</div>
            </div>

            <div className={styles.chipsWrap}>
              {chips.map(chip => (
                <button
                  key={chip}
                  className={`${styles.chip} ${selectedChips.includes(chip) ? styles.chipActive : ''}`}
                  onClick={() => setSelectedChips(prev =>
                    prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]
                  )}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel}>Add your own notes <span className={styles.optional}>(optional)</span></label>
              <textarea
                className={styles.textarea}
                rows={3}
                placeholder="Anything else — where you found it, what caught your attention, specific details…"
                value={extraContext}
                onChange={e => setExtraContext(e.target.value)}
              />
            </div>

            {status && <StatusBar status={status} />}

            <button
              className={styles.primaryBtn}
              disabled={selectedChips.length === 0 || status?.type === 'loading'}
              onClick={generateContextVariants}
            >
              {status?.type === 'loading' ? status.text : 'Generate context variants →'}
            </button>
          </div>
        )}

        {/* ── STEP: CONTEXT ── */}
        {step === 'context' && (
          <div className={styles.section}>
            <div className={styles.stepHeader}>
              <div className={styles.stepTitle}>Choose context</div>
              <div className={styles.stepSub}>Select a variant, edit if needed</div>
            </div>

            <div className={styles.contextList}>
              {contextVariants.map((v, i) => (
                <button
                  key={i}
                  className={`${styles.contextVariant} ${selectedContext === i ? styles.contextVariantActive : ''}`}
                  onClick={() => selectContextVariant(i)}
                >
                  <span className={styles.contextNum}>{i + 1}</span>
                  <span className={styles.contextText}>{v}</span>
                </button>
              ))}
            </div>

            {selectedContext !== null && (
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Edit selected context</label>
                <textarea
                  className={`${styles.textarea} ${styles.textareaContext}`}
                  rows={4}
                  value={editedContext}
                  onChange={e => setEditedContext(e.target.value)}
                />
              </div>
            )}

            <div className={styles.fieldRow}>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Price <span className={styles.optional}>(optional)</span></label>
                <input className={styles.input} type="text" placeholder="€35" value={price} onChange={e => setPrice(e.target.value)} />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>Shipping <span className={styles.optional}>(optional)</span></label>
                <input className={styles.input} type="text" placeholder="ships from Ukraine" value={shipping} onChange={e => setShipping(e.target.value)} />
              </div>
            </div>

            {status && <StatusBar status={status} />}

            <div className={styles.btnRow}>
              <button
                className={styles.secondaryBtn}
                disabled={status?.type === 'loading'}
                onClick={refreshContextVariants}
              >
                {status?.type === 'loading' ? '…' : '↻ refresh variants'}
              </button>
              <button
                className={styles.primaryBtn}
                disabled={!editedContext || status?.type === 'loading'}
                onClick={generateCaption}
              >
                {status?.type === 'loading' ? status.text : 'Generate caption →'}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP: CAPTION ── */}
        {step === 'caption' && (
          <div className={styles.section}>
            <div className={styles.stepHeader}>
              <div className={styles.stepTitle}>Caption ready</div>
              <div className={styles.stepSub}>{rubric} · {RUBRIC_EN[rubric]}</div>
            </div>

            <div className={styles.captionWrap}>
              <textarea
                className={`${styles.textarea} ${styles.textareaCaption}`}
                value={caption}
                onChange={e => setCaption(e.target.value)}
                rows={18}
                spellCheck={false}
              />
            </div>

            <div className={styles.btnRow}>
              <button className={styles.secondaryBtn} onClick={reset}>↩ new post</button>
              <button className={`${styles.primaryBtn} ${copied ? styles.primaryBtnSuccess : ''}`} onClick={copyCaption}>
                {copied ? '✓ copied' : 'Copy to clipboard'}
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

function StatusBar({ status }) {
  return (
    <div className={`${styles.status} ${styles[`status_${status.type}`]}`}>
      {status.type === 'loading' && <span className={styles.statusDot} />}
      {status.type === 'error' && <span className={styles.statusIcon}>!</span>}
      {status.text}
    </div>
  )
}
