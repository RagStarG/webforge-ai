import re
from uuid import UUID

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.db.models.catalog import ReusableComponent, Template
from app.db.models.generation import GenerationRun
from app.db.models.project import Project
from app.schemas.catalog import ComponentCreate, ProviderUsageItem, UsageAnalyticsResponse

SEED_TEMPLATES = [
    {
        "slug": "8b-strade-sneaker-store",
        "name": "Strade Sneaker Store (HTML/CSS/JS)",
        "category": "E-Commerce",
        "source": "8B Template (MIT)",
        "source_url": "https://8bsite.github.io/sneaker-store-website-template/",
        "description": "Single-file HTML/CSS/JS sneaker & streetwear drop store with CSS scroll-driven animations, priced lookbook rail, repair bench cards, two store locations, run club lanes, and FAQ.",
        "framework": "html-css-js",
        "tech_stack": ["HTML5", "Vanilla CSS", "Scroll Motion", "Vanilla JS"],
        "prompt_blueprint": "Create a sneaker and streetwear drop store website in pure HTML5, CSS, and JavaScript using a pale green ground (#f4f7ec), near-black ink (#121411), and lime accent (#c6ef4e), featuring a hero product drop, sideways lookbook rail, repair service steps, two store cards with hours, run club pace lanes, and native FAQ accordions.",
        "is_free": True,
    },
    {
        "slug": "21st-ai-voice-agent-saas",
        "name": "AI Voice Agent SaaS Landing",
        "category": "SaaS",
        "source": "21st.dev Community",
        "source_url": "https://21st.dev/community/templates",
        "description": "Conversion-focused AI SaaS landing page with interactive feature sections, pricing, and responsive navigation.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
        "prompt_blueprint": "Build an AI Voice Agent SaaS landing page with Next.js App Router, Tailwind CSS, Framer Motion, interactive product demo, pricing tiers, and FAQ accordion.",
        "is_free": True,
    },
    {
        "slug": "21st-fintech-treasury-dashboard",
        "name": "FinTech Treasury & Analytics Panel",
        "category": "Dashboard",
        "source": "21st.dev Community",
        "source_url": "https://21st.dev/community/templates",
        "description": "Financial operations dashboard featuring revenue breakdown charts, multi-account telemetry, and clean tabular views.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "Recharts", "Tailwind CSS"],
        "prompt_blueprint": "Build a FinTech treasury management dashboard with Next.js, Recharts revenue donut charts, transaction history table, and FastAPI PostgreSQL endpoints.",
        "is_free": True,
    },
    {
        "slug": "chronicle-shadcn-admin-landing",
        "name": "Chronicle Admin & SaaS Starter",
        "category": "Dashboard",
        "source": "GitHub MIT (shadcnstore)",
        "source_url": "https://github.com/shadcnstore/shadcn-dashboard-landing-template",
        "description": "Multi-page MIT-licensed admin dashboard and SaaS landing template with analytics, Kanban tasks, settings, and auth.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "shadcn/ui", "Recharts"],
        "prompt_blueprint": "Build a multi-page SaaS admin dashboard with overview analytics, user management, Kanban task board, settings, and PostgreSQL persistence.",
        "is_free": True,
    },
    {
        "slug": "horizon-shadcn-ai-boilerplate",
        "name": "Horizon AI Chat & Workspace",
        "category": "AI",
        "source": "GitHub MIT (horizon-ui)",
        "source_url": "https://github.com/horizon-ui/shadcn-nextjs-boilerplate",
        "description": "Open-source AI chat and prompt workspace starter with dark mode, sidebar navigation, and model selector.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "Tailwind CSS", "FastAPI"],
        "prompt_blueprint": "Build an AI prompt workspace with provider selection (Claude, Gemini, OpenAI), streaming-ready UI, conversation history, and FastAPI backend.",
        "is_free": True,
    },
    {
        "slug": "shadcn-developer-portfolio",
        "name": "Minimalist Developer Portfolio",
        "category": "Portfolio",
        "source": "GitHub MIT (techwithanirudh)",
        "source_url": "https://github.com/techwithanirudh/shadcn-portfolio",
        "description": "Minimalist developer portfolio featuring project showcases, MDX blog support, and smooth Framer Motion transitions.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "Framer Motion", "Tailwind CSS"],
        "prompt_blueprint": "Build a minimalist developer portfolio with an editorial hero, interactive project gallery, MDX blog section, and contact form.",
        "is_free": True,
    },
    {
        "slug": "mainline-marketing-kit",
        "name": "Mainline Multi-Page Marketing",
        "category": "Business",
        "source": "shadcnblocks",
        "source_url": "https://21st.dev/community/templates",
        "description": "Clean multi-page marketing and product showcase template with modular hero, pricing, and documentation sections.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
        "prompt_blueprint": "Build a multi-page business marketing site with product showcase, pricing comparison, documentation hub, and newsletter signup.",
        "is_free": True,
    },
    {
        "slug": "nextjs-headless-ecommerce",
        "name": "Headless E-Commerce Storefront",
        "category": "E-commerce",
        "source": "WebForge Blueprint",
        "source_url": "https://21st.dev/community/templates",
        "description": "Responsive product catalog with category filters, cart drawer, order management, and PostgreSQL inventory APIs.",
        "framework": "fastapi-fullstack",
        "tech_stack": ["Next.js", "FastAPI", "PostgreSQL", "SQLAlchemy"],
        "prompt_blueprint": "Build an e-commerce storefront with product catalog, category filtering, shopping cart, checkout flow, and FastAPI + PostgreSQL order APIs.",
        "is_free": True,
    },
    {
        "slug": "21st-creative-studio-showcase",
        "name": "Creative Studio & Agency Showcase",
        "category": "Creative",
        "source": "21st.dev Community",
        "source_url": "https://21st.dev/community/templates",
        "description": "Editorial agency and studio showcase with full-bleed visuals, GSAP scroll choreography, and booking CTA.",
        "framework": "nextjs",
        "tech_stack": ["Next.js", "GSAP", "Framer Motion", "Tailwind CSS"],
        "prompt_blueprint": "Build a creative studio website with editorial typography, GSAP scroll reveals, case study gallery, and client inquiry form.",
        "is_free": True,
    },
]

