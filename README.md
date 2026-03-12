# KodaElite

KodaElite is an advanced AI-powered CRM and Bot orchestration platform. It integrates natively with Telegram, Facebook, and Web Widgets to automate customer communication while providing real-time analytics and management dashboards.

## Core Features
1. **Multi-Channel Hub**: Manage Telegram bots, Facebook pages, and Webchat from a single interface.
2. **AI Fallback System**: Intelligent routing that defaults to OpenAI models (`gpt-4o-mini`) and smoothly falls back to Alibaba (`Qwen`) models to ensure 100% uptime when APIs fail.
3. **Advanced CRM**: Keep track of customer interactions seamlessly using PostgreSQL and Prisma ORM.
4. **Real-time Engine**: Built with Next.js, WebSockets, and PM2 for lightning-fast responses.

## Technology Stack
- **Frontend**: Next.js (React), Tailwind CSS
- **Backend API**: Next.js App Router (Node.js)
- **Database**: PostgreSQL with Prisma Studio
- **Authentication**: NextAuth.js
- **Bot Integrations**: Node.js Webhook Receivers
