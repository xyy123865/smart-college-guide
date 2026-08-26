# 学生论坛部署

论坛后端是独立的 Node.js + SQLite 服务，静态网页仍由 Nginx 提供。

```bash
cd /home/admin/smart-college-guide
pnpm install --frozen-lockfile
sudo mkdir -p /home/admin/smart-college-guide-data
sudo chown -R admin:admin /home/admin/smart-college-guide-data
openssl rand -hex 32 > /home/admin/smart-college-guide-data/forum.env
sed -i 's/^/FORUM_ADMIN_TOKEN=/' /home/admin/smart-college-guide-data/forum.env
chmod 600 /home/admin/smart-college-guide-data/forum.env
```

将 `infra/forum.service`、`infra/forum-cleanup.service`、`infra/forum-cleanup.timer` 复制到 `/etc/systemd/system/`，再执行：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now forum.service
sudo systemctl enable --now forum-cleanup.timer
```

把 `infra/nginx-forum-location.conf` 的 `location` 块加入现有网站 server 配置，然后：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

论坛只保留最近 90 天的普通留言，数据库最多保留 10000 条；每日清理。管理员删除接口使用 `Authorization: Bearer <FORUM_ADMIN_TOKEN>`，数据库目录不要放进 `/var/www/website`。