SEED_COMPONENTS = [
    {
        "slug": "hero-35",
        "name": "Hero35 — Blurred Cascade Hero",
        "category": "Hero",
        "source": "WebForge UI / 21st.dev",
        "description": "Full-bleed cinematic hero with word-by-word spring blur cascade, navbar drop-in, and stats row.",
        "dependencies": ["framer-motion", "lucide-react"],
        "code_preview": 'import Hero35 from "@/components/ui/hero-35";\n\nexport default function Page() {\n  return <Hero35 />;\n}',
    },
    {
        "slug": "cta-section",
        "name": "CTASection — Editorial Call to Action",
        "category": "CTA",
        "source": "WebForge UI",
        "description": "Centered dot-grid CTA section with badge pulse, serif highlight, dual action buttons, and optional social proof.",
        "dependencies": ["react-icons", "clsx", "tailwind-merge"],
        "code_preview": 'import CTASection from "@/components/ui/cta-section";\n\n<CTASection\n  badge="WebForge AI"\n  headingLine1="Design better."\n  headingHighlight="ship faster."\n  subtext="Build full-stack apps in minutes."\n  primaryCTA={{ label: "Start building", href: "/dashboard" }}\n/>',
    },
    {
        "slug": "revenue-widget",
        "name": "RevenueWidget — Donut Analytics Card",
        "category": "Data Viz",
        "source": "WebForge UI",
        "description": "Responsive Recharts donut pie chart widget with custom glass tooltip and tabular breakdown legend.",
        "dependencies": ["recharts", "clsx", "tailwind-merge"],
        "code_preview": 'import { RevenueWidget } from "@/components/ui/revenue-widget";\n\nexport default function Analytics() {\n  return <RevenueWidget title="Revenue Sources" />;\n}',
    },
    {
        "slug": "auth-4-login",
        "name": "LoginPage (auth-4) — Split Auth Screen",
        "category": "Authentication",
        "source": "WebForge UI",
        "description": "Two-column authentication screen with Google OAuth button, password visibility toggle, remember-me switch, and footer.",
        "dependencies": ["react-icons", "clsx", "tailwind-merge"],
        "code_preview": 'import LoginPage from "@/components/ui/auth-4";\n\n<LoginPage brandName="WebForge AI" onLogin={(email, password) => {}} />',
    },
    {
        "slug": "hero-workspace-stage",
        "name": "HeroWorkspaceStage — 3D Interactive Stage",
        "category": "Hero",
        "source": "WebForge UI",
        "description": "Mouse-reactive 3D-perspective workspace showing multi-file code tabs, agent orchestrator, and live theme preview.",
        "dependencies": ["framer-motion", "lucide-react"],
        "code_preview": 'import { HeroWorkspaceStage } from "@/components/marketing/HeroWorkspaceStage";\n\nexport default function Hero() {\n  return <HeroWorkspaceStage />;\n}',
    },
]


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "component"


