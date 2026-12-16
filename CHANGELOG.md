# Changelog

## 0.1.22 Alpha — новый интерфейс CLIPTORA (2026-12-17)

- Новая русскоязычная стартовая панель в стеклянном тёмном оформлении: предпросмотр, очередь анализа, статистика, речь, сцены и экспорт.
- Карточки показывают реальные данные текущего проекта из `/api/status`; никаких вымышленных игровых событий, загрузки CPU/GPU или распознанных сцен.
- Рабочие кнопки запускают существующий движок сканирования, анализа и экспорта. Редактирование, варианты подборки, метрики качества и детальные настройки сохранены в расширенной рабочей области.
- Стили и JavaScript вынесены в отдельные локальные ресурсы, включаемые в Windows Portable. Тесты проверяют их подключение, безопасность отображения текста и сохранение управления.
- Это обновление интерфейса, **не новая модель ИИ**; качество определения игровых событий требует отдельной проверки.


## 0.1.21 Alpha — статистика производительности очереди (2026-11-22)

- Сохраняется время обработки каждого видео и этапов аудио, распознавания речи, движения и локального ранжирования диалогов. Замеры остаются в `project.json` после перезапуска и при ошибках обработки.
- Добавлена краткая сводка очереди (время завершённых задач, среднее, три самые медленные записи) и тайминги отдельных файлов в интерфейсе. Показатели относятся только к текущей конфигурации анализа.
- Показывается текущая оценка RSS памяти **основного Python-процесса**, когда она доступна. Это не пик и **не** полный расход памяти FFmpeg, дочерних процессов, Whisper или GPU.
- Добавлены тесты сохранения метрик, сброса, обработки ошибок и исключения устаревших файлов. Это инструмент диагностики, а не тест 250 ГБ настоящих записей.


## 0.1.20 Alpha — управление долгими процессами FFmpeg (2026-11-22)

- Аудио- и видеоанализ теперь читают FFmpeg через ограниченную очередь из двух блоков: большие потоки декодированного видео не накапливаются в оперативной памяти.
- Остановка задачи прерывает блокирующее чтение FFmpeg: зависший дочерний процесс завершается, а незавершённое видео остаётся в очереди для повторной обработки.
- Если FFmpeg не выдаёт ни одного нового блока 120 секунд, обработка данного файла завершается с отдельной ошибкой; очередь продолжает обрабатывать остальные записи.
- Добавлены регрессионные тесты зависшего дочернего процесса, отмены, отсутствия прогресса, неполного последнего блока и потока объёмом 4 МиБ, а также интеграция с настоящим FFmpeg.
- Проверка на реальной игровой записи длительностью 5:48 подтвердила успешный анализ звука и движения; **полного стресс-теста 250 ГБ пока нет**. Ограниченная очередь не является жёстким лимитом памяти Whisper, FFmpeg или всего приложения.


## 0.1.19 Alpha — устойчивый анализ крупных библиотек (2026-11-22)

- FFmpeg-декодеры звука и движения и Rust-сканер направляют диагностические сообщения во временный файл, а не в невычитываемый stderr PIPE: это предотвращает взаимную блокировку процессов при большом количестве ошибок.
- В сообщениях о сбоях выводятся только последние 300–400 байт диагностики; полный журнал не загружается в оперативную память. Временные файлы закрываются после обработки.
- `next_media_id` сохраняет монотонный счётчик идентификаторов в `project.json`. Удалённые записи не получают прежний ID повторно после нового сканирования, перезапуска или смены папки.
- Добавлены тесты на 300 КБ диагностического вывода, сбои Rust-сканера, сохранение ID и повторный запуск анализа. Новые тесты не заменяют полный стресс-тест настоящих игровых записей объёмом 250 ГБ.

## 0.1.18 Alpha — проверка настоящего распознавания в EXE (2026-11-22)

- Настоящий smoke-тест обнаружил несовместимость `faster-whisper 1.2.1` и автоматически выбранного `PyAV 19`: функция `av.open(metadata_errors=...)` больше не поддерживается. Исправлены обе установки (Portable AI и Windows из исходников), закреплено `av==18.1.0`, добавлен ранний диагноз несовместимой версии.

