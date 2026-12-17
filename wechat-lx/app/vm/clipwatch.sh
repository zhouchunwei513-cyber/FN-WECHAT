#!/bin/bash
# 5.4 新增：容器内 X 剪贴板采集守护（飞牛微信 5.4 双向剪贴板）
# 由宿主侧车 wxsidecar.py 通过 `docker exec -d wechat-lx bash /config/clipwatch.sh` 拉起。
# 每 1s 采样 CLIPBOARD：TARGETS 决定 kind，内容算 sha1，变化时原子落盘 /config/clipshare/：
#   state.json {seq,kind,name,size,ts,mime,hash}
#   data.txt   kind=text 原文（精确字节）
#   data.png   kind=image PNG 字节（非 PNG 时尝试 convert/ffmpeg 转码）
#   files.txt  kind=file 容器内绝对路径，每行一个
# 回声抑制：侧车 POST /api/clip/text|image 写入剪贴板后写 echo.json {hash,ts}，
#           本脚本 3 秒内见到同 hash 直接忽略（不 bump seq），避免「粘贴进微信」被当成新复制回传本机。
# 幂等：flock 单实例；kill 后重启从 .seq/.last_hash 继续，不重复发事件。
set -u

DISPLAY="${DISPLAY:-:20}"
export DISPLAY
SHARE="${CLIPSHARE:-/config/clipshare}"
STATE="$SHARE/state.json"
LAST="$SHARE/.last_hash"
SEQF="$SHARE/.seq"
ECHO="$SHARE/echo.json"
LOCK="$SHARE/clipwatch.lock"
POLL="${CLIPWATCH_INTERVAL:-1}"

mkdir -p "$SHARE" 2>/dev/null || { echo "clipwatch: cannot create $SHARE" >&2; exit 1; }

# 单实例：拿不到锁就静默退出（重启由侧车守护负责）
PIDF="$SHARE/clipwatch.pid"
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK"
  flock -n 9 || exit 0
  echo $$ > "$PIDF"
else
  # 没有 flock 时退化为 pidfile 检查
  if [ -s "$PIDF" ]; then
    op=$(cat "$PIDF" 2>/dev/null | tr -dc '0-9')
    if [ -n "$op" ] && kill -0 "$op" 2>/dev/null; then exit 0; fi
  fi
  echo $$ > "$PIDF"
fi

seq=0
[ -r "$SEQF" ] && seq=$(cat "$SEQF" 2>/dev/null | tr -dc '0-9')
[ -z "$seq" ] && seq=0
# .seq 丢了也不能让序号倒退（客户端按 seq 递增判断新事件）
if [ -r "$STATE" ]; then
  stseq=$(sed -n 's/.*"seq"[[:space:]]*:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$STATE" 2>/dev/null | head -1)
  case "$stseq" in ''|*[!0-9]*) stseq=0 ;; esac
  [ "$stseq" -gt "$seq" ] && seq=$stseq
fi
last=""
[ -r "$LAST" ] && last=$(cat "$LAST" 2>/dev/null)
if [ -z "$last" ] && [ -r "$STATE" ]; then
  last=$(sed -n 's/.*"hash"[[:space:]]*:[[:space:]]*"\([0-9a-fA-F]*\)".*/\1/p' "$STATE" 2>/dev/null | head -1)
fi

log() { echo "[$(date +%H:%M:%S)] clipwatch: $*" >&2; }

jesc() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/\t/\\t/g' -e 's/\r//g' | tr -d '\n'
}

sha1_file() {
  sha1sum "$1" 2>/dev/null | awk '{print $1}'
}

# %XX 百分号解码（纯 sed+printf，UTF-8 字节透传）
urldecode() {
  local s="$1" out
  out=$(printf '%s' "$s" | sed 's/%\([0-9A-Fa-f][0-9A-Fa-f]\)/\\x\1/g')
  printf '%b' "$out"
}

targets_has() {
  printf '%s\n' "$TARGETS" | grep -qxF "$1"
}

tmp_text="$SHARE/.tmp.text.$$"
tmp_img="$SHARE/.tmp.img.$$"
tmp_raw="$SHARE/.tmp.raw.$$"
tmp_uri="$SHARE/.tmp.uri.$$"
tmp_files="$SHARE/.tmp.files.$$"
cleanup() {
  rm -f "$tmp_text" "$tmp_img" "$tmp_raw" "$tmp_uri" "$tmp_files" 2>/dev/null
  if [ -s "$PIDF" ] && [ "$(cat "$PIDF" 2>/dev/null | tr -dc '0-9')" = "$$" ]; then rm -f "$PIDF"; fi
}
trap cleanup EXIT

