# PALSS System (infra / mcp / workflows / docs)

## Structure
- infra/      : Docker Compose + Caddy + env.example + 起動手順
- mcp/        : MCP server (FastAPI) + Dockerfile
- workflows/  : n8n exported workflows (JSON) ※Gitで履歴管理
- docs/       : Onboarding / Ops Runbook

## Quick Start (EC2)
1) EC2に /opt/palss を配置（この repo の opt/palss）
2) infra/.env.example → infra/.env を作成（※絶対コミットしない）
3) 起動:
   cd /opt/palss/infra
   docker compose up -d --build
4) 確認:
   curl -I http://127.0.0.1/

## Notes
- Secrets(.env/.pem) や volumes(data/) は Git 管理しない（.gitignore で防止）