- Добавлена диагностическая команда `CLIPTORA.exe --test-whisper PATH --whisper-test-model tiny.en --whisper-test-language en`, которая декодирует настоящую аудио/видеозапись, загружает модель и возвращает JSON с количеством распознанных сегментов. Текст записи не попадает в логи. Модель скачивается отдельно при первом запуске.
- GitHub Actions в редакции AI синтезирует речь локально в Windows, помещает её в тестовое MP4 и запускает реальное распознавание **через собранный EXE**. Пустая расшифровка считается ошибкой. Core остаётся без библиотек Whisper.
- Новый набор регрессионных тестов проверяет CLI, режим CPU int8, отсутствие вывода приватной стенограммы и корректный отказ при отсутствии аудио или речи.
- Версия и документация синхронизированы. Прогон на пользовательских записях и 250 ГБ пока не проводился.
## 0.1.17 Alpha — две Windows Portable-сборки (2026-11-18)

- Добавлены две редакции Windows Portable: Core без речевых зависимостей и AI со встроенным `faster-whisper`, CTranslate2, PyAV и токенизаторами. Модели Whisper не входят в архив и скачиваются при первом использовании.
- PyInstaller автоматически собирает нативные библиотеки AI только при `CLIPTORA_WITH_AI=1`. Обычный Core остаётся компактным.
- Windows Actions собирает обе редакции, проверяет запуск реального EXE, локальный интерфейс, Rust и (в AI) импорт нативных библиотек и CPU int8.
- Добавлена команда `CLIPTORA.exe --check-whisper` без запуска локального сервера; она проверяет загрузку библиотек, но не транскрипцию и не загрузку модели.
- FFmpeg/FFprobe по-прежнему должны быть установлены отдельно; стресс-тест на 250 ГБ и реальная Windows-проверка на компьютере пользователя ещё не проведены.


Changes are listed newest first. CLIPTORA is alpha software; see README for current capabilities.

## 0.1.16 Alpha — Windows Portable (2026-11-18)

- Добавлена автоматическая Windows-сборка PyInstaller **CLIPTORA.exe** в GitHub Actions; бинарник распространяется в виде артефакта с папкой `_internal`.
- Встроены локальный веб-интерфейс, SVG и нативный Rust-сканер. Запуск через EXE не требует установленного Python.
- Разделены пути к встроенным ресурсам приложения и пользовательским инструментам `tools/`; внешние `ffmpeg.exe` и `ffprobe.exe` по-прежнему необходимы для обработки видео.
- Добавлены smoke-тест настоящего `.exe`, тесты путей и русскоязычная инструкция Portable. В базовом Portable отсутствует `faster-whisper`.

## Unreleased — обслуживание публичного репозитория

- Локальный HTTP-сервер проверяет `Host` для защиты от DNS rebinding; отбрасывает некорректный `Content-Length`.
- Исправлена выдача полного видео без заголовка `Range` и обработка обратных диапазонов (`416`).
- Windows-проверка окружения больше не сообщает об успешной готовности, если FFmpeg/FFprobe недоступны.
- Добавлены тесты HTTP-безопасности, ссылок в документации и SVG-ресурсов, а также чеклист перед стабильным релизом.
- Исправлено правило `.gitignore`, мешавшее добавлять исходники TypeScript (`*.ts`).

Эти изменения **не являются выпуском новой версии приложения**. Версия остаётся `0.1.15-alpha`.

## 0.1.15-alpha

- Introduce independent human-annotated highlight windows, stored in local `project.json` without replacing or editing source videos and the current montage draft.
- Compare the current selection and all three alternative plan variants against the annotated moments using reproducible one-to-one interval matching at IoU >= 0.30. Report Precision, Recall, F1, average IoU, missed references, matched pairs and the number of excluded unannotated-source clips.
- Keep unlabelled recordings outside the evaluation instead of treating their clips as false positives, and report metrics as unavailable if there is no human reference data. Note that sparse/incomplete labels can still bias the results.
- Expose add/remove/report endpoints on the local-only server and quality marking/reporting UI; cap stored annotations at 500 and validate video bounds, duplicate intervals and label length.
- Preserve references after restart and incremental rescan of unchanged recordings; invalidate references for changed or removed videos, or when changing the footage directory. Mark stale plan previews invalid after reference changes.
- Add deterministic matching, integration, persistence, validation, API and library invalidation tests. **This is not AI model training or a proof of comedic quality.** The 250 GB benchmark and standalone Windows `.exe` remain unfinished.

