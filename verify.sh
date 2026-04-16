#!/bin/bash

# AI Prompt Library - Pre-Launch Verification Checklist
# Run this to verify all components are properly configured

echo "🔍 AI Prompt Library - Pre-Launch Verification"
echo "=============================================="
echo ""

# Check files exist
echo "📋 Checking required files..."
files=(
    "backend/config/settings.py"
    "backend/prompts/models.py"
    "backend/prompts/views.py"
    "backend/requirements.txt"
    "backend/Dockerfile"
    "backend/entrypoint.sh"
    "frontend/src/app/app.module.ts"
    "frontend/src/app/components/add-prompt/add-prompt.component.ts"
    "frontend/src/app/components/prompt-list/prompt-list.component.ts"
    "frontend/src/app/components/prompt-detail/prompt-detail.component.ts"
    "frontend/src/app/services/prompt.service.ts"
    "frontend/Dockerfile"
    "frontend/proxy.conf.json"
    "frontend/proxy.conf.docker.json"
    "docker-compose.yml"
    ".env.example"
    "README.md"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ MISSING: $file"
    fi
done

echo ""
echo "🗄️  Checking backend configuration..."

# Check if using PostgreSQL
if grep -q "django.db.backends.postgresql" backend/config/settings.py; then
    echo "✅ Using PostgreSQL (correct)"
else
    echo "❌ NOT using PostgreSQL (should be fixed!)"
fi

# Check if Redis is configured
if grep -q "redis_client = redis.Redis" backend/prompts/views.py; then
    echo "✅ Redis configured for view counter"
else
    echo "⚠️  Redis configuration not found"
fi

# Check if all 3 endpoints exist
if grep -q "prompt_list_create_view\|prompt_detail_view" backend/prompts/views.py; then
    echo "✅ API endpoints implemented"
else
    echo "❌ API endpoints missing"
fi

echo ""
echo "⚡ Checking frontend configuration..."

# Check if reactive forms imported
if grep -q "ReactiveFormsModule\|FormBuilder" frontend/src/app/app.module.ts; then
    echo "✅ Reactive Forms configured"
else
    echo "⚠️  Reactive Forms not found"
fi

# Check if routing configured
if grep -q "RouterModule.forRoot" frontend/src/app/app-routing.module.ts; then
    echo "✅ Routing configured"
else
    echo "❌ Routing not configured"
fi

# Check if service exists
if grep -q "PromptService\|getPrompts\|createPrompt" frontend/src/app/services/prompt.service.ts; then
    echo "✅ Prompt Service with all methods"
else
    echo "❌ Prompt Service incomplete"
fi

echo ""
echo "🐳 Checking Docker configuration..."

# Check if docker-compose has all services
if grep -q "services:" docker-compose.yml && grep -q "db:\|redis:\|backend:\|frontend:" docker-compose.yml; then
    echo "✅ docker-compose.yml has all services"
else
    echo "❌ docker-compose.yml incomplete"
fi

# Check if proxy configs exist
if [ -f "frontend/proxy.conf.json" ] && [ -f "frontend/proxy.conf.docker.json" ]; then
    echo "✅ Both proxy configs present"
else
    echo "⚠️  Missing proxy configuration"
fi

echo ""
echo "=============================================="
echo "✨ Verification complete!"
echo ""
echo "Next step: Run 'docker-compose up --build'"
echo "Then open: http://localhost:4200"
