#!/bin/bash
# wechat-lx 看护：容器/接口/跳板异常时重启
set -o pipefail
MAIN="$1"
CONTAINER="$2"
PKGVAR="$3"
PORT="$4"
APIPORT="$5"
LOG="$PKGVAR/watch.log"
log(){ echo "[$(date +%F\ %T)] $*" >> "$LOG"; }
last=0
log "watch: 启动（容器 $CONTAINER，端口 $PORT/$APIPORT）"
while true; do
  sleep 30
  bad=""
  st="$(docker inspect --type container -f "{{.State.Status}}" "$CONTAINER" 2>/dev/null)"
  [ "$st" = "running" ] || bad="容器未运行(${st:-none})"
  if [ -z "$bad" ]; then
    code="$(curl -s -o /dev/null -m 8 -w "%{http_code}" "http://127.0.0.1:$APIPORT/api/pelorus/desktop" 2>/dev/null)"
    [ "$code" = "200" ] || bad="接口异常(${code:-timeout})"
  fi
  if [ -z "$bad" ]; then
    code="$(curl -s -o /dev/null -m 8 -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null)"
    case "$code" in 302|200) ;; *) bad="跳板异常(${code:-timeout})";; esac
  fi
  if [ -n "$bad" ]; then
    now=$(date +%s)
    if [ $((now - last)) -ge 300 ]; then
      log "watch: $bad -> 重启服务"
      last=$now
      bash "$MAIN" restart >> "$PKGVAR/info.log" 2>&1
    else
      log "watch: $bad（冷却 $((300 - (now - last))) 秒）"
    fi
  fi
done