# 启动时没有 state.json 就先补一个 none，客户端首轮即可拿到合法结构
if [ ! -s "$STATE" ]; then
  printf '{"seq":%s,"kind":"none","name":"","size":0,"ts":%s,"mime":"","hash":""}\n' "$seq" "$(date +%s)" > "$STATE.$$" && mv -f "$STATE.$$" "$STATE"
fi

while :; do
  sleep "$POLL"

  TARGETS=$(timeout 4 xclip -selection clipboard -t TARGETS -o 2>/dev/null) || TARGETS=""
  if [ -z "$TARGETS" ]; then
    continue   # 没有剪贴板 owner（空），不产生事件
  fi

  echo_hash=""; echo_ts=0; echo_hashes=""
  if [ -r "$ECHO" ]; then
    # 兼容新旧格式：旧版只有顶层 "hash"；新版额外带 "hashes":[...]，并发 POST 不再互相覆盖
    echo_hash=$(sed -n 's/.*"hash"[[:space:]]*:[[:space:]]*"\([0-9a-fA-F]*\)".*/\1/p' "$ECHO" 2>/dev/null | head -1)
    echo_ts=$(sed -n 's/.*"ts"[[:space:]]*:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$ECHO" 2>/dev/null | head -1)
    echo_hashes=$(grep -o '[0-9a-fA-F]\{40\}' "$ECHO" 2>/dev/null | sort -u)
    [ -z "$echo_ts" ] && echo_ts=0
  fi

  kind=""; name=""; size=0; mime=""; hash=""

  # ---------- 1) 文件：text/uri-list / gnome-copied-files 优先 ----------
  if targets_has "text/uri-list" || targets_has "x-special/gnome-copied-files" || targets_has "application/x-kde4-urilist"; then
    rm -f "$tmp_uri" "$tmp_files"
    for t in text/uri-list x-special/gnome-copied-files application/x-kde4-urilist; do
      if targets_has "$t"; then
        timeout 6 xclip -selection clipboard -t "$t" -o > "$tmp_uri" 2>/dev/null || : > "$tmp_uri"
        break
      fi
    done
    : > "$tmp_files"
    while IFS= read -r line || [ -n "$line" ]; do
      line="${line%$'\r'}"
      case "$line" in
        ''|\#*|copy|cut) continue ;;
      esac
      case "$line" in
        file://*)
          p="${line#file://}"
          p="${p#localhost}"
          p=$(urldecode "$p")
          ;;
        /*) p="$line" ;;
        *) continue ;;
      esac
      [ -z "$p" ] && continue
      printf '%s\n' "$p" >> "$tmp_files"
    done < "$tmp_uri"
    if [ -s "$tmp_files" ]; then
      kind="file"
      mime="text/uri-list"
      size=0
      names=""
      hashsrc="$SHARE/.tmp.hashsrc.$$"
      : > "$hashsrc"
      while IFS= read -r p; do
        [ -z "$p" ] && continue
        b=$(basename -- "$p" 2>/dev/null)
        [ -z "$b" ] && b="$p"
        if [ -n "$names" ]; then names="$names | $b"; else names="$b"; fi
        sz=$(stat -c %s -- "$p" 2>/dev/null || echo 0)
        case "$sz" in ''|*[!0-9]*) sz=0 ;; esac
        size=$((size + sz))
        printf '%s\n' "$p" >> "$hashsrc"
      done < "$tmp_files"
      hash=$(sha1_file "$hashsrc")
      name="$names"
      rm -f "$hashsrc"
    fi
  fi

  # ---------- 2) 图片 ----------
  if [ -z "$kind" ]; then
    img_target=""
    for t in image/png image/bmp image/x-bmp image/jpeg image/jpg image/tiff; do
      if targets_has "$t"; then img_target="$t"; break; fi
    done
    if [ -n "$img_target" ]; then
      rm -f "$tmp_raw" "$tmp_img"
      if timeout 8 xclip -selection clipboard -t "$img_target" -o > "$tmp_raw" 2>/dev/null && [ -s "$tmp_raw" ]; then
        if [ "$img_target" = "image/png" ]; then
          cp -f "$tmp_raw" "$tmp_img"
          mime="image/png"
        elif command -v convert >/dev/null 2>&1 && convert "$tmp_raw" "png:$tmp_img" 2>/dev/null; then
          mime="image/png"
        elif command -v ffmpeg >/dev/null 2>&1 && ffmpeg -v error -y -i "$tmp_raw" -f image2pipe -vcodec png "$tmp_img" 2>/dev/null && [ -s "$tmp_img" ]; then
          mime="image/png"
        else
          cp -f "$tmp_raw" "$tmp_img"
          mime="$img_target"
        fi
        kind="image"
        size=$(stat -c %s "$tmp_img" 2>/dev/null || echo 0)
        case "$size" in ''|*[!0-9]*) size=0 ;; esac
        name="clipboard.png"
        hash=$(sha1_file "$tmp_img")
      fi
    fi
  fi

  # ---------- 3) 文字 ----------
  if [ -z "$kind" ]; then
    text_target=""
    for t in UTF8_STRING text/plain\;charset=utf-8 text/plain TEXT STRING; do
      if targets_has "$t"; then text_target="$t"; break; fi
    done
    if [ -n "$text_target" ]; then
      rm -f "$tmp_text"
      if timeout 8 xclip -selection clipboard -t "$text_target" -o > "$tmp_text" 2>/dev/null && [ -s "$tmp_text" ]; then
        pos=$(stat -c %s "$tmp_text" 2>/dev/null || echo 0)
        case "$pos" in ''|*[!0-9]*) pos=0 ;; esac
        if [ "$pos" -gt 0 ]; then
          # 兜底：有些微信版本复制文件只给 text/plain 绝对路径
          first=$(head -c 4096 "$tmp_text" | head -1)
          is_paths=1
          while IFS= read -r l; do
            [ -z "$l" ] && continue
            case "$l" in /config/*) : ;; *) is_paths=0; break ;; esac
          done <<< "$(head -n 20 "$tmp_text")"
          if [ "${is_paths:-0}" = "1" ] && [ -n "$first" ]; then
            kind="file"
            mime="$text_target"
            cp -f "$tmp_text" "$tmp_files"
            names=""; size=0
            hashsrc="$SHARE/.tmp.hashsrc.$$"
            : > "$hashsrc"
            while IFS= read -r p; do
              [ -z "$p" ] && continue
              b=$(basename -- "$p" 2>/dev/null); [ -z "$b" ] && b="$p"
              if [ -n "$names" ]; then names="$names | $b"; else names="$b"; fi
              sz=$(stat -c %s -- "$p" 2>/dev/null || echo 0)
              case "$sz" in ''|*[!0-9]*) sz=0 ;; esac
              size=$((size + sz))
              printf '%s\n' "$p" >> "$hashsrc"
              printf '%s\n' "$p" >> "$tmp_files"
            done < "$tmp_text"
            # 上面 tmp_files 原本复制了含空行文本，重写为纯路径
            tmp_pure="$SHARE/.tmp.pure.$$"
            : > "$tmp_pure"
            grep '^/config/' "$tmp_text" >> "$tmp_pure"
            mv -f "$tmp_pure" "$tmp_files"
            hash=$(sha1_file "$hashsrc")
            name="$names"
            rm -f "$hashsrc"
          else
            kind="text"
            mime="$text_target"
            size=$pos
            name=""
            hash=$(sha1_file "$tmp_text")
          fi
        fi
      fi
    fi
  fi

  [ -z "$kind" ] && continue

  # ---------- 回声抑制 / 去重 ----------
  now=$(date +%s)
  if [ -n "$hash" ] && [ -n "$echo_hashes" ] && printf '%s\n' "$echo_hashes" | grep -qxF "$hash"; then
    age=$((now - echo_ts))
    if [ "$age" -ge -2 ] && [ "$age" -le 3 ]; then
      printf '%s' "$hash" > "$LAST"
      last="$hash"
      continue
    fi
  fi
  if [ "$hash" = "$last" ]; then
    continue
  fi

  # ---------- 落盘（先写数据，再原子换 state） ----------
  case "$kind" in
    text)
      rm -f "$SHARE/data.png" "$SHARE/files.txt"
      mv -f "$tmp_text" "$SHARE/data.txt.tmp.$$" && mv -f "$SHARE/data.txt.tmp.$$" "$SHARE/data.txt"
      ;;
    image)
      rm -f "$SHARE/data.txt" "$SHARE/files.txt"
      mv -f "$tmp_img" "$SHARE/data.png.tmp.$$" && mv -f "$SHARE/data.png.tmp.$$" "$SHARE/data.png"
      ;;
    file)
      rm -f "$SHARE/data.txt" "$SHARE/data.png"
      mv -f "$tmp_files" "$SHARE/files.txt.tmp.$$" && mv -f "$SHARE/files.txt.tmp.$$" "$SHARE/files.txt"
      ;;
  esac

  seq=$((seq + 1))
  printf '%s' "$seq" > "$SEQF"
  printf '%s' "$hash" > "$LAST"
  last="$hash"
  stmp="$SHARE/.state.$$"
  printf '{"seq":%s,"kind":"%s","name":"%s","size":%s,"ts":%s,"mime":"%s","hash":"%s"}\n' \
    "$seq" "$kind" "$(jesc "$name")" "$size" "$now" "$(jesc "$mime")" "$hash" > "$stmp"
  mv -f "$stmp" "$STATE"
  log "seq=$seq kind=$kind size=$size name=$name"
done