## 0.1.14-alpha

- Replace fixed audio-reaction windows with **bounded adaptive context**. Audio aftershocks, sustained visual activity and nearby replies can extend candidate end times; nearby setup speech can extend the beginning.
- Limit audio-reaction candidates to **20 seconds** and keep all windows within media boundaries. Preserve established manual-edit and source-file safeguards.
- Give a modest extra ranking hint when a detected audio peak also coincides with speech and movement. Show it as "совпадение звука, речи и движения" in review reasons rather than claiming event recognition.
- Reuse the existing RMS, motion and transcript cache: no new speech model, no footage upload, no forced reanalysis. Manual review is still required.
- Add regression tests for reaction tails, dialogue responses, static loud music, motion, malformed timestamps and unchanged source metadata. Checked on a real ~5:48 gameplay MP4 and a synthetic 20-hour audio-envelope lookup. Full 250 GB stress testing has **not** been performed.

## 0.1.13-alpha

- Introduce three export-only pacing options: `normal` (default/unchanged), `dynamic`, and `fast`.
- Shorten only verified quiet intervals **between** existing Whisper speech segments. Require 0.5s audio data, preserve speech padding, and avoid deleting gaps containing audio spikes or significant visual activity (when motion analysis is available).
- Keep the manual edit unchanged; preview and final export use the same planned FFmpeg cuts and subtitle timing. Invalid pacing settings are rejected by the HTTP API.
- Show removed-time/cut summary in the preview and export JSON. Changing the selected pacing invalidates the currently displayed rendered preview. Cap at 24 gap removals per editor clip.
- Add test coverage for music/reactions, gameplay motion, missing transcripts, fast vs. dynamic, safe defaults, original-draft preservation, preview/final rendering, subtitles, and HTTP input validation.
- This is a **conservative heuristic**, not true speech or comedy understanding. Not stress-tested on 250 GB; do not treat it as a guarantee of better edits.

## 0.1.12-alpha

- Add opt-in 480p MP4 preview of up to the **first 120 seconds** of the selected draft, in editor order. It uses the normal FFmpeg audio/video effects and zoom, with faster encoding.
- Provide a dedicated browser player with range-based seeking and stale-preview checks after edits or media changes.
- Keep cached previews in the project's `previews/` directory, never overwrite final exports or original footage, and clean up failed staging files.
- Disable playback when the configured normalization/fades differ from the rendered preview; require explicit regeneration.
- Add preview timeline planning, fingerprint, FFmpeg integration and HTTP streaming regression tests.

## 0.1.11-alpha

- Add opt-in per-clip FFmpeg loudness normalization targeting -16 LUFS / -1.5 dBTP. Warn that single-pass processing may amplify quiet backgrounds and is not whole-program measurement.
- Add optional 150/300 ms audio and video fade-through-black around cuts, without overlap or subtitle timeline shifts; shrink fades for very short clips. Existing hard cuts remain the default.
- Write MP4 into `.partial.mp4` and atomically rename on completed concat. Remove staging file if rendering fails and retain previous successful export pointer.
- Store export quality options in per-render JSON sidecar, and use collision-resistant output filenames.
- Add unit and FFmpeg integration regression tests; no new Python dependencies.

## 0.1.10-alpha

- Preview three heuristic edit selections (balanced, dialogue-heavy, action-heavy) without writing to project.json or replacing manual clip edits.
- Inspect proposed scenes in the existing local media player before applying a candidate plan.
- Only an explicit Apply action replaces the current draft; every apply stores the previous plan in a bounded five-step undo history in project.json.
- Undo works after app restart and restores disabled clips, labels, exact trims, zoom and previous selection stats. Refuse undo if referenced source recordings no longer exist in the indexed library.
- Reject stale preview tokens if any persisted project change occurred after generating the comparison, and prevent apply while export or analysis is running.
- Preset adjustments are explained heuristic weightings, **not** AI understanding of comedy. The local 250 GB library has not been stress-tested.

## 0.1.9-alpha

- Add explainable quality ranking for dialogue context, a small penalty for isolated one-word shouts, and modest preference for setup + response.
- Filter near-identical informative transcript-based candidates across recordings, preserving distinct punchlines and nonverbal reactions.
- Keep clip decisions in original source order and preserve cached analysis, source media and existing drafts until a user explicitly rebuilds selection.
- Show adjusted selection priority, ranking hints and deduplication summary in the UI.
- Add regression tests for candidate comparisons, source overlaps, invalid scores and persisted selection summary.
- This remains lexical/heuristic ranking; no semantic video understanding or guaranteed comedic timing.

