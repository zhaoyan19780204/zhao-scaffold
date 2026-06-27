#!/bin/bash
set -e

# ============================================================
# web-scaffold 一键部署脚本 — 阿里云 ECS + Docker Compose
# ============================================================

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  Web Scaffold 一键部署                ${NC}"
echo -e "${BLUE}========================================${NC}"

# 1. 检查 Docker
echo -e "\n${YELLOW}[1/5] 检查环境...${NC}"
command -v docker >/dev/null 2>&1 || { echo -e "${RED}❌ 请先安装 Docker${NC}"; exit 1; }
command -v docker compose >/dev/null 2>&1 || { echo -e "${RED}❌ 请先安装 Docker Compose${NC}"; exit 1; }
echo -e "${GREEN}✅ Docker 已安装${NC}"

# 2. 检查 .env
echo -e "\n${YELLOW}[2/5] 检查配置...${NC}"
if [ ! -f .env ]; then
  echo -e "${RED}❌ 缺少 .env 文件${NC}"
  echo "   从 .env.example 复制并填入配置："
  echo "   cp .env.example .env"
  echo "   vim .env"
  exit 1
fi

# 验证必要变量
for var in NEXT_PUBLIC_SUPABASE_URL NEXT_PUBLIC_SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY NEXT_PUBLIC_MAIN_DOMAIN ADMIN_EMAIL; do
  val=$(grep "^$var=" .env | cut -d= -f2- | tr -d '"')
  if [ -z "$val" ] || [ "$val" = "your-*" ]; then
    echo -e "${RED}❌ $var 未配置${NC}"
    exit 1
  fi
done
echo -e "${GREEN}✅ 配置检查通过${NC}"

# 3. 初始化数据库（首次部署时执行）
echo -e "\n${YELLOW}[3/5] 数据库初始化...${NC}"
MAIN_DOMAIN=$(grep "^NEXT_PUBLIC_MAIN_DOMAIN=" .env | cut -d= -f2- | tr -d '"')
echo -e "${GREEN}✅ 主域名: $MAIN_DOMAIN${NC}"
echo -e "${YELLOW}   ⚠ 请在 Supabase SQL Editor 中执行 migrations 目录下的 SQL 文件${NC}"
echo -e "${YELLOW}   supabase/migrations/001_base.sql ~ 004_tenants.sql${NC}"

# 4. 构建并启动
echo -e "\n${YELLOW}[4/5] 构建并启动服务...${NC}"
docker compose build
docker compose up -d

# 5. 健康检查
echo -e "\n${YELLOW}[5/5] 健康检查...${NC}"
sleep 3
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ] || [ "$HTTP_CODE" = "302" ]; then
  echo -e "${GREEN}✅ 服务运行正常 (HTTP $HTTP_CODE)${NC}"
else
  echo -e "${RED}⚠ 服务响应异常 (HTTP $HTTP_CODE)，查看日志：${NC}"
  echo "   docker compose logs"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  🎉 部署完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "  ${BLUE}前台访问:${NC} https://$MAIN_DOMAIN"
echo -e "  ${BLUE}管理后台:${NC} https://$MAIN_DOMAIN/admin"
echo -e "  ${BLUE}学员站点:${NC} https://SUBDOMAIN.$MAIN_DOMAIN"
echo ""
echo -e "  ${YELLOW}管理命令:${NC}"
echo -e "  查看日志: docker compose logs -f"
echo -e "  重启服务: docker compose restart"
echo -e "  更新代码: git pull && docker compose build && docker compose up -d"
echo ""
echo -e "  ${YELLOW}新增学员:${NC} 打开管理后台 → 新增学员"
echo -e "  或使用 API:"
echo -e "  curl -X POST http://localhost:3000/api/admin/tenants \\"
echo -e '    -H "Content-Type: application/json" \'
echo -e '    -d "{\"subdomain\":\"abc\",\"name\":\"ABC的账本\"}"'
