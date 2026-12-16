from fastapi.testclient import TestClient

from app.main import app


def test_root_endpoint() -> None:
    with TestClient(app) as client:
        response = client.get("/")
        assert response.status_code == 200
        payload = response.json()
        assert payload["service"] == "WebForge AI API"
        assert payload["health"] == "/api/v1/health"


def test_health_endpoint_reports_structure() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/health")
        assert response.status_code == 200
        payload = response.json()
        assert payload["status"] in ("ok", "degraded")
        assert "database" in payload
        assert payload["database"]["status"] in ("connected", "disconnected")
        assert len(payload["ai_providers"]) == 8
        provider_names = {item["provider"] for item in payload["ai_providers"]}
        assert provider_names == {
            "anthropic",
            "gemini",
            "openai",
            "groq",
            "nvidia",
            "kimi",
            "deepseek",
            "openrouter",
        }


def test_ai_providers_endpoint() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/ai/providers")
        assert response.status_code == 200
        payload = response.json()
        assert payload["default_provider"] in {
            "anthropic",
            "gemini",
            "openai",
            "groq",
            "nvidia",
            "kimi",
            "deepseek",
            "openrouter",
        }
        assert len(payload["providers"]) == 8


def test_projects_requires_authentication() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/projects")
        assert response.status_code == 401
        payload = response.json()
        assert payload["error"]["code"] == "AUTH_REQUIRED"


def test_dashboard_summary_requires_authentication() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/dashboard/summary")
        assert response.status_code == 401
        payload = response.json()
        assert payload["error"]["code"] == "AUTH_REQUIRED"


def test_templates_list_returns_catalog() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/templates")
        assert response.status_code == 200
        payload = response.json()
        assert payload["total"] >= 1
        assert len(payload["items"]) >= 1


def test_components_list_returns_catalog() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/components")
        assert response.status_code == 200
        payload = response.json()
        assert payload["total"] >= 1
        assert len(payload["items"]) >= 1


def test_analytics_usage_requires_authentication() -> None:
    with TestClient(app) as client:
        response = client.get("/api/v1/analytics/usage")
        assert response.status_code == 401
        payload = response.json()
        assert payload["error"]["code"] == "AUTH_REQUIRED"
