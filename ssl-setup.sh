#!/bin/bash
# ============================================================
# SSL 证书自动配置 — 阿里云 ECS
# 使用 acme.sh 自动申请和续签 Let's Encrypt 证书
#
# 前置条件：
#   1. 域名 DNS 已指向本机 IP（*.tianjia.vip → ECS IP）
#   2. docker compose 已运行（nginx 监听 80 端口用于验证）
# ============================================================
set -e

DOMAIN="${1:-tianjia.vip}"
EMAIL="${2:-admin@$DOMAIN}"

echo "🔐 配置 SSL 证书 for *.$DOMAIN"

# 安装 acme.sh
if ! command -v acme.sh &>/dev/null; then
  echo "📦 安装 acme.sh..."
  curl https://get.acme.sh | sh
fi

# 创建 SSL 目录
mkdir -p ssl

# 申请泛域名证书（使用 HTTP 验证）
# 需要 nginx 运行在 80 端口
~/.acme.sh/acme.sh --issue \
  -d "$DOMAIN" \
  -d "*.$DOMAIN" \
  --standalone \
  --keylength ec-256

# 安装证书到 nginx 目录
~/.acme.sh/acme.sh --install-cert \
  -d "$DOMAIN" \
  -d "*.$DOMAIN" \
  --key-file ./ssl/privkey.pem \
  --fullchain-file ./ssl/fullchain.pem \
  --reloadcmd "docker compose exec nginx nginx -s reload"

echo "✅ SSL 证书配置完成！"
echo ""
echo "📋 自动续签已由 acme.sh 定时任务处理"
echo "   查看证书: ~/.acme.sh/acme.sh --list"