def seed_catalog_if_empty(db: Session) -> None:
    """Populate initial free templates and reusable components if tables are empty."""
    existing_templates = int(db.scalar(select(func.count(Template.id))) or 0)
    if existing_templates == 0:
        for item in SEED_TEMPLATES:
            db.add(Template(**item))

    existing_components = int(
        db.scalar(
            select(func.count(ReusableComponent.id)).where(
                ReusableComponent.owner_id.is_(None)
            )
        )
        or 0
    )
    if existing_components == 0:
        for comp in SEED_COMPONENTS:
            db.add(ReusableComponent(owner_id=None, **comp))

    db.commit()


def list_templates(
    db: Session, *, category: str | None = None, query: str | None = None
) -> tuple[list[Template], int]:
    stmt = select(Template).order_by(Template.created_at.asc())
    if category and category.lower() != "all":
        stmt = stmt.where(Template.category == category)
    if query and query.strip():
        q = f"%{query.strip()}%"
        stmt = stmt.where(
            or_(
                Template.name.ilike(q),
                Template.description.ilike(q),
                Template.source.ilike(q),
            )
        )
    items = list(db.scalars(stmt).all())
    return items, len(items)


def create_project_from_template(
    db: Session, template_id: UUID, owner_id: str
) -> Project:
    template = db.get(Template, template_id)
    if template is None:
        raise NotFoundError(f"Template {template_id} was not found.")

    project = Project(
        owner_id=owner_id,
        name=template.name,
        description=f"Created from {template.source} template: {template.description}",
        prompt=template.prompt_blueprint,
        framework=template.framework,
        status="draft",
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def list_components(
    db: Session,
    *,
    owner_id: str | None = None,
    category: str | None = None,
    query: str | None = None,
) -> tuple[list[ReusableComponent], int]:
    stmt = select(ReusableComponent).order_by(ReusableComponent.created_at.asc())
    if owner_id:
        stmt = stmt.where(
            or_(
                ReusableComponent.owner_id.is_(None),
                ReusableComponent.owner_id == owner_id,
            )
        )
    else:
        stmt = stmt.where(ReusableComponent.owner_id.is_(None))

    if category and category.lower() != "all":
        stmt = stmt.where(ReusableComponent.category == category)
    if query and query.strip():
        q = f"%{query.strip()}%"
        stmt = stmt.where(
            or_(
                ReusableComponent.name.ilike(q),
                ReusableComponent.description.ilike(q),
            )
        )
    items = list(db.scalars(stmt).all())
    return items, len(items)


def create_user_component(
    db: Session, owner_id: str, payload: ComponentCreate
) -> ReusableComponent:
    component = ReusableComponent(
        owner_id=owner_id,
        slug=_slugify(payload.name),
        name=payload.name,
        category=payload.category,
        source="Custom",
        description=payload.description,
        code_preview=payload.code_preview,
        dependencies=payload.dependencies,
    )
    db.add(component)
    db.commit()
    db.refresh(component)
    return component


def delete_user_component(
    db: Session, component_id: UUID, owner_id: str
) -> None:
    stmt = select(ReusableComponent).where(
        ReusableComponent.id == component_id,
        ReusableComponent.owner_id == owner_id,
    )
    comp = db.scalar(stmt)
    if comp is None:
        raise NotFoundError(f"Component {component_id} was not found.")
    db.delete(comp)
    db.commit()


def get_usage_analytics(db: Session, owner_id: str) -> UsageAnalyticsResponse:
    rows = db.execute(
        select(
            GenerationRun.provider,
            func.count(GenerationRun.id),
            func.coalesce(func.sum(GenerationRun.input_tokens), 0),
            func.coalesce(func.sum(GenerationRun.output_tokens), 0),
            func.coalesce(func.avg(GenerationRun.latency_ms), 0.0),
        )
        .where(GenerationRun.owner_id == owner_id)
        .group_by(GenerationRun.provider)
    ).all()

    by_provider = [
        ProviderUsageItem(
            provider=str(row[0]),
            runs=int(row[1]),
            input_tokens=int(row[2]),
            output_tokens=int(row[3]),
            avg_latency_ms=round(float(row[4]), 2),
        )
        for row in rows
    ]

    return UsageAnalyticsResponse(
        total_runs=sum(item.runs for item in by_provider),
        total_input_tokens=sum(item.input_tokens for item in by_provider),
        total_output_tokens=sum(item.output_tokens for item in by_provider),
        by_provider=by_provider,
    )