## 0.1.8-alpha

- Add a deterministic transcript-context planner. It keeps preceding setup lines, a ranked/reaction-adjacent sentence, its reply and an ending beat rather than simply adding a fixed 3 seconds around speech groups.
- Use existing Ollama `humor` scores (when configured) and corroborated audio peaks as **ranking hints**, not reliable joke or event recognition.
- Clamp proposed dialogue clips to 36 seconds and skip malformed/empty ASR segments. Keep far-apart scenes separate.
- Show context reasons alongside the original sound/motion selection reasons.
- Build new selections directly from saved 0.1.7 analysis: no reanalysis is required, but manually reviewed drafts must be backed up before using Create selection.
- Add regression checks for setup, payoff, response, reaction tails, boundaries, long dialogs and engine integration.

## 0.1.7-alpha

- Find *relative* audio spikes compared with the preceding six seconds rather than simply selecting the loudest recording moments.
- Filter isolated single-bucket audio anomalies unless nearby speech or visual movement offers corroborating context.
- Optionally correlate reaction windows with Whisper timestamps and visual motion, and show human-readable selection reasons in the review UI.
- Increase dialogue highlight ranking when a nearby sound reaction supports the setup/payoff; keep three seconds of surrounding dialogue.
- Run on saved 0.1.6 analysis data: no new speech models, reanalysis, or cloud services are needed to try the updated selection algorithm.
- Add deterministic regression tests covering constant music, audio glitches, dialogue, motion, silence and media boundaries.
- Caution: audio bursts do not imply humor, a particular emotion, a game kill, or even a human voice; every suggestion needs review.

## 0.1.6-alpha

- Persistent per-file analysis queue with `pending`, `running`, `complete` and `failed` states in local `project.json`.
- Restart recovery: interrupted files are returned to pending; completed video analysis is reused.
- Damaged video fails independently; remaining files keep processing. Clicking Analyze again retries incomplete files.
- Configurable 1–8 CPU threads (default 2) for FFmpeg and faster-whisper, sequential processing to limit peak RAM.
- Queue counters and per-file errors in the local browser UI.
- Source file safety check before analyzing, requiring a rescan if it changed.
- Keeps optional Rust scanner and existing v0.1.5 project files compatible.

## 0.1.5-alpha

- Add optional no-dependency Rust Core metadata scanner for local video libraries.
- Automatically fall back to the existing Python scan when Rust is missing, fails, or outputs invalid metadata.
- Preserve existing media IDs, analysis cache and manual edits across Rust/Python backends, including older 0.1.4 project files.
- Add an opt-in Windows Rust build script and Rust+Python integration tests on Windows and Linux CI.
- Rust only enumerates files; FFmpeg/ffprobe, AI inference, clip editing and export remain in Python.
- No verified performance claims for a 250 GB library yet.

## 0.1.4-alpha

- Preserve media IDs, cached analysis and manually reviewed clips across rescans when source recordings are unchanged.
- Replace only the changed source entries and discard only references to changed or removed recordings.
- Reanalyze when speech/vision/Ollama settings change or when Whisper becomes available after installation.
- Skip repeat analysis when every source has a current cache signature.
- Add regression tests for rescan preservation, changed recordings and resumable analysis.
- Existing 0.1.3 analyzed files without a settings signature are safely treated as needing one analysis pass.

## 0.1.3-alpha

- Renamed the application to **CLIPTORA** in the browser UI, window title, launcher scripts and export filenames.
- Added project icon, GitHub banner, public documentation and source license.
- Preserved compatibility with existing Alpha projects stored in the former user data directory.
- Retained the Python **3.12** selection and binary-only `faster-whisper` installation introduced in 0.1.2.

## Earlier alpha history

- **0.1.2:** Windows launchers explicitly select Python 3.12 to avoid Python 3.15 / PyAV wheel build failures.
- **0.1.1:** Normalized Windows CMD scripts to CRLF and ASCII to fix broken batch execution.
- **0.1.0:** Initial local scanner, analysis, review UI and FFmpeg render pipeline.
