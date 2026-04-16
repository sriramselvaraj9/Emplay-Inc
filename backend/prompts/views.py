import json
import os
from typing import Any, Dict

import redis
from django.core.exceptions import ValidationError
from django.http import HttpRequest, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Prompt

# Try to connect to Redis, but continue if it's not available
redis_client = None
try:
    redis_client = redis.Redis(
        host=os.environ.get("REDIS_HOST", "redis"),
        port=int(os.environ.get("REDIS_PORT", "6379")),
        db=int(os.environ.get("REDIS_DB", "0")),
        decode_responses=True,
        socket_connect_timeout=2,  # Quick timeout for local dev
    )
    # Test the connection
    redis_client.ping()
except (redis.ConnectionError, redis.exceptions.ConnectionError):
    print("⚠️  Redis is not available. View counts will be tracked in memory.")
    redis_client = None


def validate_prompt_payload(payload: Dict[str, Any]) -> Dict[str, str]:
    errors: Dict[str, str] = {}

    title = (payload.get("title") or "").strip()
    content = (payload.get("content") or "").strip()
    complexity = payload.get("complexity")

    if len(title) < 3:
        errors["title"] = "Title must be at least 3 characters."

    if len(content) < 20:
        errors["content"] = "Content must be at least 20 characters."

    try:
        complexity_int = int(complexity)
        if complexity_int < 1 or complexity_int > 10:
            errors["complexity"] = "Complexity must be between 1 and 10."
    except (TypeError, ValueError):
        errors["complexity"] = "Complexity must be an integer between 1 and 10."

    return errors


def serialize_prompt(prompt: Prompt, include_content: bool = False) -> Dict[str, Any]:
    data: Dict[str, Any] = {
        "id": prompt.id,
        "title": prompt.title,
        "complexity": prompt.complexity,
        "created_at": prompt.created_at.isoformat(),
    }
    if include_content:
        data["content"] = prompt.content
    return data


# In-memory view count for local development when Redis is not available
_local_view_counts: Dict[int, int] = {}


def get_view_count(prompt_id: int) -> int:
    """Get current view count and increment it."""
    if redis_client:
        try:
            key = f"prompt:{prompt_id}:views"
            return redis_client.incr(key)
        except Exception as e:
            print(f"⚠️  Redis error: {e}")
    
    # Fallback to in-memory counting
    if prompt_id not in _local_view_counts:
        _local_view_counts[prompt_id] = 0
    _local_view_counts[prompt_id] += 1
    return _local_view_counts[prompt_id]


@csrf_exempt
def prompt_list_create_view(request: HttpRequest) -> JsonResponse:
    if request.method == "GET":
        prompts = Prompt.objects.order_by("-created_at")
        return JsonResponse([serialize_prompt(prompt) for prompt in prompts], safe=False)

    if request.method == "POST":
        try:
            payload = json.loads(request.body.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return JsonResponse({"error": "Invalid JSON payload."}, status=400)

        errors = validate_prompt_payload(payload)
        if errors:
            return JsonResponse({"errors": errors}, status=400)

        prompt = Prompt(
            title=payload["title"].strip(),
            content=payload["content"].strip(),
            complexity=int(payload["complexity"]),
        )

        try:
            prompt.full_clean()
            prompt.save()
        except ValidationError as exc:
            return JsonResponse({"errors": exc.message_dict}, status=400)

        return JsonResponse(serialize_prompt(prompt, include_content=True), status=201)

    return JsonResponse({"error": "Method not allowed."}, status=405)


def prompt_detail_view(request: HttpRequest, prompt_id: int) -> JsonResponse:
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed."}, status=405)

    try:
        prompt = Prompt.objects.get(id=prompt_id)
    except Prompt.DoesNotExist:
        return JsonResponse({"error": "Prompt not found."}, status=404)

    view_count = get_view_count(prompt.id)

    response = serialize_prompt(prompt, include_content=True)
    response["view_count"] = view_count

    return JsonResponse(response)
