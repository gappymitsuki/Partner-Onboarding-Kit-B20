# Gappy Partner Onboarding Kit

**Welcome to Gappy!** 🇯🇵

**Gappyパートナーオンボーディングキットへようこそ！**

このリポジトリは、パートナーエンジニアがGappy APIと統合するための完全なガイドです。

---

## What is this?

This repository is your **complete onboarding guide** for integrating with the Gappy API. Gappy is an AI-powered "gap-time things-to-do" platform that helps inbound travelers discover and book activities during their free time in Japan.

**Who is this for?**
- Engineers at hotels, hostels, OTAs (Online Travel Agencies), DMOs (Destination Marketing Organizations), and other partner organizations
- Developers who need to integrate Gappy's activity discovery and booking capabilities
- Technical teams ranging from junior developers to senior engineers

---

## What You'll Achieve

By following this onboarding kit, you will:

✅ **Make your first authenticated API call** to Gappy's sandbox environment
✅ **Display a list of activities** in your application (console, webpage, or mobile app)
✅ **Create your first booking** successfully through the Gappy API
✅ **(Optional)** Receive and process webhook events from Gappy

**Time investment:** 60-90 minutes for the core integration path

---

## Repository Structure

This repository contains everything you need to get started:

```
gappy-partner-onboarding-kit/
├── README.md                    # ← You are here
├── docs/                        # Step-by-step documentation
│   ├── 00-overview.md
│   ├── 01-get-api-key.md
│   ├── 02-setup-env-and-config.md
│   ├── 03-first-activities-call.md
│   ├── 04-first-booking-call.md
│   ├── 05-webhook-basics.md
│   ├── 06-troubleshooting.md
│   └── 07-next-steps-and-best-practices.md
├── sample-config/               # Configuration templates
│   ├── .env.example
│   ├── gappy.config.example.yaml
│   ├── http/                    # HTTP files for VS Code REST Client
│   └── postman/                 # Postman collection
├── snippets/                    # Code examples
│   ├── javascript/
│   ├── typescript/
│   └── python/
├── checklists/                  # Integration & go-live checklists
│   ├── integration-checklist.md
│   └── go-live-checklist.md
└── diagrams/                    # Architecture diagrams
    ├── architecture-overview.drawio.txt
    └── basic-flow-sequence.md
```

---

## Quickstart Path (60-90 minutes)

Follow these documents **in order** for the fastest path to integration:

1. **[Overview](docs/00-overview.md)** - Understand the big picture
2. **[Get Your API Key](docs/01-get-api-key.md)** - Request sandbox and production access
3. **[Setup Environment & Config](docs/02-setup-env-and-config.md)** - Configure your local environment
4. **[First Activities Call](docs/03-first-activities-call.md)** - Fetch and display activities
5. **[First Booking Call](docs/04-first-booking-call.md)** - Create a test booking
6. **[Webhook Basics](docs/05-webhook-basics.md)** - (Optional) Receive real-time updates
7. **[Troubleshooting](docs/06-troubleshooting.md)** - Common issues and solutions

Once you've completed these steps, review:
- **[Next Steps & Best Practices](docs/07-next-steps-and-best-practices.md)** - Production-ready patterns

---

## Requirements

To follow this guide, you'll need:

- **HTTP client**: `curl` (command-line) or Postman/Insomnia (GUI)
- **Programming environment**: Any language you prefer (we provide examples in JavaScript, TypeScript, and Python)
- **Text editor**: VS Code, Sublime Text, or any editor
- **Basic knowledge of**:
  - Environment variables
  - REST APIs
  - JSON

**Optional but helpful:**
- Node.js (for JavaScript/TypeScript examples)
- Python 3.x (for Python examples)
- VS Code REST Client extension (for `.http` files)

---

## How to Use This Repository

### Option 1: Follow the guided path (recommended for first-time users)

1. Clone this repository
2. Read through `docs/` in numerical order
3. Copy and customize files from `sample-config/`
4. Test using `curl` or Postman examples
5. Reference `snippets/` when implementing in your stack

### Option 2: Jump to specific topics

- **Need to troubleshoot?** → `docs/06-troubleshooting.md`
- **Ready for production?** → `checklists/go-live-checklist.md`
- **Want code examples?** → `snippets/`
- **Prefer Postman?** → `sample-config/postman/`

---

## Language Support

This repository is primarily in **English** with key sections also provided in **Japanese**.

このリポジトリは主に英語で書かれていますが、重要なセクションは日本語でも提供されています。

---

## How This Relates to Other Gappy Resources

This **Partner Onboarding Kit** is focused on getting you from zero to your first successful integration quickly.

For more comprehensive resources:
- **Gappy API Reference** - Detailed endpoint documentation (separate)
- **Partner Integration Boilerplates** - Full application templates in specific frameworks
- **Gappy Developer Portal** - API keys, usage dashboards, and support

---

## Support

Need help?

- **Technical issues**: Check `docs/06-troubleshooting.md` first
- **API questions**: Contact Gappy Developer Support at `dev-support@gappy.example.com`
- **Business inquiries**: `partnerships@gappy.example.com`

---

## Important Notes

⚠️ **Security First**
- Never commit real API keys to version control
- Always use environment variables for secrets
- Keep your `.env` file in `.gitignore`

⚠️ **Sandbox vs Production**
- Start with sandbox environment for all testing
- Only switch to production after thorough testing
- Sandbox and production use different API keys and base URLs

---

## Let's Get Started!

Ready to integrate? Head to **[docs/00-overview.md](docs/00-overview.md)** to begin your journey.

---

## License

This onboarding kit is provided by Gappy for partner integration purposes. The code examples are provided as-is for educational and integration purposes.

---

**Happy coding! 🚀**

**良い統合を！🎌**
